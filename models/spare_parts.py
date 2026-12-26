#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
"""Model and price the on-site spare-parts and donor-carcass inventory for the 85-tool plan.

Compares three ways to handle multi-week part outages on 25-year-old 200 mm tools:
  A. Baseline $5-15M first-spares line only (routine seals, lamps, valves; 3-week long outages remain).
  B. Standardized donor carcasses in dry storage + pre-tested critical subassembly pool (1-week swaps).
  C. Buying 91 live hooked-up cleanroom tools instead of holding deep spares (safer_fab.py without spares).

Sources and assumptions: models/spare_parts_assumptions.json and docs/spare-parts.md.
"""

from __future__ import annotations

import argparse
import json
from pathlib import Path
from typing import Any

from fab_line_sim import results
from fab_optimizer import Counts, by_tool, load, with_tools
from fab_tour_plan import SIZES, chosen
from fast_fab import FILLS, QUICK, SPREAD_YEARS, change, line_for, slot_cost
from process_flow import load as load_flow
from process_flow import plates
from safer_fab import OUTAGES, SPARES, money
from speed_curve import case as curve_case
from used_tool_fab import DEFAULT_PATH as USED_TOOL_PATH
from used_tool_fab import fab_parts, sized_85
from voltage_menu import kept, options

DEFAULT_PATH = Path(__file__).with_name("spare_parts_assumptions.json")
SQFT_PER_M2 = 10.763910416709722
SIM = {"reps": 16, "years": 1.5}
Range = tuple[float, float]


def load_assumptions(path: Path = DEFAULT_PATH) -> dict[str, Any]:
    return json.loads(path.read_text(encoding="utf-8"))


def pools_91(pools_85: Counts, sp_cfg: dict[str, Any]) -> Counts:
    """The 91-tool pool counts from safer_fab.py's 'without spares' path."""
    out = dict(pools_85)
    for pool, delta in sp_cfg["strategy_c_91_pool_adjustments"].items():
        out[pool] = out[pool] + delta
    return out


def chassis_summary(sp_cfg: dict[str, Any], live_by_tool: Counts, sizes: dict[str, Any] = SIZES) -> dict[str, Any]:
    """Map all 85 live tools across 23 tool categories into standardized chassis families."""
    seen: set[str] = set()
    families: list[dict[str, Any]] = []
    freight_lo, freight_hi = sp_cfg["deinstall_crate_freight_per_donor_usd"]
    total_live = 0
    total_donors = 0
    as_is_lo = as_is_hi = 0.0
    landed_lo = landed_hi = 0.0
    raw_m2 = 0.0

    for fam in sp_cfg["chassis_families"]:
        for t in fam["tools"]:
            if t in seen:
                raise ValueError(f"Duplicate tool mapping in chassis_families: {t}")
            if t not in live_by_tool:
                raise ValueError(f"Unknown tool in chassis_families: {t}")
            seen.add(t)
        live_count = sum(live_by_tool[t] for t in fam["tools"])
        donors = fam["donors"]
        d_count = len(donors)
        fam_as_is_lo = sum(d["as_is_usd"][0] for d in donors)
        fam_as_is_hi = sum(d["as_is_usd"][1] for d in donors)
        fam_landed_lo = fam_as_is_lo + d_count * freight_lo
        fam_landed_hi = fam_as_is_hi + d_count * freight_hi
        fam_m2 = sum(
            sizes[d["size_tool"]]["width_m"] * sizes[d["size_tool"]]["depth_m"] + d.get("extra_m2", 0.0)
            for d in donors
        )
        families.append({
            "family": fam["family"],
            "tools": fam["tools"],
            "live_tools": live_count,
            "donor_carcasses": d_count,
            "as_is_usd": [fam_as_is_lo, fam_as_is_hi],
            "landed_usd": [fam_landed_lo, fam_landed_hi],
            "raw_footprint_m2": round(fam_m2, 2),
            "shared_hardware": fam["shared_hardware"],
        })
        total_live += live_count
        total_donors += d_count
        as_is_lo += fam_as_is_lo
        as_is_hi += fam_as_is_hi
        landed_lo += fam_landed_lo
        landed_hi += fam_landed_hi
        raw_m2 += fam_m2

    missing = set(live_by_tool) - seen
    if missing:
        raise ValueError(f"Live tools missing from chassis_families: {sorted(missing)}")

    mixed = sp_cfg["unstandardized_mixed_fleet"]
    mixed_ratio = mixed["donors_needed"] / total_donors
    return {
        "family_count": len(families),
        "tool_category_count": len(live_by_tool),
        "live_tools": total_live,
        "donor_carcasses": total_donors,
        "as_is_purchase_usd": [as_is_lo, as_is_hi],
        "deinstall_crate_freight_usd": [total_donors * freight_lo, total_donors * freight_hi],
        "donors_landed_usd": [landed_lo, landed_hi],
        "donors_raw_footprint_m2": round(raw_m2, 2),
        "donors_raw_footprint_sqft": round(raw_m2 * SQFT_PER_M2),
        "families": families,
        "unstandardized_comparison": {
            "distinct_models": mixed["distinct_models"],
            "donors_needed": mixed["donors_needed"],
            "extra_donors_avoided": mixed["donors_needed"] - total_donors,
            "implied_landed_usd": [round(landed_lo * mixed_ratio), round(landed_hi * mixed_ratio)],
        },
    }


def subassembly_summary(sp_cfg: dict[str, Any]) -> dict[str, Any]:
    """Price the pre-tested drop-in critical module pool and test/dry-storage shop."""
    rows: list[dict[str, Any]] = []
    lo_sum = hi_sum = 0.0
    total_units = 0
    for entry in sp_cfg["critical_subassembly_pool"]:
        qty = entry["qty"]
        u_lo, u_hi = entry["unit_usd"]
        r_lo, r_hi = qty * u_lo, qty * u_hi
        rows.append({
            "item": entry["item"],
            "qty": qty,
            "unit_usd": [u_lo, u_hi],
            "total_usd": [r_lo, r_hi],
            "basis": entry["basis"],
            "covers": entry["covers"],
        })
        total_units += qty
        lo_sum += r_lo
        hi_sum += r_hi
    return {"items": rows, "total_units": total_units, "total_usd": [lo_sum, hi_sum]}


def storage_summary(sp_cfg: dict[str, Any], raw_m2: float) -> dict[str, Any]:
    """Dry warehouse / gray-space floor area for donor carcasses and critical module racks."""
    raw_sqft = raw_m2 * SQFT_PER_M2
    pack_lo, pack_hi = sp_cfg["warehouse_packing_factor"]
    shop_lo, shop_hi = sp_cfg["subassembly_shop_and_racks_sqft"]
    carcass_sqft = [round(raw_sqft * pack_lo), round(raw_sqft * pack_hi)]
    total_sqft = [carcass_sqft[0] + shop_lo, carcass_sqft[1] + shop_hi]
    poc = sp_cfg["pocatello_reference_sqft"]
    return {
        "carcass_raw_sqft": round(raw_sqft),
        "carcass_gross_sqft": carcass_sqft,
        "subassembly_shop_sqft": [shop_lo, shop_hi],
        "total_dry_warehouse_sqft": total_sqft,
        "pocatello_total_buildings_sqft": poc["total_buildings"],
        "pocatello_share_of_campus": [
            round(total_sqft[0] / poc["total_buildings"], 4),
            round(total_sqft[1] / poc["total_buildings"], 4),
        ],
        "pocatello_expansion_shell_sqft": poc["expansion_shell"],
        "pocatello_share_of_expansion_shell": [
            round(total_sqft[0] / poc["expansion_shell"], 4),
            round(total_sqft[1] / poc["expansion_shell"], 4),
        ],
    }


def annual_replenishment_summary(sp_cfg: dict[str, Any], live_tools: int, dry_sqft: list[int]) -> dict[str, Any]:
    """Annual module overhaul, KrF excimer service, and dry-warehouse upkeep for Strategy B."""
    rep = sp_cfg["annual_replenishment"]
    swaps = live_tools * rep["outage_rate_per_tool_per_year"]
    swap_usd = [swaps * rep["rebuild_or_replace_per_swap_usd"][0], swaps * rep["rebuild_or_replace_per_swap_usd"][1]]
    laser_usd = list(rep["krf_laser_annual_service_usd"])
    wh_usd = [dry_sqft[0] * rep["dry_warehouse_upkeep_per_sqft_usd"][0], dry_sqft[1] * rep["dry_warehouse_upkeep_per_sqft_usd"][1]]
    total = [swap_usd[0] + laser_usd[0] + wh_usd[0], swap_usd[1] + laser_usd[1] + wh_usd[1]]
    return {
        "expected_major_swaps_per_year": swaps,
        "module_rebuilds_usd": swap_usd,
        "krf_laser_service_usd": laser_usd,
        "dry_warehouse_upkeep_usd": wh_usd,
        "total_annual_usd": total,
    }


def build_report(sp_cfg: dict[str, Any] | None = None, sim: dict[str, Any] = SIM) -> dict[str, Any]:
    """Run the full spare-parts, donor-carcass, and turnaround comparison."""
    sp_cfg = load_assumptions() if sp_cfg is None else sp_cfg
    opt, used_cfg, flow = load()
    used_raw = json.loads(USED_TOOL_PATH.read_text(encoding="utf-8"))
    contingency = used_raw["contingency"]

    p85 = chosen()
    p91 = pools_91(p85, sp_cfg)
    line = line_for(change(5, 360, True, True))
    t85 = by_tool(line, p85)
    t91 = by_tool(line, p91)

    sc85 = sized_85(used_raw)
    baseline_first_spares = list(fab_parts(sc85, "existing_cleanroom")["First spare parts"])
    clean85 = with_tools(used_cfg, t85, line.grows)["cleanroom"]["square_feet"]
    clean91 = with_tools(used_cfg, t91, line.grows)["cleanroom"]["square_feet"]
    extra_clean91_sqft = [round(clean91[0] - clean85[0]), round(clean91[1] - clean85[1])]

    chassis = chassis_summary(sp_cfg, t85)
    modules = subassembly_summary(sp_cfg)
    storage = storage_summary(sp_cfg, chassis["donors_raw_footprint_m2"])
    replenish = annual_replenishment_summary(sp_cfg, chassis["live_tools"], storage["total_dry_warehouse_sqft"])

    b_direct = [
        chassis["donors_landed_usd"][0] + modules["total_usd"][0],
        chassis["donors_landed_usd"][1] + modules["total_usd"][1],
    ]
    b_with_cont = [
        b_direct[0] * (1 + contingency[0]),
        b_direct[1] * (1 + contingency[1]),
    ]

    m85 = money(p85, 360)
    m91 = money(p91, 360)
    c_extra_open = [m91["open"][0] - m85["open"][0], m91["open"][1] - m85["open"][1]]
    c_extra_year = [m91["year"][0] - m85["year"][0], m91["year"][1] - m85["year"][1]]

    sim_cases = {
        "A_5": (p85, curve_case(5, 360, p85, outages=OUTAGES)),
        "B_5": (p85, curve_case(5, 360, p85, outages=SPARES)),
        "C_5": (p91, curve_case(5, 360, p91, outages=OUTAGES)),
        "A_10": (p85, curve_case(10, 360, p85, outages=OUTAGES)),
        "B_10": (p85, curve_case(10, 360, p85, outages=SPARES)),
        "C_10": (p91, curve_case(10, 360, p91, outages=OUTAGES)),
    }
    got = results(sim_cases, **sim)

    two_tool_pools_85 = sum(1 for n in p85.values() if n == 2)
    two_tool_pools_91 = sum(1 for n in p91.values() if n == 2)
    overlap_cut_factor = (OUTAGES[1] / SPARES[1]) ** 2

    strategies = {
        "A": {
            "name": "A. Baseline shelf spares only",
            "live_tools": sum(t85.values()),
            "donor_carcasses": 0,
            "outage_days": OUTAGES[1],
            "extra_capital_direct_usd": [0.0, 0.0],
            "extra_capital_with_contingency_usd": [0.0, 0.0],
            "open_usd": list(m85["open"]),
            "open_ai_usd": list(m85["open, AI"]),
            "extra_annual_usd": [0.0, 0.0],
            "annual_total_usd": list(m85["year"]),
            "extra_cleanroom_sqft": [0, 0],
            "dry_warehouse_sqft": [0, 0],
            "days_5_wafer": {"mean": round(got["A_5"]["mean"], 2), "p90": round(got["A_5"]["p90"], 2)},
            "days_10_wafer": {"mean": round(got["A_10"]["mean"], 2), "p90": round(got["A_10"]["p90"], 2)},
            "two_tool_pools": two_tool_pools_85,
            "total_pools": len(p85),
        },
        "B": {
            "name": "B. 85 tools + donor carcasses & module pool",
            "live_tools": sum(t85.values()),
            "donor_carcasses": chassis["donor_carcasses"],
            "outage_days": SPARES[1],
            "extra_capital_direct_usd": b_direct,
            "extra_capital_with_contingency_usd": b_with_cont,
            "open_usd": [m85["open"][0] + b_with_cont[0], m85["open"][1] + b_with_cont[1]],
            "open_ai_usd": [m85["open, AI"][0] + b_with_cont[0], m85["open, AI"][1] + b_with_cont[1]],
            "extra_annual_usd": replenish["total_annual_usd"],
            "annual_total_usd": [
                m85["year"][0] + replenish["total_annual_usd"][0],
                m85["year"][1] + replenish["total_annual_usd"][1],
            ],
            "extra_cleanroom_sqft": [0, 0],
            "dry_warehouse_sqft": storage["total_dry_warehouse_sqft"],
            "days_5_wafer": {"mean": round(got["B_5"]["mean"], 2), "p90": round(got["B_5"]["p90"], 2)},
            "days_10_wafer": {"mean": round(got["B_10"]["mean"], 2), "p90": round(got["B_10"]["p90"], 2)},
            "two_tool_pools": two_tool_pools_85,
            "total_pools": len(p85),
            "overlap_downtime_reduction_factor": overlap_cut_factor,
        },
        "C": {
            "name": "C. 91 live tools, no deep spares",
            "live_tools": sum(t91.values()),
            "donor_carcasses": 0,
            "outage_days": OUTAGES[1],
            "extra_capital_direct_usd": c_extra_open,
            "extra_capital_with_contingency_usd": c_extra_open,
            "open_usd": list(m91["open"]),
            "open_ai_usd": list(m91["open, AI"]),
            "extra_annual_usd": c_extra_year,
            "annual_total_usd": list(m91["year"]),
            "extra_cleanroom_sqft": extra_clean91_sqft,
            "dry_warehouse_sqft": [0, 0],
            "days_5_wafer": {"mean": round(got["C_5"]["mean"], 2), "p90": round(got["C_5"]["p90"], 2)},
            "days_10_wafer": {"mean": round(got["C_10"]["mean"], 2), "p90": round(got["C_10"]["p90"], 2)},
            "two_tool_pools": two_tool_pools_91,
            "total_pools": len(p91),
            "extra_staff": round(m91["staff"][0] - m85["staff"][0]),
        },
    }

    flow_redraft = load_flow()
    new_plates = plates(kept(flow_redraft, options(flow_redraft)[QUICK])) - opt["goal"]["plates_kept_between_runs"]
    slots_5, chips_5, _ = slot_cost(5, new_plates, FILLS[0])
    slots_10, chips_10, _ = slot_cost(10, new_plates, FILLS[0])

    per_design: list[dict[str, Any]] = []
    for key in ("B", "C"):
        st = strategies[key]
        cap_yr = [x / SPREAD_YEARS for x in st["extra_capital_with_contingency_usd"]]
        ann_yr = st["extra_annual_usd"]
        for runs in (360, 180, 52):
            designs_yr = runs * slots_5
            cap_d = [x / designs_yr for x in cap_yr]
            ann_d = [x / designs_yr for x in ann_yr]
            tot_d = [cap_d[0] + ann_d[0], cap_d[1] + ann_d[1]]
            per_design.append({
                "strategy": key,
                "runs_per_year": runs,
                "paid_designs_per_year": designs_yr,
                "capital_per_design_usd": [round(x, 2) for x in cap_d],
                "annual_per_design_usd": [round(x, 2) for x in ann_d],
                "total_added_per_design_usd": [round(x, 2) for x in tot_d],
                "per_chip_5_wafer_usd": [round(x / chips_5, 2) for x in tot_d],
                "per_chip_10_wafer_usd": [round(x / chips_10, 2) for x in tot_d],
            })

    return {
        "baseline_budget": {
            "first_spares_85_usd": [round(x) for x in baseline_first_spares],
            "annual_tool_replacement_usd": [2000000, 5000000],
            "contingency": contingency,
            "spread_years": SPREAD_YEARS,
            "paid_fill_rate": FILLS[0],
            "paid_slots_per_run": slots_5,
            "good_chips_5_wafer": chips_5,
            "good_chips_10_wafer": chips_10,
        },
        "chassis": chassis,
        "subassemblies": modules,
        "storage": storage,
        "annual_replenishment": replenish,
        "strategies": strategies,
        "per_design_impact": per_design,
    }


def fmt_m(pair: list[float] | Range, decimals: int = 1) -> str:
    return f"${pair[0] / 1e6:,.{decimals}f}–{pair[1] / 1e6:,.{decimals}f}M"


def fmt_k(pair: list[float] | Range) -> str:
    return f"${pair[0] / 1e3:,.0f}–{pair[1] / 1e3:,.0f}k"


def print_report(rep: dict[str, Any]) -> None:
    ch = rep["chassis"]
    sub = rep["subassemblies"]
    st_area = rep["storage"]
    ann = rep["annual_replenishment"]
    base = rep["baseline_budget"]

    print(
        f"=== 1. Standardized Chassis Families: {ch['live_tools']} Live Tools -> "
        f"{ch['family_count']} Families & {ch['donor_carcasses']} Donor Carcasses ==="
    )
    print(f"{'Chassis family':<52}{'Live':>6}{'Donors':>8}{'As-is':>14}{'Landed':>14}")
    for f in ch["families"]:
        asis = fmt_k(f["as_is_usd"]) if f["donor_carcasses"] else "$0"
        land = fmt_k(f["landed_usd"]) if f["donor_carcasses"] else "$0"
        print(f"{f['family']:<52}{f['live_tools']:>6}{f['donor_carcasses']:>8}{asis:>14}{land:>14}")
    print(
        f"{'Total standardized fleet':<52}{ch['live_tools']:>6}{ch['donor_carcasses']:>8}"
        f"{fmt_m(ch['as_is_purchase_usd'], 2):>14}{fmt_m(ch['donors_landed_usd'], 2):>14}"
    )
    un = ch["unstandardized_comparison"]
    print(
        f"Unstandardized auction mix ({un['distinct_models']} models): {un['donors_needed']} donors needed "
        f"({fmt_m(un['implied_landed_usd'], 2)} landed) -> standardization avoids {un['extra_donors_avoided']} carcasses."
    )

    print("\n=== 2. Strategy B Pre-Tested Critical Subassembly Pool (Above $5.1–15.3M First Spares) ===")
    print(f"{'Subassembly / test kit':<54}{'Qty':>5}{'Unit':>16}{'Total':>16}{'Basis':>12}")
    for item in sub["items"]:
        print(
            f"{item['item']:<54}{item['qty']:>5}{fmt_k(item['unit_usd']):>16}"
            f"{fmt_k(item['total_usd']):>16}{item['basis']:>12}"
        )
    b = rep["strategies"]["B"]
    print(f"{'Subassembly pool subtotal':<54}{sub['total_units']:>5}{'':>16}{fmt_m(sub['total_usd'], 2):>16}")
    print(f"{'Donor carcasses landed (18 units)':<54}{ch['donor_carcasses']:>5}{'':>16}{fmt_m(ch['donors_landed_usd'], 2):>16}")
    print(f"{'Strategy B extra capital (direct)':<54}{'':>5}{'':>16}{fmt_m(b['extra_capital_direct_usd'], 2):>16}")
    print(
        f"{'Strategy B extra capital (with 25–40% contingency)':<54}{'':>5}{'':>16}"
        f"{fmt_m(b['extra_capital_with_contingency_usd'], 2):>16}"
    )
    print(
        f"Annual rebuild & KrF laser replenishment ({ann['expected_major_swaps_per_year']:.1f} swaps/yr): "
        f"{fmt_m(ann['total_annual_usd'], 2)}/yr "
        f"(existing budget already carries {fmt_m(base['annual_tool_replacement_usd'], 0)}/yr tool replacement)."
    )
    print(
        f"Dry gray-space storage: {st_area['total_dry_warehouse_sqft'][0]:,}–{st_area['total_dry_warehouse_sqft'][1]:,} sq ft "
        f"({st_area['pocatello_share_of_campus'][0]:.1%}–{st_area['pocatello_share_of_campus'][1]:.1%} of Pocatello's "
        f"{st_area['pocatello_total_buildings_sqft']:,} sq ft buildings, 0 sq ft of ISO 5 cleanroom)."
    )

    print("\n=== 3. Three Spare-Parts Strategies Compared (360 Runs/Yr, 3.3 V, Existing Cleanroom, SE Asia) ===")
    print(
        f"{'Strategy':<43}{'Tools':>6}{'Donors':>7}{'Extra open':>14}{'To open':>12}"
        f"{'Extra/yr':>13}{'5w avg/p90':>12}{'10w avg/p90':>13}"
    )
    for key in ("A", "B", "C"):
        s = rep["strategies"][key]
        ex_open = "$0" if key == "A" else f"+{fmt_m(s['extra_capital_with_contingency_usd'], 1)}"
        ex_yr = "$0" if key == "A" else f"+{fmt_m(s['extra_annual_usd'], 2)}"
        d5 = f"{round(s['days_5_wafer']['mean'])} / {round(s['days_5_wafer']['p90'])} d"
        d10 = f"{round(s['days_10_wafer']['mean'])} / {round(s['days_10_wafer']['p90'])} d"
        print(
            f"{s['name']:<43}{s['live_tools']:>6}{s['donor_carcasses']:>7}{ex_open:>14}"
            f"{fmt_m(s['open_usd'], 0):>12}{ex_yr:>13}{d5:>12}{d10:>13}"
        )

    print(
        f"\n=== 4. Cost Added per Full-Tile Design over {base['spread_years']} Years "
        f"({base['paid_slots_per_run']} Paid Slots/Run at {base['paid_fill_rate']:.0%} Fill) ==="
    )
    c5_head = f"5w ({base['good_chips_5_wafer']} chips)"
    c10_head = f"10w ({base['good_chips_10_wafer']} chips)"
    print(
        f"{'Strategy & volume':<34}{'Designs/yr':>11}{'Cap/design':>13}{'Rebuild/design':>16}"
        f"{'Total/design':>15}{c5_head:>16}{c10_head:>17}"
    )
    for row in rep["per_design_impact"]:
        label = f"Strategy {row['strategy']}, {row['runs_per_year']} runs/yr"
        cap_s = f"${row['capital_per_design_usd'][0]:,.0f}–${row['capital_per_design_usd'][1]:,.0f}"
        ann_s = f"${row['annual_per_design_usd'][0]:,.0f}–${row['annual_per_design_usd'][1]:,.0f}"
        tot_s = f"${row['total_added_per_design_usd'][0]:,.0f}–${row['total_added_per_design_usd'][1]:,.0f}"
        c5_s = f"${row['per_chip_5_wafer_usd'][0]:.2f}–${row['per_chip_5_wafer_usd'][1]:.2f}"
        c10_s = f"${row['per_chip_10_wafer_usd'][0]:.2f}–${row['per_chip_10_wafer_usd'][1]:.2f}"
        print(f"{label:<34}{row['paid_designs_per_year']:>11,}{cap_s:>13}{ann_s:>16}{tot_s:>15}{c5_s:>16}{c10_s:>17}")


def main() -> int:
    parser = argparse.ArgumentParser(description="Model and price on-site donor carcasses and critical spares.")
    parser.add_argument("--assumptions", type=Path, default=DEFAULT_PATH)
    parser.add_argument("--reps", type=int, default=SIM["reps"], help="simulation replications (default: 16)")
    parser.add_argument("--json", action="store_true", dest="as_json", help="emit structured JSON")
    args = parser.parse_args()
    report = build_report(load_assumptions(args.assumptions), sim={**SIM, "reps": args.reps})
    if args.as_json:
        print(json.dumps(report, indent=2))
        return 0
    print_report(report)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

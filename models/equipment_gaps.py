#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
"""What happens if we split our wet benches four ways and buy three auxiliary tool types we left out?

Tests two gaps flagged in docs/small-fab-evidence.md against the 85-tool plan:
  1. Splitting wet cleans across Stanford's four contamination classes (pre-diffusion/pre-gate RCA,
     front-end acid/resist strip, salicide transition-metal etch, and post-metal/via back-end cleans)
     instead of two (before metal vs. after metal).
  2. Adding three auxiliary 200 mm tool types that appear in Intel Resale Corporation's surplus fab
     catalog: post-metal-etch solvent spray processors, deep-UV photoresist photostabilizers, and
     dedicated clean/metal wafer-cassette and SMIF-box washers (at least two per inline group).

Sources and discussion: docs/equipment-gaps.md.
"""

from __future__ import annotations

import copy
from functools import lru_cache
from typing import Any

from fab_line_sim import results
from fab_optimizer import Counts, Line, by_tool, load, opening, with_tools
from fab_staffing import load_staffing, staff
from fab_tour_plan import SIZES, chosen
from fast_fab import FILLS, GOAL_DAYS, QUICK, SPREAD_YEARS, change, line_for, r, slot_cost, tools_in, yearly
from process_flow import DEFAULT_PATH as REDRAFT_PATH
from process_flow import FIRST_PATH, plates
from process_flow import load as load_flow
from safer_fab import EXTRA, HOLDS, OUTAGES, REPAIR_HOURS, SETUP_HOURS, SPARES, money, ready
from voltage_menu import kept, options
from used_tool_fab import ai_speedup

SQFT_PER_M2 = 10.7639
CLEARANCE_M = 0.8  # service clearance around each tool, models/tool_sizes.json
POCATELLO_FAB10_CLEAN_SQFT = 40_000  # 1997 AMI Fab 10 opening release & Sept 2025 sale notice
POCATELLO_COMBINED_CLEAN_SQFT = 57_000  # Fab 10 + clean-linked Fab 9 primary cleanroom (before 16k expansion)
POCATELLO_AISLE_M = 76.0  # usable length of each Fab 10 cleanroom aisle, site/js/fab-layout.js
SIM = {"reps": 16, "years": 1.5}

# Stanford Nanofabrication Facility (SNF) / EE410 four-way wet-clean separation
# (Prof. Krishna Saraswat, https://web.stanford.edu/class/ee410/cleaning.pdf):
#   1. wbdiff     — pre-diffusion / pre-gate RCA clean before quartz furnaces, strictly metal- & alkali-free
#   2. wbnonmetal — front-end piranha / SC1 / DHF / hot-phosphoric cleans before any metal or silicide
#   3. wbsilicide — Co/Ti salicide pre-clean and selective unreacted transition-metal wet etch
#   4. wbmetal    — back-end post-metal, contact, via, and pad cleans after silicide / TiN / W / AlCu
WET_CLASSES: dict[str, dict[str, Any]] = {
    "Wet bench: pre-furnace clean": {
        "snf_station": "wbdiff",
        "side": "clean",
        "rule": "Pre-diffusion and pre-gate-oxide RCA clean before quartz furnaces; strictly metal- and alkali-free",
        "steps": ["START", "PADOX", "LINER", "SACOX", "TKOX", "TNOX", "LVGOX", "REOX"],
    },
    "Wet bench: front-end strip": {
        "snf_station": "wbnonmetal",
        "side": "clean",
        "rule": "Front-end piranha, DHF, nitride and post-implant/etch cleans before any metal or silicide",
        "steps": [
            "STIE", "NITSTRIP", "DNWS", "NWS", "PWS", "TNS", "TPS", "LVNTS", "LVPTS", "WELLRTA",
            "TGOE", "LVGE", "BFR", "GATEE", "NLDDS", "HNLDDS", "PLDDS", "LVNXS", "LVPXS", "TIPRTA",
            "SPE", "NSDS", "PSDS", "SDRTA", "SABE",
        ],
    },
    "Wet bench: salicide": {
        "snf_station": "wbsilicide",
        "side": "metal",
        "rule": "Co/Ti pre-deposition HF clean and selective unreacted transition-metal wet strip",
        "steps": ["SALMET", "SALWET"],
    },
    "Wet bench: after metal": {
        "snf_station": "wbmetal",
        "side": "metal",
        "rule": "Back-end contact, via, metal and pad cleans once silicide, Ti/TiN, W or AlCu are present",
        "steps": ["CONTE", "CONTB", "M1E", "V1E", "M2E", "V2E", "M3E", "V3E", "M4E", "V4E", "M5E", "PADE"],
    },
}

# Post-AlCu Cl2/BCl3 metal-etch steps that move from an open aqueous wet bench to an enclosed
# heated rotational solvent spray processor (e.g. EKC265 / PRX-127 chemistry) in Case 3.
SOLVENT_SPRAY_STEPS = ["M1E", "M2E", "M3E", "M4E", "M5E"]

# Mask levels followed by high-current source/drain or extension implants (NLDD, PLDD, LVNX, LVPX, NSD, PSD)
# or high-power Cl2/BCl3 AlCu plasma etches (M1..M5), where DUV photostabilization cross-links resist before
# beam/plasma heating so it does not reticulate, blister or pop.
UV_CURE_STEPS = ["NLDD", "PLDD", "LVNX", "LVPX", "NSD", "PSD", "M1", "M2", "M3", "M4", "M5"]

# Three omitted 200 mm auxiliary tool groups from Intel Resale Corporation's surplus equipment catalog
# (https://www.intel.de/content/dam/doc/reference-guide/irc-fab-equipment-list.pdf, read December 2026).
# Secondary brokers list these models as "Request quote"; price_usd ranges below are our explicit assumptions.
AUXILIARY_TOOLS: dict[str, dict[str, Any]] = {
    "Solvent spray, after metal": {
        "count": 2,
        "role": "inline",
        "irc_entry": "SEMITOOL WST 308 — SOLVENT SPRAY PROCESSOR (SSPli, 200mm)",
        "irc_source": "https://www.intel.de/content/dam/doc/reference-guide/irc-fab-equipment-list.pdf",
        "why": "Heated enclosed solvent/amine polymer strip after Cl2/BCl3 AlCu metal etch so residual chlorine cannot corrode wiring",
        "steps": SOLVENT_SPRAY_STEPS,
        "wafers_per_hour": 25,  # 25-wafer batch rotor; modeled at Wet bench 1.0 h whole-run batch time
        "price_usd": [60_000, 180_000],  # assumption: between single-wafer strip ($50-120k) and full wet bench ($150-400k)
        "width_m": 0.91,
        "depth_m": 0.99,
        "height_m": 1.55,
        "basis": "similar",
        "machine": "Semitool WST 306 MG batch spray solvent chassis (36 × 39 × 61 in); remote drum cabinet excluded",
        "source": "https://www.wotol.com/product/semitool-wst-306-mg/2631312",
        "bay_id": "bay-5",
        "side": "metal",
    },
    "UV resist cure": {
        "count": 2,
        "role": "inline",
        "irc_entry": "AXCELIS TECHNOLOGIES INC 200 PCU — DUV CURE (DUVxx, 200mm)",
        "irc_source": "https://www.intel.de/content/dam/doc/reference-guide/irc-fab-equipment-list.pdf",
        "why": "Broadband DUV flood + ramped hot-chuck photostabilization before high-current implants and AlCu metal etches",
        "steps": UV_CURE_STEPS,
        "wafers_per_hour": 40,  # dual-unicassette 200 mm handler, similar throughput to Gasonics L3510 stripper
        "price_usd": [50_000, 150_000],  # assumption: comparable to used 200 mm Gasonics/Axcelis atmospheric strip/cure tools
        "width_m": 1.10,
        "depth_m": 1.60,
        "height_m": 1.75,
        "basis": "similar",
        "machine": "Axcelis / Fusion 200PCU (no public floor drawing; sized slightly larger than 0.85 × 1.10 m Gasonics L3510)",
        "source": "https://www.chiphistory.org/343-fusion-200-pcu-photostabilizer",
        "also": "https://www.exapro.com/axcelis-fusion-200-pcu-p240707287/",
        "bay_id": "bay-2",
        "side": "shared",
    },
    "Cassette and box washer": {
        "count": 2,
        "role": "support",
        "irc_entry": "SEMITOOL STORM II — BOAT BOX CLEAN (BBCxx, 200mm, FAB SUPPORT)",
        "irc_source": "https://www.intel.de/content/dam/doc/reference-guide/irc-fab-equipment-list.pdf",
        "why": "One clean front-end washer and one back-end metal washer so 25-slot cassettes and SMIF boxes do not carry metal or outgassing organics back to furnace wafers",
        "steps": [],  # washes empty carriers asynchronously off the wafer lot critical path
        "wafers_per_hour": 1,
        "price_usd": [40_000, 120_000],  # assumption: DI-water/surfactant centrifugal carrier washer, quote-only on surplus sites
        "width_m": 1.68,
        "depth_m": 1.52,
        "height_m": 1.80,
        "basis": "similar",
        "machine": "Semitool Storm III wafer cassette / box cleaner (66 × 60 × 48 in envelope)",
        "source": "https://www.tarasemi.com/listings/7700345-used-semitool-storm-iii-wafer-cassette-box-clean-system",
        "also": "https://sitekprocess.com/equipment-box-washers/",
        "bay_id": "bay-5",
        "side": "split",
    },
}


def wet_step_ids(flow: dict[str, Any], skip: set[str] | None = None) -> list[str]:
    """Ordered step IDs that visit a wet bench in the given process flow."""
    omitted = skip or set()
    return [s["id"] for s in flow["steps"] if s["id"] not in omitted and "Wet bench" in s["tools"]]


def wet_class_visits(flow: dict[str, Any] | None = None, voltage: str = QUICK, with_solvent_spray: bool = False) -> dict[str, int]:
    """Wet-clean visits per wafer by contamination class (plus solvent spray when enabled)."""
    fl = load_flow(FIRST_PATH) if flow is None else flow
    skip = options(fl)[voltage]
    active = set(wet_step_ids(fl, skip))
    out: dict[str, int] = {}
    for pool_name, info in WET_CLASSES.items():
        steps = [s for s in info["steps"] if s in active]
        if with_solvent_spray and pool_name == "Wet bench: after metal":
            steps = [s for s in steps if s not in SOLVENT_SPRAY_STEPS]
        out[pool_name] = len(steps)
    if with_solvent_spray:
        out["Solvent spray, after metal"] = sum(s in active for s in SOLVENT_SPRAY_STEPS)
    return out


def uv_cure_visits(flow: dict[str, Any] | None = None, voltage: str = QUICK) -> int:
    """Inline UV photostabilization visits per wafer in the selected voltage option."""
    fl = load_flow(FIRST_PATH) if flow is None else flow
    skip = options(fl)[voltage]
    active = {s["id"] for s in fl["steps"] if s["id"] not in skip}
    return sum(s in active for s in UV_CURE_STEPS)


def pools_4way(with_aux: bool = False) -> list[dict[str, Any]]:
    """Optimizer pool definitions replacing the 2-way wet-bench split with Stanford's 4 classes.

    In Case 3 (with_aux=True), post-AlCu-etch polymer removal (M1E..M5E) moves onto the enclosed
    post-metal solvent spray pool (modeled with Wet bench's 1-hour whole-run batch rule), and
    UV resist cure runs immediately after Coat and develop track on the 4 high-current implant
    and 5 AlCu metal-etch masks (modeled at 40 wafers/hour via sampled=50/40 on the 50 wph track step).
    """
    opt = load()[0]
    base = [copy.deepcopy(p) for p in opt["pools"] if p["tool"] != "Wet bench"]
    for pool_name, info in WET_CLASSES.items():
        steps = list(info["steps"])
        if with_aux and pool_name == "Wet bench: after metal":
            steps = [s for s in steps if s not in SOLVENT_SPRAY_STEPS]
        base.append({"pool": pool_name, "tool": "Wet bench", "steps": steps})
    if with_aux:
        base.append({"pool": "Solvent spray, after metal", "tool": "Wet bench", "steps": list(SOLVENT_SPRAY_STEPS)})
        track_wph = 50.0
        uv_wph = float(AUXILIARY_TOOLS["UV resist cure"]["wafers_per_hour"])
        base.append({
            "pool": "UV resist cure",
            "tool": "Coat and develop track",
            "steps": list(UV_CURE_STEPS),
            "sampled": track_wph / uv_wph,
        })
    return base


@lru_cache(maxsize=1)
def _baseline_chosen() -> dict[str, int]:
    return chosen()


def counts_4way(wet_split: tuple[int, int, int, int], with_aux: bool = False) -> Counts:
    """Pool tool counts starting from the 85-tool baseline, with a 4-way wet split and optional inline aux pools."""
    base = {k: v for k, v in _baseline_chosen().items() if not k.startswith("Wet bench")}
    names = list(WET_CLASSES)
    for name, n in zip(names, wet_split):
        base[name] = n
    if with_aux:
        base["Solvent spray, after metal"] = int(AUXILIARY_TOOLS["Solvent spray, after metal"]["count"])
        base["UV resist cure"] = int(AUXILIARY_TOOLS["UV resist cure"]["count"])
    return base


def total_tool_count(pools_counts: Counts, with_aux: bool = False) -> int:
    """Total wafer-fab tools including the 11 baseline support tools and (in Case 3) 2 cassette/box washers."""
    opt, cfg, flow = load()
    support = sum(t["min"] for t in cfg["tools"] if t["tool"] in opt["support_tools"])
    box_washers = int(AUXILIARY_TOOLS["Cassette and box washer"]["count"]) if with_aux else 0
    return sum(pools_counts.values()) + support + box_washers


def sim_case(
    wafers: int,
    runs: int,
    pools_counts: Counts,
    custom_pools: list[dict[str, Any]] | None = None,
    outages: tuple[float, float] = SPARES,
    voltage: str = QUICK,
    redraft: bool = False,
) -> dict[str, Any]:
    """Simulation configuration matching safer_fab.py + speed_curve.py for 5- or 10-wafer runs."""
    fl = load_flow(REDRAFT_PATH if redraft else FIRST_PATH)
    skip = tuple(options(fl)[voltage])
    c = change(wafers, runs, True, True, extra_load=EXTRA, hold_factor=HOLDS)
    if custom_pools is not None:
        c["set"]["pools"] = custom_pools
    return {
        **c,
        "lots_per_run": -(-wafers // 25),
        "setup_hours": SETUP_HOURS,
        "repair_hours": REPAIR_HOURS,
        "ready": ready(pools_counts),
        "outages": outages,
        **({"redraft": True} if redraft else {}),
        "menu": [(1, skip)],
    }


def scenario_definitions() -> dict[str, dict[str, Any]]:
    """Named equipment scenarios from Case 0 (baseline 85 tools) through Case 3 (4-way wet + 3 aux groups)."""
    base85 = dict(_baseline_chosen())
    p4 = pools_4way(with_aux=False)
    p4_aux = pools_4way(with_aux=True)
    return {
        "Case 0: 85 tools, 2-way wet (3+2 = 5)": {
            "wet_split": (3, 2),
            "wet_benches": 5,
            "with_aux": False,
            "counts": base85,
            "pools": None,
        },
        "Case 1a: 85 tools, 4-way wet (2+1+1+1 = 5)": {
            "wet_split": (2, 1, 1, 1),
            "wet_benches": 5,
            "with_aux": False,
            "counts": counts_4way((2, 1, 1, 1)),
            "pools": p4,
        },
        "Case 1b: 85 tools, 4-way wet (1+2+1+1 = 5)": {
            "wet_split": (1, 2, 1, 1),
            "wet_benches": 5,
            "with_aux": False,
            "counts": counts_4way((1, 2, 1, 1)),
            "pools": p4,
        },
        "Case 2a: 88 tools, 4-way wet (2+2+2+2 = 8)": {
            "wet_split": (2, 2, 2, 2),
            "wet_benches": 8,
            "with_aux": False,
            "counts": counts_4way((2, 2, 2, 2)),
            "pools": p4,
        },
        "Case 2b: 89 tools, 4-way wet (3+2+2+2 = 9)": {
            "wet_split": (3, 2, 2, 2),
            "wet_benches": 9,
            "with_aux": False,
            "counts": counts_4way((3, 2, 2, 2)),
            "pools": p4,
        },
        "Case 2c: 89 tools, 4-way wet (2+3+2+2 = 9)": {
            "wet_split": (2, 3, 2, 2),
            "wet_benches": 9,
            "with_aux": False,
            "counts": counts_4way((2, 3, 2, 2)),
            "pools": p4,
        },
        "Case 3a: 94 tools, 4-way wet (2+2+2+2) + 6 aux": {
            "wet_split": (2, 2, 2, 2),
            "wet_benches": 8,
            "with_aux": True,
            "counts": counts_4way((2, 2, 2, 2), with_aux=True),
            "pools": p4_aux,
        },
        "Case 3b: 95 tools, 4-way wet (2+3+2+2) + 6 aux": {
            "wet_split": (2, 3, 2, 2),
            "wet_benches": 9,
            "with_aux": True,
            "counts": counts_4way((2, 3, 2, 2), with_aux=True),
            "pools": p4_aux,
        },
    }


def aux_direct_capex_usd() -> dict[str, tuple[float, float]]:
    """Direct purchase, refurbish, move/install, and contingency-loaded capital for the 6 auxiliary tools."""
    _, cfg, _ = load()
    refurb = cfg["refurbish_share_of_price"]
    install = cfg["move_and_install_per_tool_usd"]
    cont = cfg["contingency"]
    buy_lo = sum(x["count"] * x["price_usd"][0] for x in AUXILIARY_TOOLS.values())
    buy_hi = sum(x["count"] * x["price_usd"][1] for x in AUXILIARY_TOOLS.values())
    ref_lo, ref_hi = buy_lo * refurb[0], buy_hi * refurb[1]
    n_aux = sum(int(x["count"]) for x in AUXILIARY_TOOLS.values())
    ins_lo, ins_hi = n_aux * install[0], n_aux * install[1]
    sub_lo, sub_hi = buy_lo + ref_lo + ins_lo, buy_hi + ref_hi + ins_hi
    return {
        "Used tools (6 aux)": (buy_lo, buy_hi),
        "Refurbish (50-100%)": (ref_lo, ref_hi),
        "Move and install (6 aux)": (ins_lo, ins_hi),
        "Direct tool subtotal": (sub_lo, sub_hi),
        "With 25-40% contingency": (sub_lo * (1 + cont[0]), sub_hi * (1 + cont[1])),
    }


def case_money(wet_benches: int, with_aux: bool = False, runs: int = 360, wafers: int = 5) -> dict[str, Any]:
    """Opening, yearly, and per-design costs in an existing Southeast Asia cleanroom.

    Matches safer_fab.money(chosen(), runs) exactly at wet_benches=5, with_aux=False, wafers=5,
    while scaling facility services (grows_with_tools = 0.5) and adding the 3 auxiliary tool groups.
    """
    opt, cfg, flow = load()
    line = line_for({**change(wafers, runs, True, True), "lots_per_run": -(-wafers // 25)})
    ai = ai_speedup(cfg)
    tool_counts = by_tool(line, _baseline_chosen())
    tool_counts["Wet bench"] = wet_benches
    ext_cfg = copy.deepcopy(cfg)
    for name, spec in AUXILIARY_TOOLS.items():
        ext_cfg["tools"].append({
            "tool": name,
            "steps": 0,
            "wafers_per_hour": spec["wafers_per_hour"],
            "min": 0,
            "price_usd": list(spec["price_usd"]),
        })
        if with_aux:
            tool_counts[name] = int(spec["count"])
    n_tools = sum(tool_counts.values())
    people = sum(staff(load_staffing(), line, n_tools, 1).values())
    new = plates(kept(flow, options(flow)[QUICK])) - opt["goal"]["plates_kept_between_runs"]
    slots, chips, direct = slot_cost(wafers, new, FILLS[0])
    opened, new_site = (opening(ext_cfg, tool_counts, line.grows, case=c) for c in ("existing_cleanroom", "new_site"))
    year = yearly(ext_cfg, tool_counts, line.grows, people)
    share = tuple(y / runs / slots for y in year)
    sized = with_tools(ext_cfg, tool_counts, line.grows)
    return {
        "tools": n_tools,
        "staff": (people, people),
        "open": opened,
        "year": year,
        "open, AI": opening(ext_cfg, tool_counts, line.grows, case="existing_cleanroom", speedup=ai),
        "year, AI": yearly(ext_cfg, tool_counts, line.grows, tuple(people / x for x in ai)),
        "existing cleanroom saves": tuple(n - o for n, o in zip(new_site, opened)),
        "design, share": share,
        "design": tuple(x + direct for x in share),
        "chip": tuple((x + direct) / chips for x in share),
        "design, opening": tuple(o / SPREAD_YEARS / runs / slots for o in opened),
        "budget_clean_sqft": tuple(sized["cleanroom"]["square_feet"]),
    }


def _oriented(width_m: float, depth_m: float) -> tuple[float, float]:
    """Match site/js/fab-layout.js: turn tools deeper than 4.6 m along the bay row."""
    return (depth_m, width_m) if depth_m > 4.6 else (width_m, depth_m)


def _bay_need_and_depths(units: list[tuple[float, float]]) -> tuple[float, list[float]]:
    """Two-row column packing rule from site/js/fab-layout.js (0.8 m toolGap)."""
    col_widths, col_depths = [], []
    for i in range(0, len(units), 2):
        pair = units[i:i + 2]
        col_widths.append(max(w for w, _ in pair) + CLEARANCE_M)
        col_depths.append(sum(d for _, d in pair))
    need = sum(col_widths) + CLEARANCE_M
    return max(12.5, need), col_depths


def floor_fit(wet_benches: int, with_aux: bool = False) -> dict[str, Any]:
    """Footprint, scaled cleanroom budget, schematic cleanroom area, and Pocatello Fab 10 fit.

    Replicates the exact bay dimensions and non-wafer station footprints from site/js/fab-layout.js
    and models/tool_sizes.json so cleanroom fit is checked deterministically in pure Python.
    """
    opt, _, flow = load()
    line = Line(opt, load()[1], flow)
    counts = by_tool(line, _baseline_chosen())
    counts["Wet bench"] = wet_benches

    # Direct wafer-tool chassis area and 0.8 m cleared envelope
    chassis_m2 = sum(n * SIZES[t]["width_m"] * SIZES[t]["depth_m"] for t, n in counts.items())
    cleared_m2 = sum(n * (SIZES[t]["width_m"] + CLEARANCE_M) * (SIZES[t]["depth_m"] + CLEARANCE_M) for t, n in counts.items())
    if with_aux:
        for spec in AUXILIARY_TOOLS.values():
            chassis_m2 += spec["count"] * spec["width_m"] * spec["depth_m"]
            cleared_m2 += spec["count"] * (spec["width_m"] + CLEARANCE_M) * (spec["depth_m"] + CLEARANCE_M)

    # Bay assignments from site/js/fab-tour-data.js + non-wafer station sizes from site/js/fab-layout.js
    bay_tools: dict[str, list[str]] = {
        "bay-1": ["Furnace tube", "Rapid heating"],
        "bay-2": ["KrF scanner", "Coat and develop track", "i-line scanner, full field", "Line-width microscope", "Overlay metrology"],
        "bay-3": ["Dry etcher", "Resist strip"],
        "bay-4": [
            "Medium-current implanter", "High-current implanter", "High-energy implanter",
            "Metal deposition", "General insulator deposition", "Gap-fill oxide deposition", "Tungsten deposition",
        ],
        "bay-5": ["Wet bench", "Polisher", "Wafer sorters, laser marker and scrubbers"],
        "bay-6": [
            "Film thickness metrology", "Defect inspection",
            "Defect review microscope and particle counter", "Resistance, stress and electrical test",
        ],
    }
    station_units: dict[str, list[tuple[float, float]]] = {
        "bay-store": [(2.2, 1.8)] * 3,
        "bay-0": [(2.3, 2.4), (1.57, 3.54), (1.85, 2.22)],
        "bay-7": [(1.2, 1.2), (2.2, 2.6)],
        "bay-8": [(2.0, 1.5), (2.3, 1.8), (2.2, 1.8)],
        "bay-recv": [(2.4, 2.2), (2.0, 2.2)],
        "bay-ship": [(2.1, 1.6), (2.4, 2.2)],
    }

    bay_units: dict[str, list[tuple[float, float]]] = {k: list(v) for k, v in station_units.items()}
    for bay_id, tnames in bay_tools.items():
        units: list[tuple[float, float]] = []
        # Preserve clean/shared/metal ordering in mixed bays so column pairing matches fab-layout.js
        if bay_id == "bay-5":
            # Wet bench clean parts, then shared sorters, then metal wet benches + polishers (+ aux in Case 3)
            clean_wb = 3 if wet_benches == 5 else (wet_benches - 4)  # pre-furnace + front-end strip
            metal_wb = wet_benches - clean_wb  # salicide + after-metal
            wb_dim = _oriented(SIZES["Wet bench"]["width_m"], SIZES["Wet bench"]["depth_m"])
            pol_dim = _oriented(SIZES["Polisher"]["width_m"], SIZES["Polisher"]["depth_m"])
            sort_dim = _oriented(SIZES["Wafer sorters, laser marker and scrubbers"]["width_m"],
                                 SIZES["Wafer sorters, laser marker and scrubbers"]["depth_m"])
            clean_list = [wb_dim] * clean_wb + [pol_dim] * 2
            shared_list = [sort_dim] * counts["Wafer sorters, laser marker and scrubbers"]
            metal_list = [wb_dim] * metal_wb + [pol_dim] * (counts["Polisher"] - 2)
            if with_aux:
                wash = AUXILIARY_TOOLS["Cassette and box washer"]
                solv = AUXILIARY_TOOLS["Solvent spray, after metal"]
                wash_dim = _oriented(wash["width_m"], wash["depth_m"])
                solv_dim = _oriented(solv["width_m"], solv["depth_m"])
                clean_list.append(wash_dim)
                metal_list.extend([solv_dim] * int(solv["count"]) + [wash_dim])
            units = clean_list + shared_list + metal_list
        else:
            for t in tnames:
                units.extend([_oriented(SIZES[t]["width_m"], SIZES[t]["depth_m"])] * counts[t])
            if with_aux and bay_id == "bay-2":
                uv = AUXILIARY_TOOLS["UV resist cure"]
                units.extend([_oriented(uv["width_m"], uv["depth_m"])] * int(uv["count"]))
        bay_units[bay_id] = units

    packed = {bid: _bay_need_and_depths(u) for bid, u in bay_units.items()}
    max_col_depth = max(d for _, depths in packed.values() for d in depths)
    bay_depth_m = 1.2 + 1.8 + 0.3 + max_col_depth
    aisle_m, bay_gap_m = 6.8, 1.0

    # 1. Compact single-aisle schematic strip (site/js/fab-layout.js layoutFab)
    north_ids = ["bay-store", "bay-0", "bay-2", "bay-1", "bay-3", "bay-6", "bay-7", "bay-8"]
    south_ids = ["bay-recv", "bay-5", "bay-4", "bay-ship"]
    row_widths = {
        "north": sum(packed[b][0] for b in north_ids) + bay_gap_m * (len(north_ids) - 1),
        "south": sum(packed[b][0] for b in south_ids) + bay_gap_m * (len(south_ids) - 1),
    }
    inner_m = max(row_widths.values())
    dirty = {"bay-recv", "bay-ship"}
    clean_bay_area_m2 = 0.0
    clean_west, clean_east = inner_m / 2, -inner_m / 2
    for row_name, ids in (("north", north_ids), ("south", south_ids)):
        total_w = sum(packed[b][0] for b in ids)
        extra = inner_m - row_widths[row_name]
        x = -inner_m / 2
        for b in ids:
            w = packed[b][0] + extra * packed[b][0] / total_w
            if b not in dirty:
                clean_bay_area_m2 += w * bay_depth_m
                clean_west = min(clean_west, x)
                clean_east = max(clean_east, x + w)
            x += w + bay_gap_m
    schematic_clean_sqft = (clean_bay_area_m2 + (clean_east - clean_west) * aisle_m) * SQFT_PER_M2

    # 2. Pocatello Fab 10 1:1 shell fit (site/js/fab-layout.js layoutPocatelloFab)
    f10_rows = [
        (["bay-0", "bay-2", "bay-1", "bay-6"], POCATELLO_AISLE_M, True),
        (["bay-3", "bay-5"], POCATELLO_AISLE_M, True),
        (["bay-4"], 54.0, False),
    ]
    f10_bay_area_m2 = 0.0
    f10_row_needs: dict[str, float] = {}
    for ids, max_span, stretch_to_76 in f10_rows:
        need_row = sum(packed[b][0] for b in ids) + bay_gap_m * (len(ids) - 1)
        f10_row_needs["+".join(ids)] = need_row
        span = min(max_span, max(need_row, POCATELLO_AISLE_M if stretch_to_76 else max_span))
        f10_bay_area_m2 += (span - bay_gap_m * (len(ids) - 1)) * bay_depth_m
    fab10_used_sqft = (f10_bay_area_m2 + POCATELLO_AISLE_M * aisle_m * 2) * SQFT_PER_M2

    # Probe cleanroom (bay-7 inside Fab 9's 7,000 sq ft probe cleanroom)
    f9_north = ["bay-7", "bay-8", "bay-ship"]
    f9_need = sum(packed[b][0] for b in f9_north) + bay_gap_m * (len(f9_north) - 1)
    f9_total = sum(packed[b][0] for b in f9_north)
    bay7_w = packed["bay-7"][0] + (61.0 - f9_need) * packed["bay-7"][0] / f9_total
    probe_used_sqft = bay7_w * bay_depth_m * SQFT_PER_M2

    budget_sqft = case_money(wet_benches, with_aux=with_aux)["budget_clean_sqft"]
    return {
        "chassis_sqft": chassis_m2 * SQFT_PER_M2,
        "cleared_sqft": cleared_m2 * SQFT_PER_M2,
        "budget_clean_sqft": budget_sqft,
        "schematic_clean_sqft": schematic_clean_sqft,
        "fab10_used_sqft": fab10_used_sqft,
        "fab10_and_probe_sqft": fab10_used_sqft + probe_used_sqft,
        "fab10_row_needs_m": f10_row_needs,
        "fits_fab10_40k": (
            fab10_used_sqft <= POCATELLO_FAB10_CLEAN_SQFT
            and budget_sqft[1] <= POCATELLO_FAB10_CLEAN_SQFT
            and f10_row_needs["bay-0+bay-2+bay-1+bay-6"] <= POCATELLO_AISLE_M
            and f10_row_needs["bay-3+bay-5"] <= POCATELLO_AISLE_M
            and f10_row_needs["bay-4"] <= 54.0
        ),
        "fits_combined_57k": (fab10_used_sqft + probe_used_sqft) <= POCATELLO_COMBINED_CLEAN_SQFT,
    }


def simulate_all(reps: int = SIM["reps"], years: float = SIM["years"]) -> dict[tuple[str, int], dict[str, float]]:
    """Run 5-wafer and 10-wafer simulations at 360 runs/yr across all scenarios, plus the lone-salicide check."""
    scenarios = scenario_definitions()
    todo: dict[Any, tuple[Counts, dict[str, Any]]] = {}
    for name, sc in scenarios.items():
        for wafers in (5, 10):
            todo[(name, wafers)] = (sc["counts"], sim_case(wafers, 360, sc["counts"], sc["pools"]))
    # Isolate why even the 2-visit salicide pool needs a second bench when parts take weeks
    lone_sal = counts_4way((2, 3, 1, 2))
    p4 = pools_4way(with_aux=False)
    todo[("Lone salicide (2+3+1+2), with spares", 5)] = (lone_sal, sim_case(5, 360, lone_sal, p4, outages=SPARES))
    todo[("Lone salicide (2+3+1+2), without spares", 5)] = (lone_sal, sim_case(5, 360, lone_sal, p4, outages=OUTAGES))
    return results(todo, reps=reps, years=years)


def main() -> int:
    first_flow, redraft_flow = load_flow(FIRST_PATH), load_flow(REDRAFT_PATH)
    print("=== 4-Way Wet-Bench Partition (Stanford SNF / EE410 Classes) ===")
    v_33 = wet_class_visits(first_flow, QUICK, with_solvent_spray=False)
    v_all_1 = wet_class_visits(first_flow, "Everything", with_solvent_spray=False)
    v_all_2 = wet_class_visits(redraft_flow, "Everything", with_solvent_spray=False)
    v_33_solv = wet_class_visits(first_flow, QUICK, with_solvent_spray=True)
    print(f"{'Pool':<34}{'SNF':<12}{'3.3 V':>7}{'All (draft 1)':>15}{'All (draft 2)':>15}{'Case 3 (3.3 V)':>16}")
    for pool_name, info in WET_CLASSES.items():
        print(f"{pool_name:<34}{info['snf_station']:<12}{v_33[pool_name]:>7}{v_all_1[pool_name]:>15}"
              f"{v_all_2[pool_name]:>15}{v_33_solv[pool_name]:>16}")
    print(f"{'Solvent spray, after metal':<34}{'PRX/EKC':<12}{0:>7}{0:>15}{0:>15}{v_33_solv['Solvent spray, after metal']:>16}")
    print(f"{'Total post-step wet/solvent cleans':<46}{sum(v_33.values()):>7}{sum(v_all_1.values()):>15}"
          f"{sum(v_all_2.values()):>15}{sum(v_33_solv.values()):>16}")
    print(f"Inline UV resist cure visits per wafer: {uv_cure_visits(first_flow, QUICK)} (3.3 V), "
          f"{uv_cure_visits(first_flow, 'Everything')} (all voltages)")

    got = simulate_all()
    scenarios = scenario_definitions()
    print(f"\n=== Turnaround at 360 Runs a Year, 3.3 V, With Spare Parts (goal: 9 in 10 <= {GOAL_DAYS} days) ===")
    print(f"{'Scenario':<48}{'Tools':>6}{'5w avg':>8}{'5w p90':>8}{'10w avg':>9}{'10w p90':>9}")
    for name, sc in scenarios.items():
        n_tools = total_tool_count(sc["counts"], with_aux=sc["with_aux"])
        s5, s10 = got[(name, 5)], got[(name, 10)]
        print(f"{name:<48}{n_tools:>6}{s5['mean']:>8.1f}{s5['p90']:>8.1f}{s10['mean']:>9.1f}{s10['p90']:>9.1f}")
    for extra_key in ("Lone salicide (2+3+1+2), with spares", "Lone salicide (2+3+1+2), without spares"):
        x = got[(extra_key, 5)]
        print(f"  {extra_key:<46}{88:>6}{x['mean']:>8.1f}{x['p90']:>8.1f}{'–':>9}{'–':>9}")

    print("\n=== Three Omitted Auxiliary Tool Groups (Intel 200 mm Surplus List) ===")
    for name, spec in AUXILIARY_TOOLS.items():
        lo, hi = spec["price_usd"]
        print(f"  {name} (x{spec['count']}, {spec['role']}): {spec['irc_entry']} | "
              f"${lo / 1e3:.0f}-{hi / 1e3:.0f}k each | {spec['width_m']:.2f} x {spec['depth_m']:.2f} m ({spec['basis']})")
    for line_name, pair in aux_direct_capex_usd().items():
        print(f"    {line_name:<30} ${pair[0] / 1e6:.2f}-{pair[1] / 1e6:.2f}M")

    print("\n=== Cost & Cleanroom Space (Existing Cleanroom, Southeast Asia, 360 Runs of 5 Wafers) ===")
    print(f"{'Plan':<34}{'Tools':>6}{'Staff':>7}{'To open':>11}{'With AI':>11}{'Each yr':>10}"
          f"{'Design':>13}{'Budget sq ft':>16}{'Fab 10 sq ft':>14}")
    base_open = case_money(5, with_aux=False)["open"]
    for label, wb, aux in (
        ("Case 0: Baseline (5 wet)", 5, False),
        ("Case 2a: 4-way wet (8 wet)", 8, False),
        ("Case 2c: 4-way wet (9 wet)", 9, False),
        ("Case 3a: 8 wet + 6 aux", 8, True),
        ("Case 3b: 9 wet + 6 aux", 9, True),
    ):
        m = case_money(wb, with_aux=aux)
        fit = floor_fit(wb, with_aux=aux)
        bsq = f"{fit['budget_clean_sqft'][0]:,.0f}-{fit['budget_clean_sqft'][1]:,.0f}"
        f10 = f"{fit['fab10_used_sqft']:,.0f} ({'fits' if fit['fits_fab10_40k'] else 'NO'})"
        d_str = f"${m['design'][0]:,.0f}-{m['design'][1]:,.0f}"
        print(f"{label:<34}{m['tools']:>6}{m['staff'][0]:>7.0f}{('$' + r(m['open']) + 'M'):>11}"
              f"{('$' + r(m['open, AI']) + 'M'):>11}{('$' + r(m['year']) + 'M'):>10}{d_str:>13}{bsq:>16}{f10:>14}")
        if wb > 5 or aux:
            d_lo, d_hi = (m["open"][0] - base_open[0]) / 1e6, (m["open"][1] - base_open[1]) / 1e6
            row_b35 = fit["fab10_row_needs_m"]["bay-3+bay-5"]
            print(f"    Delta vs. 85-tool baseline: +{d_lo:.1f} to +{d_hi:.1f} $M to open | "
                  f"schematic strip {fit['schematic_clean_sqft']:,.0f} sq ft | "
                  f"Fab 10 Bay 3+5 packed width {row_b35:.1f} m / {POCATELLO_AISLE_M:.0f} m aisle")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

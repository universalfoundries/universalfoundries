#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
"""Compare real US 200 mm brownfield shells (Pocatello, ID vs. Eugene, OR) and excess-shell costs.

Models four concrete facility paths for our 85-tool, 360-run/yr open 180 nm foundry in the
United States (at today's 189 operating staff and under the 10x AI 19-staff scenario):
  1. New purpose-built right-sized building (~55,000 sq ft, baseline 'new_site' from used_tool_fab.py)
  2. Right-sized leased / carved-out shell (~70,000 sq ft in a multi-tenant park or partner campus)
  3. Pocatello, ID (2300 W. Buckskin Rd, 554,000+ sq ft on 31 acres, idle <1 yr since spring 2026)
  4. Eugene, OR (1830 Willow Creek Cir, ~1.19M sq ft former SK hynix shell on 197 acres, idle ~18 yrs)

Separates cited public site/OSM/tariff facts from illustrative acquisition, cold-restart, and
mothballing cost assumptions per SCOPE.md.
"""

from __future__ import annotations

import argparse
import json
from dataclasses import asdict, dataclass
from pathlib import Path
from typing import Any

from public_fab_budget import ENDS, US, base_plan, capital, opening_cost, running_cost
from used_tool_fab import DEFAULT_PATH as USED_TOOL_PATH, REGION as SEA_REGION, plan_85

DEFAULT_PATH = Path(__file__).with_name("brownfield_sites_assumptions.json")
POSTURES = ("mothballed", "conditioned_idle", "subleased_or_trimmed")
Range = tuple[float, float]


@dataclass(frozen=True)
class TariffResult:
    tariff_id: str
    label: str
    annual_gwh: Range
    peak_kw: Range
    annual_usd: Range
    effective_cents_per_kwh: Range
    delta_vs_us_ref_usd: Range


@dataclass(frozen=True)
class OptionEvaluation:
    option_id: str
    label: str
    posture: str
    speedup: float
    operating_staff: float
    total_sqft: int
    active_sqft: int
    excess_sqft: int
    size_multiple: float
    acquisition_usd: Range
    restart_pre_contingency_usd: Range
    restart_with_contingency_usd: Range
    schedule_delay_years: Range
    base_opening_usd: Range
    opening_usd: Range
    base_annual_usd: Range
    excess_shell_annual_usd: Range
    excess_shell_share_of_base_pct: Range
    electricity_delta_usd: Range
    net_annual_usd: Range
    npv_10yr_usd: Range
    npv_savings_vs_new_usd: Range
    breakeven_acquisition_vs_new_usd: Range


def load_assumptions(path: Path = DEFAULT_PATH) -> dict[str, Any]:
    return json.loads(path.read_text(encoding="utf-8"))


def pv_annuity_factor(years: int, rate: float) -> float:
    if rate == 0:
        return float(years)
    return sum(1.0 / ((1.0 + rate) ** t) for t in range(1, years + 1))


def campus_osm_summary(cfg: dict[str, Any], campus_key: str) -> dict[str, Any]:
    campus = cfg["campuses"][campus_key]
    bldgs = campus["osm_buildings"]
    footprint_sqft = sum(b["footprint_sqft"] for b in bldgs)
    footprint_m2 = sum(b["footprint_m2"] for b in bldgs)
    gross_sqft = campus["gross_building_sqft"]
    return {
        "campus_key": campus_key,
        "name": campus["name"],
        "address": campus["address"],
        "acres": campus["acres"],
        "gross_building_sqft": gross_sqft,
        "total_cleanroom_sqft": campus["total_cleanroom_sqft"],
        "years_idle_at_late_2026": campus["years_idle_at_late_2026"],
        "building_way_count": len(bldgs),
        "ground_footprint_sqft": footprint_sqft,
        "ground_footprint_m2": round(footprint_m2, 1),
        "implied_effective_floors": round(gross_sqft / footprint_sqft, 2),
        "primary_fab_way": bldgs[0]["osm_way"],
        "primary_fab_footprint_sqft": bldgs[0]["footprint_sqft"],
        "substation_way": campus["osm_power"][0]["osm_way"],
        "substation_footprint_sqft": campus["osm_power"][0]["footprint_sqft"],
        "substation_voltage_kv": campus["substation_voltage_kv"],
    }


def _tariff_bill(cfg: dict[str, Any], tariff_id: str) -> tuple[Range, Range, Range]:
    pwr = cfg["active_fab_power"]
    hours = pwr["hours_per_year"]
    lf = pwr["load_factor"]
    gwh = (pwr["average_mw"][0] * hours / 1000.0, pwr["average_mw"][1] * hours / 1000.0)
    peak_kw = (pwr["average_mw"][0] * 1000.0 / lf, pwr["average_mw"][1] * 1000.0 / lf)
    t = cfg["electric_tariffs"][tariff_id]
    kind = t["kind"]
    if kind == "flat":
        usd = tuple(gwh[i] * 1e6 * t["energy_usd_per_kwh"][i] for i in (0, 1))
    elif kind == "idaho_power_19":
        summer_share = t["summer_months"] / 12.0
        avg_demand_kw_mo = (
            t["basic_usd_per_kw_month"]
            + summer_share * t["demand_summer_usd_per_kw_month"]
            + (1.0 - summer_share) * t["demand_nonsummer_usd_per_kw_month"]
        )
        usd = tuple(
            t["service_usd_per_month"] * 12.0
            + peak_kw[i] * avg_demand_kw_mo * 12.0
            + gwh[i] * 1e6 * (t["blended_tou_energy_usd_per_kwh"][i] + t["pca_usd_per_kwh"])
            for i in (0, 1)
        )
    elif kind == "eweb_g3":
        usd = tuple(
            t["basic_usd_per_month"][i] * 12.0
            + max(0.0, peak_kw[i] - t["demand_free_kw"]) * t["demand_usd_per_kw_month"][i] * 12.0
            + gwh[i] * 1e6 * t["energy_usd_per_kwh"][i]
            for i in (0, 1)
        )
    else:
        raise ValueError(f"Unknown tariff kind: {kind}")
    return gwh, peak_kw, (usd[0], usd[1])


def evaluate_tariff(cfg: dict[str, Any], tariff_id: str) -> TariffResult:
    gwh, peak_kw, usd = _tariff_bill(cfg, tariff_id)
    _, _, ref_usd = _tariff_bill(cfg, "us_industrial_reference")
    cents = (usd[0] / (gwh[0] * 1e6) * 100.0, usd[1] / (gwh[1] * 1e6) * 100.0)
    delta = (usd[0] - ref_usd[0], usd[1] - ref_usd[1])
    return TariffResult(
        tariff_id=tariff_id,
        label=cfg["electric_tariffs"][tariff_id]["label"],
        annual_gwh=gwh,
        peak_kw=peak_kw,
        annual_usd=usd,
        effective_cents_per_kwh=cents,
        delta_vs_us_ref_usd=delta,
    )


def excess_shell_annual_cost(cfg: dict[str, Any], opt: dict[str, Any], posture: str = "mothballed") -> Range:
    if posture not in POSTURES:
        raise ValueError(f"Unknown posture {posture!r}; expected one of {POSTURES}")
    lease = tuple(opt["annual_lease_usd"])
    if lease != (0, 0) or (opt["idle_cleanroom_sqft"] == 0 and opt["excess_nonclean_sqft"] == 0):
        return (float(lease[0]), float(lease[1]))

    rates = cfg["carrying_rates_usd_per_sqft_year"]
    idle_clean = opt["idle_cleanroom_sqft"]
    excess_nonclean = opt["excess_nonclean_sqft"]
    if posture == "conditioned_idle":
        clean_r = rates["idle_cleanroom_conditioned"]["range"]
        nonclean_r = rates["nonclean_conditioned"]["range"]
        return tuple(idle_clean * clean_r[i] + excess_nonclean * nonclean_r[i] for i in (0, 1))

    clean_r = rates["idle_cleanroom_mothballed"]["range"]
    nonclean_r = rates[opt["nonclean_mothball_rate_key"]]["range"]
    base = tuple(idle_clean * clean_r[i] + excess_nonclean * nonclean_r[i] for i in (0, 1))
    if posture == "subleased_or_trimmed":
        sub_sqft = opt["sublease_candidate_sqft"]
        rec = opt["sublease_net_recovery_usd_per_sqft_year"]
        return tuple(max(0.0, base[i] - sub_sqft * rec[i]) for i in (0, 1))
    return base


def evaluate_option(
    cfg: dict[str, Any],
    used_cfg: dict[str, Any],
    budget_cfg: dict[str, Any],
    option_id: str,
    speedup: float = 1.0,
    posture: str = "mothballed",
    acquisition_override_usd: Range | None = None,
) -> OptionEvaluation:
    opt = next(o for o in cfg["options"] if o["id"] == option_id)
    b = plan_85(used_cfg, budget_cfg, case=opt["base_case"], speedup=speedup)
    b_new = plan_85(used_cfg, budget_cfg, case="new_site", speedup=speedup)
    cont = tuple(used_cfg["contingency"])

    base_open = tuple(opening_cost(b, US, e) for e in ENDS)
    base_yr = tuple(running_cost(b, US, e) for e in ENDS)
    build_years = tuple(b["build_phase"]["years"][e] for e in ENDS)
    build_cfg = {**b, "running": b["build_phase"]["running"]}
    build_annual_burn = tuple(
        running_cost(build_cfg, US, e) * b["build_phase"]["share_of_running_cost"][e] for e in ENDS
    )

    acq = tuple(float(x) for x in (acquisition_override_usd if acquisition_override_usd is not None else opt["acquisition_usd"]))
    restart_raw = tuple(
        float(sum(v[i] for v in opt["restart_breakdown_pre_contingency_usd"].values())) for i in (0, 1)
    )
    restart_cont = tuple(restart_raw[i] * (1.0 + cont[i]) for i in (0, 1))

    delay_div = cfg["horizon"]["ai_physical_delay_divisor"] if speedup > 1.0 else 1.0
    delay = tuple(opt["schedule_delay_years"][i] / delay_div for i in (0, 1))

    shell_yr = excess_shell_annual_cost(cfg, opt, posture=posture)
    tariff = evaluate_tariff(cfg, opt["tariff"])
    elec_delta = tariff.delta_vs_us_ref_usd

    open_usd = tuple(
        base_open[i]
        + acq[i]
        + restart_cont[i]
        + build_annual_burn[i] * delay[i]
        + shell_yr[i] * (build_years[i] + delay[i])
        for i in (0, 1)
    )
    net_yr = tuple(base_yr[i] + shell_yr[i] + elec_delta[i] for i in (0, 1))
    pv_factor = pv_annuity_factor(cfg["horizon"]["operating_years"], cfg["horizon"]["real_discount_rate"])
    npv_10yr = tuple(open_usd[i] + pv_factor * net_yr[i] for i in (0, 1))

    new_open = tuple(opening_cost(b_new, US, e) for e in ENDS)
    new_yr = tuple(running_cost(b_new, US, e) for e in ENDS)
    new_npv = tuple(new_open[i] + pv_factor * new_yr[i] for i in (0, 1))
    savings_vs_new = tuple(new_npv[i] - npv_10yr[i] for i in (0, 1))
    # Acquisition price is 1:1 in Year-0 dollars, so break-even purchase price vs. greenfield is acq + savings_vs_new
    breakeven_acq = tuple(acq[i] + savings_vs_new[i] for i in (0, 1))

    active_sqft = opt["active_cleanroom_sqft"] + opt["active_support_sqft"]
    excess_sqft = opt["idle_cleanroom_sqft"] + opt["excess_nonclean_sqft"]
    pct_of_base = tuple(shell_yr[i] / base_yr[i] * 100.0 for i in (0, 1))

    return OptionEvaluation(
        option_id=option_id,
        label=opt["label"],
        posture=posture,
        speedup=speedup,
        operating_staff=b["running"]["staff"],
        total_sqft=opt["total_sqft"],
        active_sqft=active_sqft,
        excess_sqft=excess_sqft,
        size_multiple=opt["total_sqft"] / active_sqft,
        acquisition_usd=acq,
        restart_pre_contingency_usd=restart_raw,
        restart_with_contingency_usd=restart_cont,
        schedule_delay_years=delay,
        base_opening_usd=base_open,
        opening_usd=open_usd,
        base_annual_usd=base_yr,
        excess_shell_annual_usd=shell_yr,
        excess_shell_share_of_base_pct=pct_of_base,
        electricity_delta_usd=elec_delta,
        net_annual_usd=net_yr,
        npv_10yr_usd=npv_10yr,
        npv_savings_vs_new_usd=savings_vs_new,
        breakeven_acquisition_vs_new_usd=breakeven_acq,
    )


def breakeven_rent(cfg: dict[str, Any], used_cfg: dict[str, Any], budget_cfg: dict[str, Any], against: str, speedup: float = 1.0) -> Range:
    """Rent per sq ft a year at which the leased bay costs the same over ten years as another option."""
    lease = next(o for o in cfg["options"] if o["id"] == "leased_carveout")
    leased, other = (evaluate_option(cfg, used_cfg, budget_cfg, x, speedup=speedup) for x in ("leased_carveout", against))
    b = plan_85(used_cfg, budget_cfg, case=lease["base_case"], speedup=speedup)
    out = []
    for i, end in enumerate(ENDS):
        years = b["build_phase"]["years"][end] + pv_annuity_factor(cfg["horizon"]["operating_years"], cfg["horizon"]["real_discount_rate"])
        rent = lease["annual_lease_usd"][i] + (other.npv_10yr_usd[i] - leased.npv_10yr_usd[i]) / years
        out.append(rent / lease["total_sqft"])
    return (out[0], out[1])


def evaluate_all(
    cfg: dict[str, Any] | None = None,
    used_cfg: dict[str, Any] | None = None,
    budget_cfg: dict[str, Any] | None = None,
) -> dict[str, Any]:
    cfg = load_assumptions() if cfg is None else cfg
    used_cfg = json.loads(USED_TOOL_PATH.read_text(encoding="utf-8")) if used_cfg is None else used_cfg
    budget_cfg = base_plan() if budget_cfg is None else budget_cfg
    ai_speedup = float(used_cfg["ai"]["speedup"])

    b_sea_ex = plan_85(used_cfg, budget_cfg, case="existing_cleanroom", speedup=1)
    b_sea_new = plan_85(used_cfg, budget_cfg, case="new_site", speedup=1)
    sea_ref = {
        "existing_cleanroom_open_usd": [opening_cost(b_sea_ex, SEA_REGION, e) for e in ENDS],
        "new_site_open_usd": [opening_cost(b_sea_new, SEA_REGION, e) for e in ENDS],
        "new_site_capital_usd": [capital(b_sea_new, e) for e in ENDS],
        "existing_cleanroom_capital_usd": [capital(b_sea_ex, e) for e in ENDS],
    }

    campuses = {k: campus_osm_summary(cfg, k) for k in cfg["campuses"]}
    tariffs = {k: asdict(evaluate_tariff(cfg, k)) for k in cfg["electric_tariffs"]}

    scenarios: dict[str, list[dict[str, Any]]] = {}
    for key, speedup in (("us_today_189_staff", 1.0), ("us_10x_ai_19_staff", ai_speedup)):
        rows = [
            asdict(evaluate_option(cfg, used_cfg, budget_cfg, o["id"], speedup=speedup, posture="mothballed"))
            for o in cfg["options"]
        ]
        # Add zero-price ($0 donated) sensitivity rows for Eugene under mothballed and conditioned_idle postures
        rows.append(
            asdict(
                evaluate_option(
                    cfg,
                    used_cfg,
                    budget_cfg,
                    "eugene_or",
                    speedup=speedup,
                    posture="mothballed",
                    acquisition_override_usd=(0.0, 0.0),
                )
            )
            | {"option_id": "eugene_or_free_mothballed", "label": "4b. Eugene donated FREE ($0), mothballed"}
        )
        rows.append(
            asdict(
                evaluate_option(
                    cfg,
                    used_cfg,
                    budget_cfg,
                    "eugene_or",
                    speedup=speedup,
                    posture="conditioned_idle",
                    acquisition_override_usd=(0.0, 0.0),
                )
            )
            | {"option_id": "eugene_or_free_conditioned", "label": "4c. Eugene donated FREE ($0), un-mothballed"}
        )
        scenarios[key] = rows

    postures_matrix: dict[str, dict[str, Any]] = {}
    for site_id in ("pocatello_id", "eugene_or"):
        opt = next(o for o in cfg["options"] if o["id"] == site_id)
        postures_matrix[site_id] = {
            p: list(excess_shell_annual_cost(cfg, opt, posture=p)) for p in POSTURES
        }

    return {
        "southeast_asia_reference": sea_ref,
        "pv_10yr_factor_at_5pct": round(
            pv_annuity_factor(cfg["horizon"]["operating_years"], cfg["horizon"]["real_discount_rate"]), 4
        ),
        "campuses_osm": campuses,
        "tariffs": tariffs,
        "excess_shell_postures_usd_per_year": postures_matrix,
        "scenarios": scenarios,
        "breakeven_rent_usd_per_sqft_year": {
            f"{x}, {name}": breakeven_rent(cfg, used_cfg, budget_cfg, x, speedup)
            for name, speedup in (("today's staffing", 1.0), ("10x AI", ai_speedup))
            for x in ("pocatello_id", "new_greenfield")
        },
    }


def _fmt_m(lo: float, hi: float, decimals: int = 0) -> str:
    return f"{lo / 1e6:,.{decimals}f}-{hi / 1e6:,.{decimals}f}"


def _fmt_signed_m(lo: float, hi: float) -> str:
    return f"{lo / 1e6:+,.0f} to {hi / 1e6:+,.0f}"


def print_report(report: dict[str, Any]) -> None:
    print("=== US 200 mm Brownfield Shells, Excess-Hall Mothballing & Cold-Restart Cost Model ===")
    print("Public sources only (OpenStreetMap polygons, ATREG/Evertiq/ISJ/OPB notices, Idaho Power & EWEB tariffs).\n")

    print("--- 1. Real US 200 mm Shells: Public Specs & OpenStreetMap Building Footprints ---")
    for c in report["campuses_osm"].values():
        print(
            f"  {c['name']} ({c['address']})\n"
            f"    Gross buildings: {c['gross_building_sqft']:,} sq ft on {c['acres']} acres | "
            f"Cleanroom: {c['total_cleanroom_sqft']:,} sq ft | Idle: {c['years_idle_at_late_2026']:.1f} yrs\n"
            f"    OSM ground footprint ({c['building_way_count']} ways): {c['ground_footprint_sqft']:,} sq ft "
            f"({c['ground_footprint_m2']:,.0f} m^2 -> ~{c['implied_effective_floors']:.1f} effective floors) | "
            f"Core way/{c['primary_fab_way']} ({c['primary_fab_footprint_sqft']:,} sq ft) | "
            f"Substation way/{c['substation_way']} ({c['substation_voltage_kv']} kV, {c['substation_footprint_sqft']:,} sq ft)"
        )

    print("\n--- 2. Active Foundry Electricity (2.2-3.5 MW avg, 19.3-30.7 GWh/yr, 85% load factor) ---")
    for t in report["tariffs"].values():
        lo_c, hi_c = t["effective_cents_per_kwh"]
        d_lo, d_hi = t["delta_vs_us_ref_usd"]
        print(
            f"  {t['label']:<68} "
            f"${_fmt_m(*t['annual_usd'], 2)}M/yr ({lo_c:.1f}-{hi_c:.1f} c/kWh; "
            f"vs. US ref: {d_lo / 1e6:+.2f} to {d_hi / 1e6:+.2f}M)"
        )

    print("\n--- 3. Annual Excess-Shell Carrying Cost by Operating Posture ($M/yr) ---")
    print(f"  {'Site':<26}{'Disciplined mothball':>22}{'Conditioned (un-mothballed)':>30}{'Mothball + partial sublease':>30}")
    for site_id, label in (("pocatello_id", "Pocatello (498.5k excess)"), ("eugene_or", "Eugene (1,134.5k excess)")):
        pm = report["excess_shell_postures_usd_per_year"][site_id]
        print(
            f"  {label:<26}"
            f"{'$' + _fmt_m(*pm['mothballed'], 2) + 'M':>22}"
            f"{'$' + _fmt_m(*pm['conditioned_idle'], 2) + 'M':>30}"
            f"{'$' + _fmt_m(*pm['subleased_or_trimmed'], 2) + 'M':>30}"
        )

    pv_f = report["pv_10yr_factor_at_5pct"]
    for key, title in (
        ("us_today_189_staff", "4A. United States, Today's Staffing (189 operating staff)"),
        ("us_10x_ai_19_staff", "4B. United States, With 10x AI (19 operating staff)"),
    ):
        print(f"\n--- {title} | 10-Year NPV at 5% real (annuity factor {pv_f:.2f}) ---")
        print(
            f"  {'Option':<52}{'To open':>11}{'Annual US':>12}{'Shell drag':>13}"
            f"{'10-yr NPV':>12}{'NPV vs New':>15}{'Max Buy $M':>15}"
        )
        for row in report["scenarios"][key]:
            sh = f"{_fmt_m(*row['excess_shell_annual_usd'], 2)}"
            print(
                f"  {row['label']:<52}"
                f"{_fmt_m(*row['opening_usd']):>11}"
                f"{_fmt_m(*row['net_annual_usd'], 1):>12}"
                f"{sh:>13}"
                f"{_fmt_m(*row['npv_10yr_usd']):>12}"
                f"{_fmt_signed_m(*row['npv_savings_vs_new_usd']):>15}"
                f"{_fmt_signed_m(*row['breakeven_acquisition_vs_new_usd']):>15}"
            )

    print("\n--- 5. Highest Rent at Which a Leased Bay Still Wins ($ per sq ft a year) ---")
    print("The $16-30 rent above is a guess at ordinary industrial rent. Real cleanroom may cost far more.")
    for name, (lo, hi) in report["breakeven_rent_usd_per_sqft_year"].items():
        print(f"  against {name:<36}{lo:,.0f}-{hi:,.0f}")


def main() -> int:
    parser = argparse.ArgumentParser(description="Compare US 200 mm brownfield shells and mothballing/cold-restart costs.")
    parser.add_argument("--assumptions", type=Path, default=DEFAULT_PATH)
    parser.add_argument("--json", action="store_true", dest="as_json", help="emit full evaluation as JSON")
    args = parser.parse_args()
    cfg = load_assumptions(args.assumptions)
    report = evaluate_all(cfg=cfg)
    if args.as_json:
        print(json.dumps(report, indent=2))
        return 0
    print_report(report)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

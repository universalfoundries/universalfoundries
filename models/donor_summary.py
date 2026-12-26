#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
"""Five-year donor operating plan in two versions: Version A (Pocatello, Idaho) vs. Version B (Overseas / Malaysia).

Computes pre-opening capital + build-phase budgets (including Strategy B deep spares and US IDM
donated/in-place 200 mm equipment tiers), year-by-year operating costs, earned chip net contribution,
and required net donor operating grants across Operating Years 1-5 under our 61-91 person AI/robotic
crew baseline, at both Full Ramp (33,924 paid full-tile design equivalents) and Half-Demand (19,902),
plus public-good cost-per-design metrics and Phase 0 -> Year 5 milestone funding gates.

Sources and executive summary: docs/donor-executive-summary.md.
"""

from __future__ import annotations

import argparse
import json
import math
from dataclasses import asdict, dataclass
from typing import Any

import used_tool_fab
from chip_offers import full as full_offer, quarter as quarter_offer
from north_america_sites import ai as ai_pair, site as eval_site
from pocatello_breakeven import cost_anatomy_comparison, equipment_donation_tiers
from product_ladder import (
    CUSTOMER_TILES,
    MIN_EXPERIMENT_SLOTS,
    SHOTS_PER_WAFER,
    TIERS,
    CostConfig,
    infill_economics,
    new_plates_33v,
    offer,
    production_cassette_economics,
)
from public_fab_budget import main_plan
from spare_parts import chassis_summary, load_assumptions as load_spares, subassembly_summary

RAMP_RUNS_FULL = (12, 52, 150, 250, 360)
RAMP_FILLS = (0.40, 0.55, 0.70, 0.70, 0.70)
MAX_RUNS_PER_YEAR = 360
PHASE0_DEMAND_TEST_USD = 2_000_000.0


@dataclass(frozen=True)
class YearRow:
    year: int
    shuttles: int
    paid_fill: float
    paid_full_tile_equiv: int
    reserved_open_tiles: int
    total_unsold_open_tiles: int
    gross_opex_usd: tuple[float, float]
    earned_net_contribution_usd: float
    donor_operating_grant_usd: tuple[float, float]
    year_operating_surplus_low_usd: float


@dataclass(frozen=True)
class FiveYearPlan:
    key: str
    version_label: str
    site_label: str
    facility_and_tools_basis: str
    revenue_track_label: str
    demand_multiplier: float
    pre_open_usd: tuple[float, float]
    annual_opex_usd: tuple[float, float]
    years: list[YearRow]
    five_year_gross_opex_usd: tuple[float, float]
    five_year_earned_net_usd: float
    five_year_operating_grant_usd: tuple[float, float]
    whole_5yr_donor_ask_usd: tuple[float, float]
    total_shuttles_5yr: int
    total_paid_designs_full_equiv_5yr: int
    total_open_tiles_5yr: int
    op_grant_per_design_usd: tuple[float, float]
    whole_ask_per_design_usd: tuple[float, float]


def strategy_b_spares_capex_with_contingency() -> tuple[float, float]:
    """Return Strategy B (18 donor carcasses + 62 pre-tested spare modules) opening capex incl. 25-40% contingency."""
    ut_cfg = json.loads(used_tool_fab.DEFAULT_PATH.read_text(encoding="utf-8"))
    sz = used_tool_fab.sized_85(ut_cfg)
    cont = sz["contingency"]
    sp_cfg = load_spares()
    live_85 = {k: int(v) for k, v in ut_cfg["plan_85"]["tools"].items() if v}
    ch = chassis_summary(sp_cfg, live_85)
    sub = subassembly_summary(sp_cfg)
    return (
        round((ch["donors_landed_usd"][0] + sub["total_usd"][0]) * (1 + cont[0]), 0),
        round((ch["donors_landed_usd"][1] + sub["total_usd"][1]) * (1 + cont[1]), 0),
    )


def standard_10w_year_net_contribution(runs: int, fill: float, full_tile_price_usd: float) -> float:
    """Direct shuttle net contribution (revenue minus SLX plates, 10 wafers, saw, probe, intake, and 6 free
    open-experiment tiles/run metrology) for the 10-wafer standard baseline (Startup mix: 90% Full/Half-equiv,
    10% $500 Quarter; $0 background production cassettes). Matches pocatello_breakeven.py to the dollar at 360 runs."""
    c10 = CostConfig()
    _, slx_usd = new_plates_33v()
    front_10w = (
        slx_usd
        + c10.intake_mdp_fixed_per_shuttle_usd
        + 10 * (c10.wafer_marginal_cost_usd + c10.saw_dicing_per_wafer_usd)
        + c10.probe_setup_per_shuttle_usd
    )
    o10 = main_plan()["offers"]
    f10 = full_offer(o10)
    q10 = quarter_offer(o10)
    f10_direct = f10.price_usd - f10.margin_usd
    q10_direct = q10.price_usd - q10.margin_usd
    ref_paid = CUSTOMER_TILES * 0.70  # 42 paid slots on the reference 70%-fill shuttle
    var_f10 = f10_direct - front_10w / ref_paid
    var_q10_slot = 4 * q10_direct - front_10w / ref_paid

    paid_slots = runs * round(CUSTOMER_TILES * fill)
    rev_per_slot = 0.90 * full_tile_price_usd + 0.10 * 2_000.0
    var_per_slot = 0.90 * var_f10 + 0.10 * var_q10_slot
    exp_metrology = runs * MIN_EXPERIMENT_SLOTS * 250.0
    return round(paid_slots * (rev_per_slot - var_per_slot) - runs * front_10w - exp_metrology, 0)


def graduation_ladder_5yr_net_contributions(full_tile_price_usd: float = 2_500.0, demand_mult: float = 1.0) -> list[float]:
    """Compute Year 1-5 direct net contribution under the 5w/20-COB 4-rung graduation ladder option
    (Startup mix: 65% Full, 25% Half, 10% Quarter; infill selling [10%, 35%, 65%, 80%, 90%] of non-experiment
    spare slots; background 25w production cassettes ramping [0, 8, 36, 72, 108] scaled by demand_mult).
    Year 5 at demand_mult=1.0 matches pocatello_breakeven.py full_360_startup_2500_108bg ($31.74M) / $3,000 ($38.55M)."""
    cfg = CostConfig()
    _, slx_mask_usd = new_plates_33v()
    shuttle_front_5w = (
        slx_mask_usd
        + cfg.intake_mdp_fixed_per_shuttle_usd
        + 5 * (cfg.wafer_marginal_cost_usd + cfg.saw_dicing_per_wafer_usd)
        + cfg.probe_setup_per_shuttle_usd
    )
    startup_mix = {"full": 0.65, "half": 0.25, "quarter": 0.10}
    infill_by_tier = {r.tier: r for r in infill_economics(5)}
    infill_weights = {"full": 0.40, "half": 0.35, "quarter": 0.25}

    prod_rows = production_cassette_economics(25)
    shared_full = next(r for r in prod_rows if r.rung.startswith("Rung 3") and r.tier == "full")
    shared_half = next(r for r in prod_rows if r.rung.startswith("Rung 3") and r.tier == "half")
    ded_first = next(r for r in prod_rows if r.rung == "Rung 4: Dedicated 25w first run" and r.tier == "full")
    ded_reord = next(r for r in prod_rows if r.rung == "Rung 4: Dedicated 25w re-order" and r.tier == "full")
    bare_reord = next(r for r in prod_rows if r.tier == "quarter_bare")

    infill_shares = (0.10, 0.35, 0.65, 0.80, 0.90)
    bg_specs = (
        (0, 0, 0, 0),
        (6, 2, 0, 0),
        (16, 8, 12, 0),
        (24, 12, 18, 18),
        (32, 16, 24, 36),
    )
    price_delta_per_paid_slot = 0.90 * (full_tile_price_usd - 2_500.0)

    out: list[float] = []
    for idx, (base_runs, fill, inf_sh, bg_quad) in enumerate(
        zip(RAMP_RUNS_FULL, RAMP_FILLS, infill_shares, bg_specs, strict=True)
    ):
        runs = min(MAX_RUNS_PER_YEAR, round(base_runs * demand_mult)) if idx < 4 else (360 if demand_mult >= 1.0 else round(500 * demand_mult))
        runs = min(MAX_RUNS_PER_YEAR, runs)
        use_early = idx == 0

        rev_slot = 0.0
        var_slot = 0.0
        for key, share in startup_mix.items():
            t = TIERS[key]
            mult = t["copies_per_slot"]
            y = t["early_yield"] if use_early else t["mature_yield"]
            kgd_needed = math.ceil(20 / cfg.cob_assembly_yield)
            probed = min(5 * SHOTS_PER_WAFER, math.ceil(kgd_needed / y))
            per_design_var = (
                cfg.intake_mdp_per_paid_tile_usd / mult
                + probed * cfg.probe_cost_per_die_tested_usd
                + cfg.cob_setup_and_ship_per_slot_usd
                + kgd_needed * (cfg.cob_module_per_unit_usd + cfg.cob_module_test_per_unit_usd)
            )
            rev_slot += share * (mult * t["proto_price_usd"])
            var_slot += share * (mult * per_design_var)
        rev_slot += price_delta_per_paid_slot

        paid_per_run = round(CUSTOMER_TILES * fill)
        spare_per_run = max(0, CUSTOMER_TILES - paid_per_run)
        exp_per_run = min(MIN_EXPERIMENT_SLOTS, spare_per_run)
        avail_inf = max(0, spare_per_run - exp_per_run)
        inf_slots_yr = runs * avail_inf * inf_sh

        infill_net_per_slot = sum(
            w * (
                infill_by_tier[k].net_contribution_per_full_slot_early_usd
                if use_early
                else infill_by_tier[k].net_contribution_per_full_slot_mature_usd
            )
            for k, w in infill_weights.items()
        )
        proto_net = runs * paid_per_run * (rev_slot - var_slot) - runs * shuttle_front_5w - runs * exp_per_run * 250.0
        inf_net = inf_slots_yr * infill_net_per_slot

        def cass_net(row: Any) -> float:
            return row.fab_contribution_per_cassette_early_usd if use_early else row.fab_contribution_per_cassette_mature_usd

        n_sh, n_df, n_dr, n_br = (round(x * demand_mult) for x in bg_quad)
        prod_net = (
            n_sh * 0.5 * (cass_net(shared_full) + cass_net(shared_half))
            + n_df * cass_net(ded_first)
            + n_dr * cass_net(ded_reord)
            + n_br * cass_net(bare_reord)
        )
        out.append(round(proto_net + inf_net + prod_net, 0))
    return out


def build_five_year_plan(
    key: str,
    version_label: str,
    site_label: str,
    facility_and_tools_basis: str,
    revenue_track_label: str,
    pre_open_usd: tuple[float, float],
    annual_opex_usd: tuple[float, float],
    track: str,
    full_tile_price_usd: float,
    demand_multiplier: float = 1.0,
) -> FiveYearPlan:
    raw_500 = (12, 52, 150, 250, 500)
    runs_schedule = [min(MAX_RUNS_PER_YEAR, round(n * demand_multiplier)) for n in raw_500]

    if track == "std10w":
        earned_by_year = [
            standard_10w_year_net_contribution(r, f, full_tile_price_usd)
            for r, f in zip(runs_schedule, RAMP_FILLS, strict=True)
        ]
    elif track == "ladder5w":
        earned_by_year = graduation_ladder_5yr_net_contributions(full_tile_price_usd, demand_multiplier)
    else:
        raise ValueError(track)

    years: list[YearRow] = []
    for yr_idx, (r, f, net) in enumerate(zip(runs_schedule, RAMP_FILLS, earned_by_year, strict=True), start=1):
        paid = r * round(CUSTOMER_TILES * f)
        unsold = r * (CUSTOMER_TILES - round(CUSTOMER_TILES * f))
        res_open = r * min(MIN_EXPERIMENT_SLOTS, CUSTOMER_TILES - round(CUSTOMER_TILES * f))
        grant_lo = round(max(0.0, annual_opex_usd[0] - net), 0)
        grant_hi = round(max(0.0, annual_opex_usd[1] - net), 0)
        surplus_lo = round(max(0.0, net - annual_opex_usd[0]), 0)
        years.append(
            YearRow(
                year=yr_idx,
                shuttles=r,
                paid_fill=f,
                paid_full_tile_equiv=paid,
                reserved_open_tiles=res_open,
                total_unsold_open_tiles=unsold,
                gross_opex_usd=annual_opex_usd,
                earned_net_contribution_usd=net,
                donor_operating_grant_usd=(grant_lo, grant_hi),
                year_operating_surplus_low_usd=surplus_lo,
            )
        )

    gross_5yr = (round(5 * annual_opex_usd[0], 0), round(5 * annual_opex_usd[1], 0))
    earned_5yr = round(sum(y.earned_net_contribution_usd for y in years), 0)
    op_grant_5yr = (
        round(sum(y.donor_operating_grant_usd[0] for y in years), 0),
        round(sum(y.donor_operating_grant_usd[1] for y in years), 0),
    )
    whole_ask = (round(pre_open_usd[0] + op_grant_5yr[0], 0), round(pre_open_usd[1] + op_grant_5yr[1], 0))
    tot_shuttles = sum(y.shuttles for y in years)
    tot_designs = sum(y.paid_full_tile_equiv for y in years)
    tot_open = sum(y.total_unsold_open_tiles for y in years) if track == "std10w" else sum(y.reserved_open_tiles for y in years)

    return FiveYearPlan(
        key=key,
        version_label=version_label,
        site_label=site_label,
        facility_and_tools_basis=facility_and_tools_basis,
        revenue_track_label=revenue_track_label,
        demand_multiplier=demand_multiplier,
        pre_open_usd=pre_open_usd,
        annual_opex_usd=annual_opex_usd,
        years=years,
        five_year_gross_opex_usd=gross_5yr,
        five_year_earned_net_usd=earned_5yr,
        five_year_operating_grant_usd=op_grant_5yr,
        whole_5yr_donor_ask_usd=whole_ask,
        total_shuttles_5yr=tot_shuttles,
        total_paid_designs_full_equiv_5yr=tot_designs,
        total_open_tiles_5yr=tot_open,
        op_grant_per_design_usd=(round(op_grant_5yr[0] / tot_designs, 0), round(op_grant_5yr[1] / tot_designs, 0)),
        whole_ask_per_design_usd=(round(whole_ask[0] / tot_designs, 0), round(whole_ask[1] / tot_designs, 0)),
    )


def build_report() -> dict[str, Any]:
    anat = cost_anatomy_comparison()
    eq = {t.key: t for t in equipment_donation_tiers()}
    sp_cap = strategy_b_spares_capex_with_contingency()

    poc_opex = anat["pocatello_bottom_up"].total_annual_opex_usd  # ($27.45M, $53.11M)
    poc_def_opex = anat["pocatello_default"].total_annual_opex_usd  # ($36.75M, $61.14M)
    mal_opex = anat["malaysia_new"].total_annual_opex_usd         # ($21.38M, $43.19M)

    idaho_e3_open = eq["E3_inplace_plus_donated"].pocatello_opening_usd  # ($180.09M, $602.35M)
    idaho_e2_open = eq["E2_donated_80pct"].pocatello_opening_usd         # ($194.15M, $640.04M)
    idaho_e0_open = eq["E0_market"].pocatello_opening_usd                # ($209.09M, $688.10M)

    mal_new_raw = eval_site("Malaysia", "New building", ai_pair())["open"]
    mal_ext_raw = eval_site("Malaysia", "Existing cleanroom", ai_pair())["open"]
    mal_new_open = (round(mal_new_raw[0] + sp_cap[0], 0), round(mal_new_raw[1] + sp_cap[1], 0))  # ($252.6M, $788.3M)
    mal_ext_open = (round(mal_ext_raw[0] + sp_cap[0], 0), round(mal_ext_raw[1] + sp_cap[1], 0))  # ($180.1M, $583.8M)

    plans = [
        # Primary Version A: Idaho (Fab 10 + E3 in-place/donated tools, 10w standard @ $3,000 Full; $500 Quarter & $100 Student unchanged)
        build_five_year_plan(
            key="idaho_primary_e3_3000",
            version_label="Version A — Idaho (Primary US Donor Case)",
            site_label="Pocatello, ID (Fab 10 brownfield, 61–91 AI crew)",
            facility_and_tools_basis="Existing Fab 10 cleanroom + E3 donated/in-place US IDM tools & deep spares",
            revenue_track_label="10-wafer standard shuttles ($3,000 Full / $500 Quarter / $100 Student)",
            pre_open_usd=idaho_e3_open,
            annual_opex_usd=poc_opex,
            track="std10w",
            full_tile_price_usd=3_000.0,
            demand_multiplier=1.0,
        ),
        # Variant A2: Idaho with E2 (empty cleanroom, 80% donated shipped-in tools) & $2,500 Full baseline
        build_five_year_plan(
            key="idaho_shipped_e2_2500",
            version_label="Version A (Conservative) — Idaho E2 Shipped-In Tools, $2,500 Full",
            site_label="Pocatello, ID (Fab 10 empty shell, 61–91 AI crew)",
            facility_and_tools_basis="Existing Fab 10 cleanroom + E2 80% donated shipped-in tools & deep spares",
            revenue_track_label="10-wafer standard shuttles ($2,500 Full / $500 Quarter / $100 Student)",
            pre_open_usd=idaho_e2_open,
            annual_opex_usd=poc_opex,
            track="std10w",
            full_tile_price_usd=2_500.0,
            demand_multiplier=1.0,
        ),
        # Variant A3: Idaho with 5w/20-COB graduation ladder option @ $2,500 Full
        build_five_year_plan(
            key="idaho_e3_ladder_2500",
            version_label="Version A (Graduation Option) — Idaho E3 + 4-Rung Product Ladder, $2,500 Full",
            site_label="Pocatello, ID (Fab 10 brownfield, 61–91 AI crew)",
            facility_and_tools_basis="Existing Fab 10 cleanroom + E3 donated/in-place tools & deep spares",
            revenue_track_label="5w/20-COB shuttles ($2,500 Full) + infill + up to 108 bg 25w re-orders",
            pre_open_usd=idaho_e3_open,
            annual_opex_usd=poc_opex,
            track="ladder5w",
            full_tile_price_usd=2_500.0,
            demand_multiplier=1.0,
        ),
        # Variant A4: Idaho Half-Demand sensitivity (50% demand, E3, $3,000 Full)
        build_five_year_plan(
            key="idaho_half_demand_e3_3000",
            version_label="Version A (Half-Demand Downside) — Idaho E3, 50% Demand",
            site_label="Pocatello, ID (Fab 10 brownfield, 61–91 AI crew)",
            facility_and_tools_basis="Existing Fab 10 cleanroom + E3 donated/in-place tools & deep spares",
            revenue_track_label="10-wafer standard shuttles ($3,000 Full), 50% demand ramp",
            pre_open_usd=idaho_e3_open,
            annual_opex_usd=poc_opex,
            track="std10w",
            full_tile_price_usd=3_000.0,
            demand_multiplier=0.5,
        ),
        # Primary Version B: Overseas Malaysia (New right-sized cleanroom + market refurbished tools + deep spares, 10w @ $2,500 Full)
        build_five_year_plan(
            key="overseas_primary_new_2500",
            version_label="Version B — Overseas / Malaysia (Primary New-Build Case)",
            site_label="Kulim Hi-Tech Park, Malaysia (new ~47.5k sq ft cleanroom, 61–91 AI crew)",
            facility_and_tools_basis="New right-sized cleanroom + market-priced refurbished 200 mm tools & deep spares",
            revenue_track_label="10-wafer standard shuttles ($2,500 Full / $500 Quarter / $100 Student)",
            pre_open_usd=mal_new_open,
            annual_opex_usd=mal_opex,
            track="std10w",
            full_tile_price_usd=2_500.0,
            demand_multiplier=1.0,
        ),
        # Variant B2: Overseas Malaysia if an existing 200 mm cleanroom carve-out (e.g. Kulim 2) is secured
        build_five_year_plan(
            key="overseas_existing_shell_2500",
            version_label="Version B (Existing-Shell Upside) — Malaysia Carve-Out Cleanroom",
            site_label="Kulim, Malaysia (existing 200 mm cleanroom carve-out if secured, 61–91 AI crew)",
            facility_and_tools_basis="Existing cleanroom refit + market-priced refurbished 200 mm tools & deep spares",
            revenue_track_label="10-wafer standard shuttles ($2,500 Full / $500 Quarter / $100 Student)",
            pre_open_usd=mal_ext_open,
            annual_opex_usd=mal_opex,
            track="std10w",
            full_tile_price_usd=2_500.0,
            demand_multiplier=1.0,
        ),
        # Variant B3: Overseas Malaysia with 5w/20-COB graduation ladder option @ $2,500 Full
        build_five_year_plan(
            key="overseas_new_ladder_2500",
            version_label="Version B (Graduation Option) — Malaysia New Cleanroom + 4-Rung Ladder",
            site_label="Kulim Hi-Tech Park, Malaysia (new cleanroom, 61–91 AI crew)",
            facility_and_tools_basis="New right-sized cleanroom + market-priced refurbished 200 mm tools & deep spares",
            revenue_track_label="5w/20-COB shuttles ($2,500 Full) + infill + up to 108 bg 25w re-orders",
            pre_open_usd=mal_new_open,
            annual_opex_usd=mal_opex,
            track="ladder5w",
            full_tile_price_usd=2_500.0,
            demand_multiplier=1.0,
        ),
        # Variant B4: Overseas Malaysia Half-Demand sensitivity (50% demand, New building, $2,500 Full)
        build_five_year_plan(
            key="overseas_half_demand_new_2500",
            version_label="Version B (Half-Demand Downside) — Malaysia New Cleanroom, 50% Demand",
            site_label="Kulim Hi-Tech Park, Malaysia (new cleanroom, 61–91 AI crew)",
            facility_and_tools_basis="New right-sized cleanroom + market-priced refurbished 200 mm tools & deep spares",
            revenue_track_label="10-wafer standard shuttles ($2,500 Full), 50% demand ramp",
            pre_open_usd=mal_new_open,
            annual_opex_usd=mal_opex,
            track="std10w",
            full_tile_price_usd=2_500.0,
            demand_multiplier=0.5,
        ),
    ]

    by_k = {p.key: p for p in plans}
    id_prim = by_k["idaho_primary_e3_3000"]
    ov_prim = by_k["overseas_primary_new_2500"]

    return {
        "phase0_seed_gate_usd": PHASE0_DEMAND_TEST_USD,
        "strategy_b_spares_capex_usd": list(sp_cap),
        "opening_benchmarks_usd": {
            "idaho_e3_inplace_donated": list(idaho_e3_open),
            "idaho_e2_shipped_donated": list(idaho_e2_open),
            "idaho_e0_all_cash_market": list(idaho_e0_open),
            "malaysia_new_cleanroom": list(mal_new_open),
            "malaysia_existing_cleanroom_if_found": list(mal_ext_open),
        },
        "annual_opex_benchmarks_usd": {
            "idaho_bottom_up": list(poc_opex),
            "idaho_default_unadjusted": list(poc_def_opex),
            "malaysia_kulim": list(mal_opex),
            "structural_us_opex_gap": [round(poc_opex[0] - mal_opex[0], 0), round(poc_opex[1] - mal_opex[1], 0)],
        },
        "five_year_cash_comparison_primary_usd": {
            "idaho_e3_3000_whole_5yr_ask": list(id_prim.whole_5yr_donor_ask_usd),
            "overseas_new_2500_whole_5yr_ask": list(ov_prim.whole_5yr_donor_ask_usd),
            "idaho_5yr_cash_saving_vs_overseas_new": [
                round(ov_prim.whole_5yr_donor_ask_usd[0] - id_prim.whole_5yr_donor_ask_usd[0], 0),
                round(ov_prim.whole_5yr_donor_ask_usd[1] - id_prim.whole_5yr_donor_ask_usd[1], 0),
            ],
        },
        "plans": [asdict(p) for p in plans],
    }


def fmt_m_range(pair: list[float] | tuple[float, float], dec: int = 1) -> str:
    return f"${pair[0] / 1e6:,.{dec}f}–${pair[1] / 1e6:,.{dec}f}M"


def fmt_m(val: float, dec: int = 1) -> str:
    return f"${val / 1e6:,.{dec}f}M"


def print_report(rep: dict[str, Any]) -> None:
    by_k = {p["key"]: p for p in rep["plans"]}
    a = by_k["idaho_primary_e3_3000"]
    b = by_k["overseas_primary_new_2500"]

    print("=== Universal Foundries: 5-Year Donor Operating Plan — Version A (Idaho) vs. Version B (Overseas) ===")
    print(f"Phase 0 Demand & Site Validation Gate (Months 1–12): {fmt_m(rep['phase0_seed_gate_usd'], 1)} (4 merchant shuttles + Fab 10 inspection + Malaysia DOE import ruling)\n")

    print("--- 1. Year-by-Year Operating Plan (Primary 10-Wafer Standard Shuttle Baseline, Full Ramp) ---")
    hdr = f"{'Line item':<38}{'Pre-Open':>14}{'Year 1':>13}{'Year 2':>13}{'Year 3':>13}{'Year 4':>13}{'Year 5':>13}{'5-Yr Total':>16}"
    print(hdr)
    sh = [str(y["shuttles"]) for y in a["years"]]
    fl = [f"{y['paid_fill']:.0%}" for y in a["years"]]
    ds = [f"{y['paid_full_tile_equiv']:,}" for y in a["years"]]
    ot = [f"{y['total_unsold_open_tiles']:,}" for y in a["years"]]
    print(f"{'Shuttles / yr (10-wafer runs)':<38}{'Build':>14}" + "".join(f"{x:>13}" for x in sh) + f"{a['total_shuttles_5yr']:>16,}")
    print(f"{'Paid shuttle fill rate':<38}{'—':>14}" + "".join(f"{x:>13}" for x in fl) + f"{'70% steady':>16}")
    print(f"{'Paid full-tile design equivalents':<38}{'—':>14}" + "".join(f"{x:>13}" for x in ds) + f"{a['total_paid_designs_full_equiv_5yr']:>16,}")
    print(f"{'Free open-experiment full tiles':<38}{'—':>14}" + "".join(f"{x:>13}" for x in ot) + f"{a['total_open_tiles_5yr']:>16,}")

    print("\n[Version A — Idaho: Pocatello Fab 10 + E3 Donated/In-Place US Tools, $3,000 Full / $500 Quarter / $100 Student]")
    print(f"{'Gross fab + open-team opex':<38}{'—':>14}" + "".join(f"{fmt_m_range(y['gross_opex_usd']):>13}" for y in a["years"]) + f"{fmt_m_range(a['five_year_gross_opex_usd'], 0):>16}")
    print(f"{'Earned chip net contribution':<38}{'—':>14}" + "".join(f"{fmt_m(y['earned_net_contribution_usd']):>13}" for y in a["years"]) + f"{fmt_m(a['five_year_earned_net_usd'], 1):>16}")
    print(f"{'Net donor grant required':<38}{fmt_m_range(a['pre_open_usd'], 0):>14}" + "".join(f"{fmt_m_range(y['donor_operating_grant_usd']):>13}" for y in a["years"]) + f"{fmt_m_range(a['whole_5yr_donor_ask_usd'], 0):>16}")
    print(f"  (5-yr operating grant alone: {fmt_m_range(a['five_year_operating_grant_usd'], 1)}; Year-5 low-end operating surplus: +{fmt_m(a['years'][-1]['year_operating_surplus_low_usd'])}; op grant/design: ${a['op_grant_per_design_usd'][0]:,.0f}–${a['op_grant_per_design_usd'][1]:,.0f})")

    print("\n[Version B — Overseas: Kulim, Malaysia New Cleanroom + Market Tools, $2,500 Full / $500 Quarter / $100 Student]")
    print(f"{'Gross fab + open-team opex':<38}{'—':>14}" + "".join(f"{fmt_m_range(y['gross_opex_usd']):>13}" for y in b["years"]) + f"{fmt_m_range(b['five_year_gross_opex_usd'], 0):>16}")
    print(f"{'Earned chip net contribution':<38}{'—':>14}" + "".join(f"{fmt_m(y['earned_net_contribution_usd']):>13}" for y in b["years"]) + f"{fmt_m(b['five_year_earned_net_usd'], 1):>16}")
    print(f"{'Net donor grant required':<38}{fmt_m_range(b['pre_open_usd'], 0):>14}" + "".join(f"{fmt_m_range(y['donor_operating_grant_usd']):>13}" for y in b["years"]) + f"{fmt_m_range(b['whole_5yr_donor_ask_usd'], 0):>16}")
    print(f"  (5-yr operating grant alone: {fmt_m_range(b['five_year_operating_grant_usd'], 1)}; Year-5 low-end operating surplus: +{fmt_m(b['years'][-1]['year_operating_surplus_low_usd'])}; op grant/design: ${b['op_grant_per_design_usd'][0]:,.0f}–${b['op_grant_per_design_usd'][1]:,.0f})")

    print("\n--- 2. All Eight 5-Year Donor Scenarios Compared ($M) ---")
    print(f"{'Scenario':<60}{'Pre-Open':>13}{'5-Yr Op Grant':>16}{'Whole 5-Yr Ask':>17}{'Y5 Low Surp.':>14}{'All-In / Design':>18}")
    for p in rep["plans"]:
        y5s = f"+{fmt_m(p['years'][-1]['year_operating_surplus_low_usd'])}" if p["years"][-1]["year_operating_surplus_low_usd"] > 0 else "—"
        aid = f"${p['whole_ask_per_design_usd'][0]:,.0f}–${p['whole_ask_per_design_usd'][1]:,.0f}"
        print(
            f"{p['version_label'][:59]:<60}"
            f"{fmt_m_range(p['pre_open_usd'], 0):>13}"
            f"{fmt_m_range(p['five_year_operating_grant_usd'], 1):>16}"
            f"{fmt_m_range(p['whole_5yr_donor_ask_usd'], 0):>17}"
            f"{y5s:>14}"
            f"{aid:>18}"
        )


def main() -> int:
    parser = argparse.ArgumentParser(description="Five-year donor operating plan: Idaho vs. Overseas.")
    parser.add_argument("--json", action="store_true", dest="as_json", help="emit structured JSON")
    args = parser.parse_args()
    rep = build_report()
    if args.as_json:
        print(json.dumps(rep, indent=2))
        return 0
    print_report(rep)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

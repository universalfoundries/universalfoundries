#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
"""Model what it takes to make Pocatello, Idaho operating-break-even — and what would force us overseas.

Decomposes Pocatello's annual cost and opening budget against Kulim, Malaysia under the 61-91
person AI crew by role (docs/fab-staffing.md#with-ai), evaluates four discounted/donated 200 mm
equipment scenarios on opening capital (kept separate from annual operating costs), tests
operating P&L across both Half-Demand (180 runs/yr, 55% fill) and Full-Cadence (360 runs/yr,
70% fill) for Access-Heavy and Startup-Led customer mixes at both Low and High cost ends, and
computes the quantitative decision gates that would force Universal Foundries overseas.

Sources and discussion: docs/pocatello-breakeven.md.
"""

from __future__ import annotations

import argparse
import json
from dataclasses import asdict, dataclass
from typing import Any

import used_tool_fab
from brownfield_sites import evaluate_option as eval_brownfield
from brownfield_sites import evaluate_tariff, load_assumptions as load_brownfield, pv_annuity_factor
from north_america_sites import ai as ai_pair, site as eval_site
from product_ladder import CUSTOMER_TILES, evaluate_fab_profitability
from public_fab_budget import main_plan
from chip_offers import full as full_offer, quarter as quarter_offer, small as small_offer
from spare_parts import (
    annual_replenishment_summary,
    chassis_summary,
    load_assumptions as load_spares,
    storage_summary,
    subassembly_summary,
)

# Official 2025 Idaho Dept. of Labor / BLS OEWS wages for Pocatello, ID MSA
# (https://lmi.idaho.gov/wp-content/uploads/2025/08/Pocatello_ID_2025.pdf):
#   SOC 17-3023 Electrical & Electronic Engineering Technicians: mean $81,010, 75th pct $92,450
#   SOC 49-9041 Industrial Machinery Mechanics:                  mean $65,470, 75th pct $78,260
#   SOC 49-9021 HVAC / Chiller / Refrigeration Mechanics:        mean $54,470, 75th pct $60,710
#   SOC 17-2112 Industrial Engineers:                            mean $110,720, 75th pct $135,440
# Loaded multiplier (~1.32x base wage for benefits, FICA, workers' comp, and shift differential).
POCATELLO_ROLE_LOADED_PAY_USD: dict[str, tuple[float, float]] = {
    "tool_repair_techs": (102_000.0, 118_000.0),          # 30 (low AI) to 59 (high AI) techs
    "facilities_mask_test_techs": (88_000.0, 104_000.0),  # 16 techs
    "ehs_safety_techs": (96_000.0, 112_000.0),            # 9 techs
    "engineers_and_leads": (148_000.0, 176_000.0),        # 6-7 senior engineers / managers
}

# AI crew headcount by role from docs/fab-staffing.md#with-ai (61 low, 91 high)
AI_CREW_ROLES: dict[str, tuple[int, int]] = {
    "tool_repair_techs": (30, 59),
    "facilities_mask_test_techs": (16, 16),
    "ehs_safety_techs": (9, 9),
    "engineers_and_leads": (6, 7),
}

# Bottom-up US non-staff fixed cost premium above Malaysia/SE Asia ($15.27M low / $30.55M high)
# BEFORE electricity (electricity is accounted separately via Idaho Power Schedule 19 vs. TNB):
# Covers higher US industrial property/liability insurance, RCRA hazmat disposal, and US specialist day rates.
REALISTIC_US_NONSTAFF_EXTRA_ABOVE_SEA_USD = (2_200_000.0, 3_800_000.0)

# Idaho statutory tax & campus-trimming adjustments:
#   - Idaho Code § 63-602NN / 501(c)(3) property-tax exemption + subleasing 100k sq ft detached SE warehouses
#     (way/610295153 + way/610295149): cuts 498.5k sq ft excess-shell carry from $0.81-1.83M to $0.28-0.68M/yr.
#   - Idaho Code § 63-3622NN cleanroom 6% sales/use tax exemption on cleanroom spares & consumables (~$0.25-0.55M/yr).
TRIMMED_EXCESS_SHELL_ANNUAL_USD = (280_000.0, 680_000.0)
CLEANROOM_SALES_TAX_OPEX_SAVING_USD = (250_000.0, 550_000.0)


@dataclass(frozen=True)
class CostAnatomy:
    site_label: str
    staff_count: tuple[int, int]
    loaded_pay_per_person_usd: tuple[float, float]
    staff_payroll_usd: tuple[float, float]
    non_staff_fab_fixed_usd: tuple[float, float]
    electricity_delta_vs_us_ref_usd: tuple[float, float]
    excess_shell_carry_usd: tuple[float, float]
    tool_replacement_usd: tuple[float, float]
    open_data_team_usd: tuple[float, float]
    total_annual_opex_usd: tuple[float, float]


@dataclass(frozen=True)
class EquipmentTier:
    key: str
    label: str
    used_tool_buy_discount: float
    donor_carcass_discount: float
    in_place_installed_share: float
    new_research_oem_170e4_discount: float
    pocatello_opening_usd: tuple[float, float]
    opening_saving_vs_e0_usd: tuple[float, float]
    optional_annual_donor_harvest_saving_usd: tuple[float, float]
    amortized_10yr_capex_at_5pct_usd: tuple[float, float]


@dataclass(frozen=True)
class OperatingMatrixRow:
    key: str
    label: str
    runs_per_year: int
    fill_rate: float
    mix_name: str
    full_tile_price_usd: float
    bg_25w_cassettes: int
    net_contribution_usd: float
    vs_default_pocatello_usd: tuple[float, float]
    vs_bottom_up_pocatello_usd: tuple[float, float]
    vs_malaysia_new_usd: tuple[float, float]


def pocatello_role_weighted_pay() -> tuple[tuple[float, float], tuple[float, float]]:
    """Return ((avg_pay_low, avg_pay_high), (total_payroll_low, total_payroll_high)) for (61, 91) staff."""
    tot_lo = sum(AI_CREW_ROLES[r][0] * POCATELLO_ROLE_LOADED_PAY_USD[r][0] for r in AI_CREW_ROLES)
    tot_hi = sum(AI_CREW_ROLES[r][1] * POCATELLO_ROLE_LOADED_PAY_USD[r][1] for r in AI_CREW_ROLES)
    n_lo = sum(AI_CREW_ROLES[r][0] for r in AI_CREW_ROLES)
    n_hi = sum(AI_CREW_ROLES[r][1] for r in AI_CREW_ROLES)
    return (round(tot_lo / n_lo, 0), round(tot_hi / n_hi, 0)), (round(tot_lo, 0), round(tot_hi, 0))


def cost_anatomy_comparison() -> dict[str, CostAnatomy]:
    """Compare Malaysia (new building), Default Pocatello (5k-WSPM US benchmark), and Bottom-Up Idaho Pocatello."""
    bf_cfg = load_brownfield()
    ut_cfg = json.loads(used_tool_fab.DEFAULT_PATH.read_text(encoding="utf-8"))
    sz = used_tool_fab.sized_85(ut_cfg)
    sp_lo, sp_hi = ai_pair()
    base_b = used_tool_fab.base_plan()

    poc_lo = eval_brownfield(bf_cfg, ut_cfg, base_b, "pocatello_id", speedup=sp_lo)
    poc_hi = eval_brownfield(bf_cfg, ut_cfg, base_b, "pocatello_id", speedup=sp_hi)
    idaho_t = evaluate_tariff(bf_cfg, "idaho_power_schedule_19")
    mal_site = eval_site("Malaysia", "New building", (sp_lo, sp_hi))

    sea_nonstaff_lo, sea_nonstaff_hi = sz["running"]["non_staff_usd"]
    us_salary_default = float(sz["ai"]["us_salary_usd"])  # $135,000
    us_nonstaff_lo = sz["running"]["us_fixed_usd"] - sz["running"]["staff"] * us_salary_default
    us_nonstaff_hi = us_nonstaff_lo + (sea_nonstaff_hi - sea_nonstaff_lo)

    # Note: in b7ad019, open_team_usd ($2.0M-$4.0M) and tool_replacement_usd ($2.0M-$5.0M) are NOT divided by speedup
    open_team = (
        float(base_b["running"]["open_team_usd"]["low"]),
        float(base_b["running"]["open_team_usd"]["high"]),
    )
    repl = (
        float(base_b["running"]["tool_replacement_usd"]["low"]),
        float(base_b["running"]["tool_replacement_usd"]["high"]),
    )

    # 1. Malaysia (new building, 61-91 staff, TNB 11.5 c/kWh power)
    mal_pay = (25_000.0, 40_000.0)
    mal_payroll = (61 * mal_pay[0], 91 * mal_pay[1])
    mal_elec_delta = (
        mal_site["yearly"][0] - (mal_payroll[0] + sea_nonstaff_lo + repl[0] + open_team[0]),
        mal_site["yearly"][1] - (mal_payroll[1] + sea_nonstaff_hi + repl[1] + open_team[1]),
    )
    mal = CostAnatomy(
        site_label="Malaysia (new building, 61–91 staff, TNB 11.5 ¢/kWh)",
        staff_count=(61, 91),
        loaded_pay_per_person_usd=mal_pay,
        staff_payroll_usd=(round(mal_payroll[0], 0), round(mal_payroll[1], 0)),
        non_staff_fab_fixed_usd=(round(sea_nonstaff_lo, 0), round(sea_nonstaff_hi, 0)),
        electricity_delta_vs_us_ref_usd=(round(mal_elec_delta[0], 0), round(mal_elec_delta[1], 0)),
        excess_shell_carry_usd=(0.0, 0.0),
        tool_replacement_usd=repl,
        open_data_team_usd=open_team,
        total_annual_opex_usd=(round(mal_site["yearly"][0], 0), round(mal_site["yearly"][1], 0)),
    )

    # 2. Pocatello Default Model (inherits $65M 5k-WSPM US non-staff benchmark + $135k coastal US pay)
    # Verify exact sum: 8.235M + 23.981M - 0.271M + 0.8065M + 2.0M + 2.0M = $36.751M low; $61.135M high!
    def_payroll = (61 * us_salary_default, 91 * us_salary_default)
    poc_default = CostAnatomy(
        site_label="Pocatello Default Model ($135k coastal pay + 5k-WSPM US benchmark)",
        staff_count=(61, 91),
        loaded_pay_per_person_usd=(us_salary_default, us_salary_default),
        staff_payroll_usd=(round(def_payroll[0], 0), round(def_payroll[1], 0)),
        non_staff_fab_fixed_usd=(round(us_nonstaff_lo, 0), round(us_nonstaff_hi, 0)),
        electricity_delta_vs_us_ref_usd=(round(idaho_t.delta_vs_us_ref_usd[0], 0), round(idaho_t.delta_vs_us_ref_usd[1], 0)),
        excess_shell_carry_usd=(round(poc_lo.excess_shell_annual_usd[0], 0), round(poc_hi.excess_shell_annual_usd[1], 0)),
        tool_replacement_usd=repl,
        open_data_team_usd=open_team,
        total_annual_opex_usd=(round(poc_lo.net_annual_usd[0], 0), round(poc_hi.net_annual_usd[1], 0)),
    )

    # 3. Pocatello Bottom-Up Idaho (BLS Pocatello OEWS wages + bottom-up non-staff + §63-602NN/§63-3622NN + SE warehouse sublease)
    avg_pay, id_payroll = pocatello_role_weighted_pay()
    id_nonstaff = (
        sea_nonstaff_lo + REALISTIC_US_NONSTAFF_EXTRA_ABOVE_SEA_USD[0] - CLEANROOM_SALES_TAX_OPEX_SAVING_USD[0],
        sea_nonstaff_hi + REALISTIC_US_NONSTAFF_EXTRA_ABOVE_SEA_USD[1] - CLEANROOM_SALES_TAX_OPEX_SAVING_USD[1],
    )
    id_tot_lo = id_payroll[0] + id_nonstaff[0] + idaho_t.delta_vs_us_ref_usd[0] + TRIMMED_EXCESS_SHELL_ANNUAL_USD[0] + repl[0] + open_team[0]
    id_tot_hi = id_payroll[1] + id_nonstaff[1] + idaho_t.delta_vs_us_ref_usd[1] + TRIMMED_EXCESS_SHELL_ANNUAL_USD[1] + repl[1] + open_team[1]
    poc_bottom_up = CostAnatomy(
        site_label="Pocatello Bottom-Up Idaho (BLS OEWS pay + Idaho tax exemptions + sublease)",
        staff_count=(61, 91),
        loaded_pay_per_person_usd=avg_pay,
        staff_payroll_usd=id_payroll,
        non_staff_fab_fixed_usd=(round(id_nonstaff[0], 0), round(id_nonstaff[1], 0)),
        electricity_delta_vs_us_ref_usd=(round(idaho_t.delta_vs_us_ref_usd[0], 0), round(idaho_t.delta_vs_us_ref_usd[1], 0)),
        excess_shell_carry_usd=TRIMMED_EXCESS_SHELL_ANNUAL_USD,
        tool_replacement_usd=repl,
        open_data_team_usd=open_team,
        total_annual_opex_usd=(round(id_tot_lo, 0), round(id_tot_hi, 0)),
    )

    return {
        "malaysia_new": mal,
        "pocatello_default": poc_default,
        "pocatello_bottom_up": poc_bottom_up,
    }


def equipment_donation_tiers() -> list[EquipmentTier]:
    """Evaluate 4 equipment-sourcing tiers on Pocatello opening capex (kept strictly separate from base annual opex)."""
    bf_cfg = load_brownfield()
    ut_cfg = json.loads(used_tool_fab.DEFAULT_PATH.read_text(encoding="utf-8"))
    sz = used_tool_fab.sized_85(ut_cfg)
    parts = used_tool_fab.fab_parts(sz, case="existing_cleanroom")
    cont = sz["contingency"]  # [0.25, 0.40]
    sp_lo, sp_hi = ai_pair()
    base_b = used_tool_fab.base_plan()

    poc_lo = eval_brownfield(bf_cfg, ut_cfg, base_b, "pocatello_id", speedup=sp_lo)
    poc_hi = eval_brownfield(bf_cfg, ut_cfg, base_b, "pocatello_id", speedup=sp_hi)

    # Analytical Strategy B deep spares & 18 donor carcasses from models/spare_parts.py (0.001s, exact)
    sp_cfg = load_spares()
    live_85 = {k: int(v) for k, v in ut_cfg["plan_85"]["tools"].items() if v}
    ch = chassis_summary(sp_cfg, live_85)
    sub = subassembly_summary(sp_cfg)
    st = storage_summary(sp_cfg, ch["donors_raw_footprint_m2"])
    ann_sp = annual_replenishment_summary(sp_cfg, 85, st["total_dry_warehouse_sqft"])
    donors_asis = ch["as_is_purchase_usd"]  # [$0.94M, $3.23M] pre-contingency
    sp_direct = (ch["donors_landed_usd"][0] + sub["total_usd"][0], ch["donors_landed_usd"][1] + sub["total_usd"][1])
    sp_cap_cont = (sp_direct[0] * (1 + cont[0]), sp_direct[1] * (1 + cont[1]))  # [$3.07M, $9.65M]

    # Base E0 Pocatello opening cost including Strategy B deep spares
    e0_open = (poc_lo.opening_usd[0] + sp_cap_cont[0], poc_hi.opening_usd[1] + sp_cap_cont[1])
    used_buy = parts["Used tools"]        # [$10.42M, $31.99M] pre-contingency
    refurb = parts["Refurbish"]           # [$5.21M, $31.99M] pre-contingency
    install = parts["Move and install"]   # [$21.25M, $42.50M] pre-contingency
    sensors_cap = next(c for c in base_b["capital"] if c["item"] == "Sensors and open control software")
    new_oem_hw = (
        float(sensors_cap["low_usd"]) + sz["other_capital_usd"]["Mask shop"][0],
        float(sensors_cap["high_usd"]) + sz["other_capital_usd"]["Mask shop"][1],
    )  # [$22M, $40M] pre-contingency
    ann_factor = pv_annuity_factor(10, 0.05)  # 7.7217
    # Only the tool-purchase fraction (~35%) of the $2-5M/yr replacement line could shrink via ongoing donations;
    # pump/laser/quartz third-party rebuild labor ($0.48-1.29M/yr) still costs cash. Reported separately, not in main waterfall.
    replaceable_buy_share_of_2_to_5m = (700_000.0, 1_750_000.0)

    specs = [
        {
            "key": "E0_market",
            "label": "E0: Full secondary-market price + deep spares (baseline)",
            "buy_disc": 0.0,
            "donor_disc": 0.0,
            "in_place": 0.0,
            "oem_170e4": 0.0,
            "repl_buy_disc": 0.0,
        },
        {
            "key": "E1_half_off",
            "label": "E1: 50% bulk/liquidation discount on used tools & donors",
            "buy_disc": 0.50,
            "donor_disc": 0.50,
            "in_place": 0.0,
            "oem_170e4": 0.0,
            "repl_buy_disc": 0.40,
        },
        {
            "key": "E2_donated_80pct",
            "label": "E2: 80% donated US IDM wafer tools & donors (still pay refurb + hookup)",
            "buy_disc": 0.80,
            "donor_disc": 0.80,
            "in_place": 0.0,
            "oem_170e4": 0.15,
            "repl_buy_disc": 0.70,
        },
        {
            "key": "E3_inplace_plus_donated",
            "label": "E3: 35% tools intact inside Fab 10 + 80% donated rest + 25% §170(e)(4) OEM",
            "buy_disc": 0.87,
            "donor_disc": 0.85,
            "in_place": 0.35,   # ~30 tools already hooked up in Fab 10 -> skip move/install & half of refurb!
            "oem_170e4": 0.25,
            "repl_buy_disc": 0.80,
        },
    ]

    rows: list[EquipmentTier] = []
    for sp in specs:
        pre_save = [0.0, 0.0]
        for i in (0, 1):
            save_buy = used_buy[i] * sp["buy_disc"] + donors_asis[i] * sp["donor_disc"]
            save_inplace = install[i] * sp["in_place"] + refurb[i] * (0.5 * sp["in_place"])
            save_oem = new_oem_hw[i] * sp["oem_170e4"]
            pre_save[i] = save_buy + save_inplace + save_oem
        cap_save = (pre_save[0] * (1 + cont[0]), pre_save[1] * (1 + cont[1]))
        open_now = (e0_open[0] - cap_save[0], e0_open[1] - cap_save[1])
        opt_ann = (
            replaceable_buy_share_of_2_to_5m[0] * sp["repl_buy_disc"],
            replaceable_buy_share_of_2_to_5m[1] * sp["repl_buy_disc"],
        )
        amort_10yr = (open_now[0] / ann_factor, open_now[1] / ann_factor)
        rows.append(
            EquipmentTier(
                key=sp["key"],
                label=sp["label"],
                used_tool_buy_discount=sp["buy_disc"],
                donor_carcass_discount=sp["donor_disc"],
                in_place_installed_share=sp["in_place"],
                new_research_oem_170e4_discount=sp["oem_170e4"],
                pocatello_opening_usd=(round(open_now[0], 0), round(open_now[1], 0)),
                opening_saving_vs_e0_usd=(round(cap_save[0], 0), round(cap_save[1], 0)),
                optional_annual_donor_harvest_saving_usd=(round(opt_ann[0], 0), round(opt_ann[1], 0)),
                amortized_10yr_capex_at_5pct_usd=(round(amort_10yr[0], 0), round(amort_10yr[1], 0)),
            )
        )
    return rows


def operating_breakeven_matrix() -> list[OperatingMatrixRow]:
    """Compare Pocatello (default vs. bottom-up) and Malaysia across Half-Demand (240 runs, 55% fill)
    and Full-Cadence (360 runs, 70% fill — keeping fill capped at 70%!) for Access and Startup mixes,
    at $2,500 vs. $3,000 Full-tile pricing ($500 Quarter and $100 Small access tiers always preserved)."""
    anat = cost_anatomy_comparison()
    poc_def = anat["pocatello_default"].total_annual_opex_usd    # [$36.75M, $61.14M]
    poc_bot = anat["pocatello_bottom_up"].total_annual_opex_usd   # [$27.40M, $53.03M]
    mal_new = anat["malaysia_new"].total_annual_opex_usd         # [$22.80M, $45.32M]

    _, scenarios = evaluate_fab_profitability()
    by_key = {s.key: s for s in scenarios}

    # Exact +20% Full & Half price delta ($2,500->$3,000 Full, $1,250->$1,500 Half; $500 Quarter & $100 Small unchanged!)
    # Per paid full-slot equivalent:
    #   Access mix (40% Full +$500, 30% Half 2x(+$250)=+$500, 20% Quarter $0, 10% Small $0): +$350/paid full slot
    #   Startup mix (65% Full +$500, 25% Half 2x(+$250)=+$500, 10% Quarter $0): +$450/paid full slot
    price_up_per_paid_slot = {"access": 0.40 * 500.0 + 0.30 * 500.0, "startup": 0.65 * 500.0 + 0.25 * 500.0}

    # Current 10-wafer standard baseline (main_plan()["offers"], 360 runs/yr of 10 wafers, 70% fill = 15,120 paid full slots/yr,
    # 6 free open-experiment slots/run * $250 metrology,Startup mix 65% Full / 25% Half-equiv / 10% Quarter, $0 background 25w cassettes):
    o10 = main_plan()["offers"]  # 10 wafers, 18 new plates, bare KGD ($768 direct on Full $2,500 -> +$1,732/full slot; Quarter $500 -> +$135 x 4 = +$540/full slot)
    # Using exact 10w full & quarter offers from chip_offers.py (65% Full + 25% Full-rate/Half-equiv + 10% Quarter = 90% Full-margin + 10% 4xQuarter-margin):
    f10_margin = full_offer(o10).margin_usd           # $2,500 - $768.24 = $1,731.76
    q10_slot_margin = 4 * quarter_offer(o10).margin_usd  # 4 * ($500 - $365.17) = $539.32
    paid_slots_360 = 360 * CUSTOMER_TILES * 0.70      # 15,120 paid full-slot equivalents/yr
    std10_startup_2500_net = paid_slots_360 * (0.90 * f10_margin + 0.10 * q10_slot_margin) - 360 * 6 * 250.0
    std10_startup_3000_net = std10_startup_2500_net + paid_slots_360 * (0.90 * 500.0)

    base_cases = [
        ("mid_240_access_2500", "Mid-demand: 240 runs/yr, 55% fill, Access mix, $2,500 Full + 24 bg",
         240, 0.55, "access", 2_500.0, 24, by_key["y3_mid_240"].total_net_contribution_usd),
        ("mid_240_access_3000", "Mid-demand: 240 runs/yr, 55% fill, Access mix, $3,000 Full + 24 bg",
         240, 0.55, "access", 3_000.0, 24,
         by_key["y3_mid_240"].total_net_contribution_usd + by_key["y3_mid_240"].paid_full_slot_equiv_per_year * price_up_per_paid_slot["access"]),
        ("std10w_360_startup_2500", "Current 10w standard: 360 runs/yr, 70% fill, Startup mix, $2,500 Full (0 bg)",
         360, 0.70, "startup", 2_500.0, 0, std10_startup_2500_net),
        ("std10w_360_startup_3000", "Current 10w standard: 360 runs/yr, 70% fill, Startup mix, $3,000 Full (0 bg)",
         360, 0.70, "startup", 3_000.0, 0, std10_startup_3000_net),
        ("full_360_access_2500", "5w/20-COB ladder: 360 runs/yr, 70% fill, Access mix, $2,500 Full + Infill + 48 bg",
         360, 0.70, "access", 2_500.0, 48, by_key["steady_360_access_ladder"].total_net_contribution_usd),
        ("full_360_access_3000", "5w/20-COB ladder: 360 runs/yr, 70% fill, Access mix, $3,000 Full + Infill + 48 bg",
         360, 0.70, "access", 3_000.0, 48,
         by_key["steady_360_access_ladder"].total_net_contribution_usd + by_key["steady_360_access_ladder"].paid_full_slot_equiv_per_year * price_up_per_paid_slot["access"]),
        ("full_360_startup_2500_72bg", "5w/20-COB ladder: 360 runs/yr, 70% fill, Startup mix, $2,500 Full + Infill + 72 bg",
         360, 0.70, "startup", 2_500.0, 72, by_key["steady_360_startup_ladder"].total_net_contribution_usd),
        ("full_360_startup_2500_108bg", "5w/20-COB ladder: 360 runs/yr, 70% fill, Startup mix, $2,500 Full + Infill + 108 bg",
         360, 0.70, "startup", 2_500.0, 108, by_key["steady_360_max_single_slx"].total_net_contribution_usd),
        ("full_360_startup_3000_108bg", "5w/20-COB ladder: 360 runs/yr, 70% fill, Startup mix, $3,000 Full + Infill + 108 bg",
         360, 0.70, "startup", 3_000.0, 108,
         by_key["steady_360_max_single_slx"].total_net_contribution_usd + by_key["steady_360_max_single_slx"].paid_full_slot_equiv_per_year * price_up_per_paid_slot["startup"]),
    ]

    out: list[OperatingMatrixRow] = []
    for key, lbl, runs_n, fill_r, mix_name, f_price, bg_n, raw_net in base_cases:
        net = round(raw_net, 0)
        out.append(
            OperatingMatrixRow(
                key=key,
                label=lbl,
                runs_per_year=runs_n,
                fill_rate=fill_r,
                mix_name=mix_name,
                full_tile_price_usd=f_price,
                bg_25w_cassettes=bg_n,
                net_contribution_usd=net,
                vs_default_pocatello_usd=(round(net - poc_def[0], 0), round(net - poc_def[1], 0)),
                vs_bottom_up_pocatello_usd=(round(net - poc_bot[0], 0), round(net - poc_bot[1], 0)),
                vs_malaysia_new_usd=(round(net - mal_new[0], 0), round(net - mal_new[1], 0)),
            )
        )
    return out


def overseas_decision_thresholds() -> dict[str, Any]:
    """Compute exact quantitative gates where Pocatello cannot break even and we must go overseas."""
    anat = cost_anatomy_comparison()
    matrix = {r.key: r for r in operating_breakeven_matrix()}

    poc_def = anat["pocatello_default"].total_annual_opex_usd    # [$36.75M, $61.14M]
    poc_bot = anat["pocatello_bottom_up"].total_annual_opex_usd   # [$27.40M, $53.03M]
    mal_new = anat["malaysia_new"].total_annual_opex_usd         # [$22.80M, $45.32M]

    # Bottom-up Idaho cost removal vs default model:
    bottom_up_opex_reduction = (round(poc_def[0] - poc_bot[0], 0), round(poc_def[1] - poc_bot[1], 0))
    # Remaining structural opex gap vs Malaysia AFTER removing the $8.7M benchmark artifact:
    structural_gap_vs_malaysia = (round(poc_bot[0] - mal_new[0], 0), round(poc_bot[1] - mal_new[1], 0))

    # Minimum runs/yr for low-end operating break-even (assuming 70% fill + proportional prod ladder):
    # Startup mix $2,500 + 72 bg earns $29.50M at 360 runs (~$81,948/run); Access mix $3,000 + 48 bg earns $29.59M (~$82,193/run)
    net_per_run_startup_2500 = matrix["full_360_startup_2500_72bg"].net_contribution_usd / 360.0
    net_per_run_startup_3000 = matrix["full_360_startup_3000_108bg"].net_contribution_usd / 360.0
    net_per_run_access_3000 = matrix["full_360_access_3000"].net_contribution_usd / 360.0

    # Max headcount at Pocatello bottom-up loaded pay ($101.8k low) before low-end break-even fails:
    avg_pay_lo, avg_pay_hi = anat["pocatello_bottom_up"].loaded_pay_per_person_usd
    surplus_s2500 = matrix["full_360_startup_2500_72bg"].vs_bottom_up_pocatello_usd[0]
    surplus_s3000 = matrix["full_360_startup_3000_108bg"].vs_bottom_up_pocatello_usd[0]
    max_staff_at_2500 = 61 + int(surplus_s2500 // avg_pay_lo)
    max_staff_at_3000 = 61 + int(surplus_s3000 // avg_pay_lo)

    # Unproven US R&D / Open-ATS net contribution required to clear the 91-staff HIGH-END cost floor ($53.03M/yr):
    ats_needed_high_access_3000 = round(max(0.0, -matrix["full_360_access_3000"].vs_bottom_up_pocatello_usd[1]), 0)
    ats_needed_high_startup_3000 = round(max(0.0, -matrix["full_360_startup_3000_108bg"].vs_bottom_up_pocatello_usd[1]), 0)

    return {
        "bottom_up_opex_reduction_vs_default_usd": list(bottom_up_opex_reduction),
        "remaining_structural_opex_gap_vs_malaysia_usd": list(structural_gap_vs_malaysia),
        "min_runs_per_year_low_end_breakeven": {
            "pocatello_bottom_up_startup_2500": round(poc_bot[0] / net_per_run_startup_2500, 0),
            "pocatello_bottom_up_access_3000": round(poc_bot[0] / net_per_run_access_3000, 0),
            "pocatello_bottom_up_startup_3000": round(poc_bot[0] / net_per_run_startup_3000, 0),
            "malaysia_new_startup_2500": round(mal_new[0] / net_per_run_startup_2500, 0),
        },
        "max_pocatello_staff_low_end_breakeven": {
            "at_2500_full_72bg": max_staff_at_2500,
            "at_3000_full_108bg": max_staff_at_3000,
            "payroll_penalty_at_189_staff_vs_malaysia_usd": [
                round(189 * (avg_pay_lo - 25_000.0), 0),
                round(189 * (avg_pay_hi - 40_000.0), 0),
            ],
        },
        "unproven_us_rd_contracts_needed_for_high_end_breakeven_usd": {
            "with_startup_3000_108bg": ats_needed_high_startup_3000,
            "with_access_3000_48bg": ats_needed_high_access_3000,
        },
    }


def build_report() -> dict[str, Any]:
    anat = cost_anatomy_comparison()
    eq = equipment_donation_tiers()
    mat = operating_breakeven_matrix()
    gates = overseas_decision_thresholds()
    return {
        "cost_anatomy": {k: asdict(v) for k, v in anat.items()},
        "equipment_tiers": [asdict(r) for r in eq],
        "operating_matrix": [asdict(r) for r in mat],
        "overseas_decision_thresholds": gates,
    }


def fmt_m_pair(pair: list[float] | tuple[float, float], dec: int = 1) -> str:
    return f"${pair[0] / 1e6:,.{dec}f}–${pair[1] / 1e6:,.{dec}f}M"


def fmt_signed(val: float) -> str:
    sign = "+" if val >= 0 else "−"
    return f"{sign}${abs(val) / 1e6:,.1f}M"


def print_report(rep: dict[str, Any]) -> None:
    print("=== 1. Pocatello Annual Cost Anatomy vs. Malaysia (61–91 AI Crew, $M/yr) ===")
    print(f"{'Cost bucket':<38}{'Malaysia (new)':>20}{'Pocatello (default)':>23}{'Pocatello (bottom-up)':>24}")
    m = rep["cost_anatomy"]["malaysia_new"]
    pd = rep["cost_anatomy"]["pocatello_default"]
    pb = rep["cost_anatomy"]["pocatello_bottom_up"]
    rows_1 = [
        ("Loaded pay per person", f"${m['loaded_pay_per_person_usd'][0]/1e3:.0f}–${m['loaded_pay_per_person_usd'][1]/1e3:.0f}k",
         f"${pd['loaded_pay_per_person_usd'][0]/1e3:.0f}k", f"${pb['loaded_pay_per_person_usd'][0]/1e3:.0f}–${pb['loaded_pay_per_person_usd'][1]/1e3:.0f}k"),
        ("Staff payroll (61–91 staff)", fmt_m_pair(m["staff_payroll_usd"]), fmt_m_pair(pd["staff_payroll_usd"]), fmt_m_pair(pb["staff_payroll_usd"])),
        ("Non-staff fab fixed (excl. grid Δ)", fmt_m_pair(m["non_staff_fab_fixed_usd"]), fmt_m_pair(pd["non_staff_fab_fixed_usd"]), fmt_m_pair(pb["non_staff_fab_fixed_usd"])),
        ("Electric tariff Δ vs. US ref", f"{fmt_signed(m['electricity_delta_vs_us_ref_usd'][0])} to {fmt_signed(m['electricity_delta_vs_us_ref_usd'][1])}",
         f"{fmt_signed(pd['electricity_delta_vs_us_ref_usd'][0])} to {fmt_signed(pd['electricity_delta_vs_us_ref_usd'][1])}",
         f"{fmt_signed(pb['electricity_delta_vs_us_ref_usd'][0])} to {fmt_signed(pb['electricity_delta_vs_us_ref_usd'][1])}"),
        ("Excess-shell carry (498.5k sq ft)", "$0", fmt_m_pair(pd["excess_shell_carry_usd"], 2), fmt_m_pair(pb["excess_shell_carry_usd"], 2)),
        ("Tool replacement ($2–5M) + open team ($2–4M)", "$4.0–$9.0M", "$4.0–$9.0M", "$4.0–$9.0M"),
        ("TOTAL ANNUAL RUNNING COST", fmt_m_pair(m["total_annual_opex_usd"]), fmt_m_pair(pd["total_annual_opex_usd"]), fmt_m_pair(pb["total_annual_opex_usd"])),
    ]
    for lbl, c1, c2, c3 in rows_1:
        print(f"{lbl:<42}{c1:>18}{c2:>22}{c3:>23}")

    print("\n=== 2. Discounted & Donated 200 mm Equipment Tiers (Opening Capex Kept Separate From Base Opex) ===")
    print(f"{'Equipment tier':<66}{'To open':>14}{'Capex saved':>14}{'10y capex/yr @5%':>18}{'Opt. repl/yr':>16}")
    for r in rep["equipment_tiers"]:
        cs = "$0" if r["opening_saving_vs_e0_usd"][1] == 0 else f"−{fmt_m_pair(r['opening_saving_vs_e0_usd'], 0)}"
        os = "$0" if r["optional_annual_donor_harvest_saving_usd"][1] == 0 else f"−{fmt_m_pair(r['optional_annual_donor_harvest_saving_usd'], 2)}"
        print(
            f"{r['label'][:65]:<66}"
            f"{fmt_m_pair(r['pocatello_opening_usd'], 0):>14}"
            f"{cs:>14}"
            f"{fmt_m_pair(r['amortized_10yr_capex_at_5pct_usd'], 1):>18}"
            f"{os:>16}"
        )

    print("\n=== 3. Operating Surplus / Deficit Matrix Across Demand, Pricing & Cost Floors ($M/yr, Excl. R&D Contracts) ===")
    print(f"{'Demand & pricing case (fill capped at <=70%)':<64}{'Net':>8}{'vs Poc default':>20}{'vs Poc bottom-up':>20}{'vs Malaysia new':>20}")
    for r in rep["operating_matrix"]:
        vd = f"{fmt_signed(r['vs_default_pocatello_usd'][0])} / {fmt_signed(r['vs_default_pocatello_usd'][1])}"
        vb = f"{fmt_signed(r['vs_bottom_up_pocatello_usd'][0])} / {fmt_signed(r['vs_bottom_up_pocatello_usd'][1])}"
        vm = f"{fmt_signed(r['vs_malaysia_new_usd'][0])} / {fmt_signed(r['vs_malaysia_new_usd'][1])}"
        print(
            f"{r['label'][:63]:<64}"
            f"{'$' + format(r['net_contribution_usd']/1e6, '.1f') + 'M':>8}"
            f"{vd:>20}{vb:>20}{vm:>20}"
        )

    g = rep["overseas_decision_thresholds"]
    mr = g["min_runs_per_year_low_end_breakeven"]
    ms = g["max_pocatello_staff_low_end_breakeven"]
    ats = g["unproven_us_rd_contracts_needed_for_high_end_breakeven_usd"]
    print("\n=== 4. Quantitative Gates That Would Force Us Overseas ===")
    print(f"  Bottom-up Idaho removes {fmt_m_pair(g['bottom_up_opex_reduction_vs_default_usd'])}/yr of coastal/5k-WSPM benchmark padding, "
          f"leaving a real US structural gap of +{fmt_m_pair(g['remaining_structural_opex_gap_vs_malaysia_usd'])}/yr vs. Malaysia.")
    print(f"  Min runs/yr (low-end break-even): {mr['pocatello_bottom_up_startup_2500']:.0f} runs (Pocatello $2,500 Startup) | "
          f"{mr['pocatello_bottom_up_access_3000']:.0f} runs (Pocatello $3,000 Access) | "
          f"{mr['pocatello_bottom_up_startup_3000']:.0f} runs (Pocatello $3,000 Startup) | "
          f"{mr['malaysia_new_startup_2500']:.0f} runs (Malaysia $2,500 Startup)")
    print(f"  Max Pocatello headcount (low-end break-even, $0 R&D contracts): {ms['at_2500_full_72bg']} staff at $2,500 Full | "
          f"{ms['at_3000_full_108bg']} staff at $3,000 Full (at 189 staff, Pocatello payroll is +{fmt_m_pair(ms['payroll_penalty_at_189_staff_vs_malaysia_usd'])}/yr vs. Malaysia)")
    print(f"  Unproven US R&D / INL contract net margin needed if costs hit the 91-staff HIGH end ($53.0M/yr): "
          f"${ats['with_startup_3000_108bg']/1e6:.1f}M/yr (Startup $3,000) to ${ats['with_access_3000_48bg']/1e6:.1f}M/yr (Access $3,000)")


def main() -> int:
    parser = argparse.ArgumentParser(description="Pocatello operating break-even, donated-tool, and overseas-gate model.")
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

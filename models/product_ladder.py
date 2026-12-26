#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
"""Four-rung 85-tool product ladder, mixed-queue turnaround, and fab profitability model.

Optimizes the daily shuttle around fast, ready-to-use prototyping (5 wafers, 20 tested 0.1"
castellated COB modules in ~30-31 days via priority dispatch and smart KGD probing), then
models how designs graduate into small-volume production inside the same 85-tool fab before
handing high-volume runs off to a commercial partner foundry:

  Rung 1 — Priority 5-Wafer Prototype Shuttle (20 tested castellated COB modules standard;
           Full $2,500, Half $1,250, Quarter $500, or 1-board Small shared slice $100)
  Rung 2 — Daily 5-Wafer Shuttle Infill (100-2,500 chips in unsold prototype reticle slots at
           $0 mask & wafer NRE, plus optional elastic 10-wafer cassette boost)
  Rung 3 — Background 25-Wafer Shared Production Reticle (2,500-10,000 chips; 4 Full, 8 Half,
           or 16 Quarter graduates sharing one $8,280 in-house SLX mask set)
  Rung 4 — Background 25-Wafer Dedicated Reticle & Bay 1 N2-Vault Re-Orders (10,000-35,000+
           chips; $0 mask NRE on repeat cassettes, non-priority queue so 5w prototypes jump ahead)

Compares annual net contribution against the 85-tool fab's running cost in Southeast Asia and
Pocatello, Idaho (today's 189 staff and with AI). Sources and discussion: docs/product-ladder.md.
"""

from __future__ import annotations

import argparse
import json
import math
from dataclasses import asdict, dataclass, replace
from typing import Any

import used_tool_fab
from brownfield_sites import evaluate_option as eval_brownfield
from brownfield_sites import load_assumptions as load_brownfield
from chip_offers import cost_config
from cost_per_die import CostConfig, all_good_chips, compute_cost_per_die
from fab_line_sim import results
from fab_optimizer import load
from fab_tour_plan import chosen
from fast_fab import FILLS, QUICK, offer
from process_flow import load as load_flow
from process_flow import plates
from public_fab_budget import main_plan, running_cost
from speed_curve import case as curve_case
from voltage_menu import kept, options

SIM = {"reps": 12, "years": 1.5}

# Reticle geometry (3.48 x 3.48 mm full tile on 3.56 mm pitch, 7 x 9 = 63 tiles, 3 PCM = 60 customer)
TOTAL_TILES = 63
PCM_TILES = 3
CUSTOMER_TILES = TOTAL_TILES - PCM_TILES  # 60 full-tile equivalents per reticle
MIN_EXPERIMENT_SLOTS = 6  # full-tile slots reserved per shuttle for open process experiments
SHOTS_PER_WAFER = 26

# Single Mycronic SLX 24/7 capacity (docs/mask-shop.md & models/cost_per_die.py)
SLX_MAX_PLATES_24X7 = 7_500

# Smart KGD prober timing (docs/fifty-chips-thirty-days.md: 5 s test + 1 s index = 6 s per die probed)
PROBE_SECONDS_PER_DIE = 6.0

# Tile tiers: (die_label, tile_fraction, copies_per_full_slot, bringup_yield, mature_yield)
# Yields match Stapper Negative Binomial D0=5.0 -> ~0.8 /cm^2 (docs/subtile-carrier-plan.md)
TIERS: dict[str, dict[str, Any]] = {
    "full": {
        "label": "Full tile (3.48×3.48 mm)",
        "fraction": 1.0,
        "copies_per_slot": 1,
        "early_yield": 0.589,
        "mature_yield": 0.850,
        "proto_price_usd": 2_500.0,
        "infill_price_per_chip_usd": 4.50,
        "shared25_price_per_chip_usd": 3.50,
        "ded25_first_price_per_chip_usd": 2.75,
        "ded25_reorder_price_per_chip_usd": 2.50,
    },
    "half": {
        "label": "Half tile (1.70×3.48 mm)",
        "fraction": 0.5,
        "copies_per_slot": 2,
        "early_yield": 0.759,
        "mature_yield": 0.915,
        "proto_price_usd": 1_250.0,
        "infill_price_per_chip_usd": 3.25,
        "shared25_price_per_chip_usd": 2.50,
        "ded25_first_price_per_chip_usd": 1.95,
        "ded25_reorder_price_per_chip_usd": 1.80,
    },
    "quarter": {
        "label": "Quarter tile (1.70×1.70 mm)",
        "fraction": 0.25,
        "copies_per_slot": 4,
        "early_yield": 0.870,
        "mature_yield": 0.955,
        "proto_price_usd": 500.0,
        "infill_price_per_chip_usd": 2.50,
        "shared25_price_per_chip_usd": 1.95,
        "ded25_first_price_per_chip_usd": 1.55,
        "ded25_reorder_price_per_chip_usd": 1.45,
    },
}

# Volume back-end unit cost per input KGD for 100-35,000 chip runs on 44 mm SMT castellated COB
# tape-and-reel or automated strip QFN-48 (matching gtm_ladder.py vol_qfn = $1.05/input KGD at 95%
# packaging yield -> ~$1.11/good chip; SMT castellated COB panel strip ~$1.15/input KGD at 97% yield).
VOL_BACKEND_PER_INPUT_KGD_USD = 1.10
VOL_PACKAGING_YIELD = 0.96
INFILL_BATCH_SHIP_USD = 120.0
PROD_LOT_SETUP_SHIP_USD = 500.0
BARE_VOL_PICK_TRAY_PER_DIE_USD = 0.06
BARE_VOL_YIELD = 0.99


@dataclass(frozen=True)
class PrototypeComparison:
    key: str
    label: str
    wafers: int
    deliverable: str
    delivered_units: int
    available_kgd: int
    dies_probed_per_run_at_70pct: int
    prober_hours_per_run: float
    direct_cost_usd: float
    price_usd: float
    contribution_per_design_usd: float
    contribution_per_full_slot_usd: float


@dataclass(frozen=True)
class InfillTierRow:
    tier: str
    label: str
    copies_per_full_slot: int
    chips_per_full_slot_early: int
    chips_per_full_slot_mature: int
    full_slots_for_1000_chips_mature: float
    direct_per_chip_early_usd: float
    direct_per_chip_mature_usd: float
    price_per_chip_usd: float
    net_contribution_per_full_slot_early_usd: float
    net_contribution_per_full_slot_mature_usd: float
    elastic_10w_extra_cost_per_chip_mature_usd: float


@dataclass(frozen=True)
class ProductionCassetteRow:
    rung: str
    tier: str
    label: str
    customers_sharing_reticle: int
    copies_per_customer: int
    mask_nre_per_customer_usd: float
    delivered_chips_per_customer_early: int
    delivered_chips_per_customer_mature: int
    direct_per_chip_early_usd: float
    direct_per_chip_mature_usd: float
    price_per_chip_usd: float
    customer_order_total_mature_usd: float
    fab_contribution_per_cassette_early_usd: float
    fab_contribution_per_cassette_mature_usd: float


@dataclass(frozen=True)
class ProfitabilityScenario:
    key: str
    label: str
    proto_runs_per_year: int
    proto_fill_rate: float
    paid_full_slot_equiv_per_year: float
    open_experiment_full_slots_per_year: int
    infill_full_slots_sold_per_year: float
    bg_shared25_cassettes_per_year: int
    bg_ded25_first_cassettes_per_year: int
    bg_ded25_reorder_cassettes_per_year: int
    slx_plates_per_year: int
    within_single_slx_writer: bool
    total_wafers_per_year: int
    proto_revenue_usd: float
    proto_direct_cost_usd: float
    proto_contribution_usd: float
    production_revenue_usd: float
    production_direct_cost_usd: float
    production_contribution_usd: float
    empty_shuttle_unrecovered_usd: float
    total_revenue_usd: float
    total_net_contribution_usd: float
    surplus_or_gap_vs_baselines_usd: dict[str, list[float]]


def new_plates_33v() -> tuple[int, float]:
    """New plates per 3.3 V shuttle (18) and marginal SLX mask cost per 18-plate set ($8,280)."""
    opt, _, _ = load()
    flow = load_flow()
    n_new = plates(kept(flow, options(flow)[QUICK])) - opt["goal"]["plates_kept_between_runs"]
    o = offer(5, n_new)
    return n_new, float(o["mask_usd_per_run"])


def prototype_options(proto_modules: int = 20, fill: float = FILLS[0]) -> list[PrototypeComparison]:
    """Compare 5w / 20-COB prototyping across tiers against 10w / 149-bare and 10w / 146-COB."""
    n_new, _ = new_plates_33v()
    paid_full_slots = round(CUSTOMER_TILES * fill)  # 42 at 70% fill
    rows: list[PrototypeComparison] = []

    # 1. Proposed 5-wafer / 20-COB tiers (Full, Half, Quarter)
    o5 = offer(5, n_new)
    c5 = replace(cost_config(o5), paid_fill_rate=fill)
    for key in ("full", "half", "quarter"):
        t = TIERS[key]
        b = compute_cost_per_die(
            proto_modules,
            t["early_yield"],
            360,
            c5,
            fulfillment="cob_module",
            foundry_test=True,
            tile_fraction=t["fraction"],
        )
        kgd_needed = math.ceil(proto_modules / c5.cob_assembly_yield)
        probed_per_design = min(5 * SHOTS_PER_WAFER, math.ceil(kgd_needed / t["early_yield"]))
        probed_per_run = probed_per_design * paid_full_slots * t["copies_per_slot"]
        probe_hrs = probed_per_run * PROBE_SECONDS_PER_DIE / 3600.0
        contrib = t["proto_price_usd"] - b.slot_direct_total_usd
        rows.append(
            PrototypeComparison(
                key=f"5w_{key}_20cob",
                label=f"5w {t['label']} — {proto_modules} COB modules",
                wafers=5,
                deliverable=f"{proto_modules} castellated COB",
                delivered_units=proto_modules,
                available_kgd=b.available_kgd_per_tile,
                dies_probed_per_run_at_70pct=probed_per_run,
                prober_hours_per_run=round(probe_hrs, 2),
                direct_cost_usd=round(b.slot_direct_total_usd, 2),
                price_usd=t["proto_price_usd"],
                contribution_per_design_usd=round(contrib, 2),
                contribution_per_full_slot_usd=round(contrib * t["copies_per_slot"], 2),
            )
        )

    # 2. Small $100 shared-tile access offer on 5 wafers (40 micro-designs sharing 1 full tile, 1 board each)
    s_cfg = o5["small"]
    designs_sharing = 40
    b5_all_bare = all_good_chips(TIERS["full"]["early_yield"], 5, cfg=c5)
    small_cob_unit = (c5.cob_module_per_unit_usd + c5.cob_module_test_per_unit_usd) / c5.cob_assembly_yield
    small_direct = (
        b5_all_bare.slot_direct_total_usd / designs_sharing
        + small_cob_unit
        + s_cfg["checks_usd"]
        + s_cfg["breakout_board_usd"]
        + s_cfg["demo_board_usd"]
        + s_cfg["postage_usd"]
    )
    small_price = float(o5["price_usd"]["small"])  # $100
    small_contrib = small_price - small_direct
    probed_small_run = math.ceil(designs_sharing / TIERS["full"]["early_yield"]) * paid_full_slots
    rows.append(
        PrototypeComparison(
            key="5w_small_40x_1cob",
            label="5w Small slice (1/40 full tile) — 1 COB + demo kit",
            wafers=5,
            deliverable="1 COB + demo board",
            delivered_units=1,
            available_kgd=b5_all_bare.available_kgd_per_tile,
            dies_probed_per_run_at_70pct=probed_small_run,
            prober_hours_per_run=round(probed_small_run * PROBE_SECONDS_PER_DIE / 3600.0, 2),
            direct_cost_usd=round(small_direct, 2),
            price_usd=small_price,
            contribution_per_design_usd=round(small_contrib, 2),
            contribution_per_full_slot_usd=round(small_contrib * designs_sharing, 2),
        )
    )

    # 3. Optional 5-wafer Full-Tile checkout upgrade: package ALL ~70 good dies on COB (+$200 add-on -> $2,700)
    raw_kgd_5 = int(SHOTS_PER_WAFER * 5 * TIERS["full"]["early_yield"])
    all_cob_5_qty = int(raw_kgd_5 * c5.cob_assembly_yield) - 2  # 71 modules
    b5_all_cob = compute_cost_per_die(all_cob_5_qty, TIERS["full"]["early_yield"], 360, c5, "cob_module")
    probed_5_all = 5 * SHOTS_PER_WAFER * paid_full_slots  # all 130 raw dies/slot probed
    addon_price = 2_700.0
    rows.append(
        PrototypeComparison(
            key="5w_full_all_cob",
            label=f"5w Full tile + all-{all_cob_5_qty} COB upgrade (+$200)",
            wafers=5,
            deliverable=f"{all_cob_5_qty} castellated COB",
            delivered_units=all_cob_5_qty,
            available_kgd=b5_all_cob.available_kgd_per_tile,
            dies_probed_per_run_at_70pct=probed_5_all,
            prober_hours_per_run=round(probed_5_all * PROBE_SECONDS_PER_DIE / 3600.0, 2),
            direct_cost_usd=round(b5_all_cob.slot_direct_total_usd, 2),
            price_usd=addon_price,
            contribution_per_design_usd=round(addon_price - b5_all_cob.slot_direct_total_usd, 2),
            contribution_per_full_slot_usd=round(addon_price - b5_all_cob.slot_direct_total_usd, 2),
        )
    )

    # 4. Comparison: 10-wafer Full-Tile shipping 149 bare dies vs. 146 COB modules at $2,500
    o10 = offer(10, n_new)
    c10 = replace(cost_config(o10), paid_fill_rate=fill)
    b10_bare = all_good_chips(TIERS["full"]["early_yield"], 10, cfg=c10)
    probed_10_all = 10 * SHOTS_PER_WAFER * paid_full_slots
    rows.append(
        PrototypeComparison(
            key="10w_full_all_bare",
            label="10w Full tile — all 149 bare dies (current baseline)",
            wafers=10,
            deliverable="149 bare dies (unpackaged)",
            delivered_units=b10_bare.order_qty_chips,
            available_kgd=b10_bare.available_kgd_per_tile,
            dies_probed_per_run_at_70pct=probed_10_all,
            prober_hours_per_run=round(probed_10_all * PROBE_SECONDS_PER_DIE / 3600.0, 2),
            direct_cost_usd=round(b10_bare.slot_direct_total_usd, 2),
            price_usd=2_500.0,
            contribution_per_design_usd=round(2_500.0 - b10_bare.slot_direct_total_usd, 2),
            contribution_per_full_slot_usd=round(2_500.0 - b10_bare.slot_direct_total_usd, 2),
        )
    )

    raw_kgd_10 = int(SHOTS_PER_WAFER * 10 * TIERS["full"]["early_yield"])
    all_cob_10_qty = int(raw_kgd_10 * c10.cob_assembly_yield) - 2  # 146 modules
    b10_cob = compute_cost_per_die(all_cob_10_qty, TIERS["full"]["early_yield"], 360, c10, "cob_module")
    rows.append(
        PrototypeComparison(
            key="10w_full_all_cob",
            label=f"10w Full tile — all {all_cob_10_qty} COB modules at $2,500",
            wafers=10,
            deliverable=f"{all_cob_10_qty} castellated COB",
            delivered_units=all_cob_10_qty,
            available_kgd=b10_cob.available_kgd_per_tile,
            dies_probed_per_run_at_70pct=probed_10_all,
            prober_hours_per_run=round(probed_10_all * PROBE_SECONDS_PER_DIE / 3600.0, 2),
            direct_cost_usd=round(b10_cob.slot_direct_total_usd, 2),
            price_usd=2_500.0,
            contribution_per_design_usd=round(2_500.0 - b10_cob.slot_direct_total_usd, 2),
            contribution_per_full_slot_usd=round(2_500.0 - b10_cob.slot_direct_total_usd, 2),
        )
    )
    return rows


def infill_economics(wafers_per_shuttle: int = 5) -> list[InfillTierRow]:
    """Rung 2: hitchhiking in unsold daily 5-wafer shuttle slots ($0 marginal masks & wafers)."""
    cfg = CostConfig()
    out: list[InfillTierRow] = []
    # Elastic +5 wafer boost cost on one shuttle (5 extra wafers * ($450 fab + $45 saw) = $2,475),
    # amortized across e.g. 12 infill full-tile slots booked on that boosted shuttle ($206.25/full slot).
    boost_cost_per_infill_full_slot = 5 * (cfg.wafer_marginal_cost_usd + cfg.saw_dicing_per_wafer_usd) / 12.0

    for key in ("full", "half", "quarter"):
        t = TIERS[key]
        mult = t["copies_per_slot"]
        raw_dies = wafers_per_shuttle * SHOTS_PER_WAFER * mult
        kgd_e = raw_dies * t["early_yield"]
        kgd_m = raw_dies * t["mature_yield"]
        chips_e = int(round(kgd_e * VOL_PACKAGING_YIELD))
        chips_m = int(round(kgd_m * VOL_PACKAGING_YIELD))

        # Incremental direct cost for 1 full-slot equivalent of infill (assuming a multi-slot order
        # averaging 4 full-slots per shuttle batch so the $120 batch ship/pack handling is $30/full slot)
        ship_per_slot = INFILL_BATCH_SHIP_USD / 4.0
        direct_slot_e = raw_dies * cfg.probe_cost_per_die_tested_usd + kgd_e * VOL_BACKEND_PER_INPUT_KGD_USD + ship_per_slot
        direct_slot_m = raw_dies * cfg.probe_cost_per_die_tested_usd + kgd_m * VOL_BACKEND_PER_INPUT_KGD_USD + ship_per_slot

        price = t["infill_price_per_chip_usd"]
        net_e = chips_e * price - direct_slot_e
        net_m = chips_m * price - direct_slot_m

        out.append(
            InfillTierRow(
                tier=key,
                label=t["label"],
                copies_per_full_slot=mult,
                chips_per_full_slot_early=chips_e,
                chips_per_full_slot_mature=chips_m,
                full_slots_for_1000_chips_mature=round(1000.0 / chips_m, 2),
                direct_per_chip_early_usd=round(direct_slot_e / chips_e, 2),
                direct_per_chip_mature_usd=round(direct_slot_m / chips_m, 2),
                price_per_chip_usd=price,
                net_contribution_per_full_slot_early_usd=round(net_e, 2),
                net_contribution_per_full_slot_mature_usd=round(net_m, 2),
                elastic_10w_extra_cost_per_chip_mature_usd=round(boost_cost_per_infill_full_slot / chips_m, 2),
            )
        )
    return out


def production_cassette_economics(wafers_per_cassette: int = 25) -> list[ProductionCassetteRow]:
    """Rungs 3 & 4: background 25-wafer Shared Production Reticles and Dedicated / Vault Re-Order Cassettes."""
    _, slx_mask_usd = new_plates_33v()  # $8,280 for 18 new 3.3 V plates
    cfg = CostConfig()
    wafer_and_saw_lot = wafers_per_cassette * (cfg.wafer_marginal_cost_usd + cfg.saw_dicing_per_wafer_usd)  # $12,375
    rows: list[ProductionCassetteRow] = []

    # Rung 3: Shared Production Reticle (4 Full customers x 15 slots, 8 Half x 15 half-slots, or 16 Quarter x 15 quarter-slots)
    for key, n_cust in (("full", 4), ("half", 8), ("quarter", 16)):
        t = TIERS[key]
        full_slots_each = CUSTOMER_TILES / n_cust  # 15, 7.5, 3.75 full-slot equivalents
        copies_each = int(round(full_slots_each * t["copies_per_slot"]))  # 15 copies per customer in every tier!
        raw_each = copies_each * SHOTS_PER_WAFER * wafers_per_cassette  # 9,750 raw dies per customer
        kgd_e, kgd_m = raw_each * t["early_yield"], raw_each * t["mature_yield"]
        chips_e, chips_m = int(round(kgd_e * VOL_PACKAGING_YIELD)), int(round(kgd_m * VOL_PACKAGING_YIELD))
        mask_each = slx_mask_usd / n_cust
        fab_probe_each = (wafer_and_saw_lot + cfg.probe_setup_per_shuttle_usd) / n_cust + raw_each * cfg.probe_cost_per_die_tested_usd
        direct_e = mask_each + fab_probe_each + kgd_e * VOL_BACKEND_PER_INPUT_KGD_USD + PROD_LOT_SETUP_SHIP_USD
        direct_m = mask_each + fab_probe_each + kgd_m * VOL_BACKEND_PER_INPUT_KGD_USD + PROD_LOT_SETUP_SHIP_USD
        price = t["shared25_price_per_chip_usd"]
        rows.append(
            ProductionCassetteRow(
                rung="Rung 3: Shared 25w reticle",
                tier=key,
                label=f"Shared 25w ({n_cust}× {t['label'].split()[0]}, {copies_each} copies each)",
                customers_sharing_reticle=n_cust,
                copies_per_customer=copies_each,
                mask_nre_per_customer_usd=round(mask_each, 2),
                delivered_chips_per_customer_early=chips_e,
                delivered_chips_per_customer_mature=chips_m,
                direct_per_chip_early_usd=round(direct_e / chips_e, 2),
                direct_per_chip_mature_usd=round(direct_m / chips_m, 2),
                price_per_chip_usd=price,
                customer_order_total_mature_usd=round(chips_m * price, 0),
                fab_contribution_per_cassette_early_usd=round(n_cust * (chips_e * price - direct_e), 0),
                fab_contribution_per_cassette_mature_usd=round(n_cust * (chips_m * price - direct_m), 0),
            )
        )

    # Rung 4a & 4b: Dedicated Full-Reticle 25-wafer cassette (first run w/ $8,280 SLX masks, and $0-mask Bay 1 vault re-order)
    for key in ("full", "quarter"):
        t = TIERS[key]
        copies = CUSTOMER_TILES * t["copies_per_slot"]  # 60 full copies or 240 quarter copies
        raw_all = copies * SHOTS_PER_WAFER * wafers_per_cassette
        kgd_e, kgd_m = raw_all * t["early_yield"], raw_all * t["mature_yield"]
        chips_e, chips_m = int(round(kgd_e * VOL_PACKAGING_YIELD)), int(round(kgd_m * VOL_PACKAGING_YIELD))
        fab_probe = wafer_and_saw_lot + cfg.probe_setup_per_shuttle_usd + raw_all * cfg.probe_cost_per_die_tested_usd
        for is_reorder in (False, True):
            mask_cost = 0.0 if is_reorder else slx_mask_usd
            direct_e = mask_cost + fab_probe + kgd_e * VOL_BACKEND_PER_INPUT_KGD_USD + PROD_LOT_SETUP_SHIP_USD
            direct_m = mask_cost + fab_probe + kgd_m * VOL_BACKEND_PER_INPUT_KGD_USD + PROD_LOT_SETUP_SHIP_USD
            price = t["ded25_reorder_price_per_chip_usd"] if is_reorder else t["ded25_first_price_per_chip_usd"]
            kind_lbl = "Vault re-order ($0 masks)" if is_reorder else "First cassette (new SLX masks)"
            rows.append(
                ProductionCassetteRow(
                    rung="Rung 4: Dedicated 25w" + (" re-order" if is_reorder else " first run"),
                    tier=key,
                    label=f"Dedicated 25w {t['label'].split()[0]} ({copies} copies) — {kind_lbl}",
                    customers_sharing_reticle=1,
                    copies_per_customer=copies,
                    mask_nre_per_customer_usd=round(mask_cost, 2),
                    delivered_chips_per_customer_early=chips_e,
                    delivered_chips_per_customer_mature=chips_m,
                    direct_per_chip_early_usd=round(direct_e / chips_e, 2),
                    direct_per_chip_mature_usd=round(direct_m / chips_m, 2),
                    price_per_chip_usd=price,
                    customer_order_total_mature_usd=round(chips_m * price, 0),
                    fab_contribution_per_cassette_early_usd=round(chips_e * price - direct_e, 0),
                    fab_contribution_per_cassette_mature_usd=round(chips_m * price - direct_m, 0),
                )
            )

    # Rung 4c: High-volume consumer/toy bare-die KGD re-order on Quarter tile (240 copies x 26 x 25 = 156,000 raw dies!)
    tq = TIERS["quarter"]
    copies_q = CUSTOMER_TILES * tq["copies_per_slot"]  # 240
    raw_q = copies_q * SHOTS_PER_WAFER * wafers_per_cassette  # 156,000 raw dies
    kgd_qe, kgd_qm = raw_q * tq["early_yield"], raw_q * tq["mature_yield"]
    bare_e, bare_m = int(round(kgd_qe * BARE_VOL_YIELD)), int(round(kgd_qm * BARE_VOL_YIELD))
    fab_probe_q = wafer_and_saw_lot + cfg.probe_setup_per_shuttle_usd + raw_q * cfg.probe_cost_per_die_tested_usd
    direct_qe = fab_probe_q + kgd_qe * BARE_VOL_PICK_TRAY_PER_DIE_USD + PROD_LOT_SETUP_SHIP_USD
    direct_qm = fab_probe_q + kgd_qm * BARE_VOL_PICK_TRAY_PER_DIE_USD + PROD_LOT_SETUP_SHIP_USD
    bare_price = 0.65
    rows.append(
        ProductionCassetteRow(
            rung="Rung 4c: Bare KGD re-order",
            tier="quarter_bare",
            label="Dedicated 25w Quarter bare KGD (240 copies, consumer COB)",
            customers_sharing_reticle=1,
            copies_per_customer=copies_q,
            mask_nre_per_customer_usd=0.0,
            delivered_chips_per_customer_early=bare_e,
            delivered_chips_per_customer_mature=bare_m,
            direct_per_chip_early_usd=round(direct_qe / bare_e, 2),
            direct_per_chip_mature_usd=round(direct_qm / bare_m, 2),
            price_per_chip_usd=bare_price,
            customer_order_total_mature_usd=round(bare_m * bare_price, 0),
            fab_contribution_per_cassette_early_usd=round(bare_e * bare_price - direct_qe, 0),
            fab_contribution_per_cassette_mature_usd=round(bare_m * bare_price - direct_qm, 0),
        )
    )
    return rows


def simulate_mixed_line(
    bg_cassettes: tuple[int, ...] = (0, 24, 48, 72, 108, 144),
    proto_runs: int = 360,
    sim: dict[str, Any] = SIM,
) -> list[dict[str, Any]]:
    """Simulate 360 priority 5-wafer prototype shuttles/yr + N background 25-wafer production cassettes/yr."""
    pools = chosen()
    base_c = curve_case(5, proto_runs, pools)
    skip = base_c["menu"][0][1]
    n_plates, _ = new_plates_33v()

    todo: dict[Any, Any] = {(0, "proto"): (pools, base_c)}
    for n_bg in bg_cassettes:
        if n_bg == 0:
            continue
        tot = proto_runs + n_bg
        sh_5 = proto_runs / tot
        sh_25 = n_bg / tot
        for idx, kind in ((1, "proto"), (0, "prod25")):
            # Do not override wspm: Line.runs_per_hour = wspm / wafers_per_run / HOURS_PER_MONTH * extra_load
            # equals tot / 12 / HOURS_PER_MONTH * extra_load, the exact (360 + n_bg) total lot starts/year!
            c = curve_case(5, tot, pools, menu=[(sh_25, skip), (sh_5, skip)], sizes=[25, 5], first=(1,), show=idx)
            todo[(n_bg, kind)] = (pools, c)

    got = results(todo, **sim)
    out: list[dict[str, Any]] = []
    # Smart-probed 20-COB packaging adds ~2.0 net days outside the line (+3.0 d COB assembly minus ~1.0 d saved
    # by smart KGD probing 2.2 hrs/run instead of full-wafer 1.5 days; conservative full +3.0 d also reported).
    for n_bg in bg_cassettes:
        p = got[(n_bg, "proto")]
        bg = got[(n_bg, "prod25")] if n_bg > 0 else None
        # Suppose half of background 25w cassettes need new SLX masks and half are Bay 1 vault re-orders (at >56, capped or re-orders)
        new_sets_all_new = proto_runs + n_bg
        plates_if_all_new = new_sets_all_new * n_plates
        plates_if_half_reorders = (proto_runs + math.ceil(n_bg * 0.5)) * n_plates
        out.append({
            "bg_25w_cassettes_per_year": n_bg,
            "total_wafers_per_year": proto_runs * 5 + n_bg * 25,
            "proto_5w_bare_days": {"mean": round(p["mean"], 1), "p90": round(p["p90"], 1)},
            "proto_5w_20cob_smart_days": {"mean": round(p["mean"] + 2.0, 1), "p90": round(p["p90"] + 2.0, 1)},
            "proto_5w_20cob_plus3d_days": {"mean": round(p["mean"] + 3.0, 1), "p90": round(p["p90"] + 3.0, 1)},
            "bg_25w_packaged_days": (
                {"mean": round(bg["mean"] + 3.0, 1), "p90": round(bg["p90"] + 3.0, 1)} if bg else None
            ),
            "slx_plates_all_new": plates_if_all_new,
            "slx_plates_half_reorders": plates_if_half_reorders,
            "fits_one_slx_half_reorders": plates_if_half_reorders <= SLX_MAX_PLATES_24X7,
        })
    return out


def fab_cost_baselines() -> dict[str, list[float]]:
    """Annual running cost ranges [low, high] for the 85-tool fab in SE Asia and Pocatello, ID."""
    b_today = main_plan(speedup=1.0)
    b_ai = main_plan(ai=True)
    bf_cfg = load_brownfield()
    ut_cfg = json.loads(used_tool_fab.DEFAULT_PATH.read_text(encoding="utf-8"))
    base_b = used_tool_fab.base_plan()
    poc_today = eval_brownfield(bf_cfg, ut_cfg, base_b, "pocatello_id", speedup=1.0)
    poc_ai = eval_brownfield(bf_cfg, ut_cfg, base_b, "pocatello_id", speedup=used_tool_fab.ai_speedup(ut_cfg))
    return {
        "sea_today": [round(running_cost(b_today, "Southeast Asia", e), 0) for e in ("low", "high")],
        "sea_with_ai": [round(running_cost(b_ai, "Southeast Asia", e), 0) for e in ("low", "high")],
        "pocatello_today": [round(x, 0) for x in poc_today.net_annual_usd],
        "pocatello_with_ai": [round(x, 0) for x in poc_ai.net_annual_usd],
    }


def evaluate_fab_profitability() -> tuple[dict[str, list[float]], list[ProfitabilityScenario]]:
    """Evaluate annual revenue, direct cost, net contribution, and operating surplus/gap across 6 stages/mixes."""
    baselines = fab_cost_baselines()
    n_plates, slx_mask_usd = new_plates_33v()
    cfg = CostConfig()
    # Fixed direct cost of running one 5-wafer shuttle before per-slot back-end probe/COB work
    # (18 SLX plates $8,280 + $1,500 intake MDP + 5 wafers * ($450 fab + $45 saw) + $1,800 probe setup = $14,055)
    shuttle_front_fixed_usd = (
        slx_mask_usd
        + cfg.intake_mdp_fixed_per_shuttle_usd
        + 5 * (cfg.wafer_marginal_cost_usd + cfg.saw_dicing_per_wafer_usd)
        + cfg.probe_setup_per_shuttle_usd
    )

    infill_by_tier = {r.tier: r for r in infill_economics(5)}
    prod_rows = production_cassette_economics(25)
    shared_full = next(r for r in prod_rows if r.rung.startswith("Rung 3") and r.tier == "full")
    shared_half = next(r for r in prod_rows if r.rung.startswith("Rung 3") and r.tier == "half")
    ded_first = next(r for r in prod_rows if r.rung == "Rung 4: Dedicated 25w first run" and r.tier == "full")
    ded_reord = next(r for r in prod_rows if r.rung == "Rung 4: Dedicated 25w re-order" and r.tier == "full")
    bare_reord = next(r for r in prod_rows if r.tier == "quarter_bare")

    # Blended Rung 2 infill slot (mature yield: 40% Full, 35% Half, 25% Quarter across sold infill slots)
    infill_weights = {"full": 0.40, "half": 0.35, "quarter": 0.25}

    def proto_slot_var_cost_and_rev(mix_shares: dict[str, float], yield_stage: str) -> tuple[float, float]:
        """Revenue and per-slot variable cost (intake + smart probe + 20 COB + ship) per paid full-slot equivalent."""
        rev_per_full_slot = 0.0
        var_per_full_slot = 0.0
        for key, share in mix_shares.items():
            if key == "small":
                # 40 small $100 designs per full tile, 1 COB + demo board each
                y = TIERS["full"]["early_yield"] if yield_stage == "early" else TIERS["full"]["mature_yield"]
                o5 = offer(5, n_plates)
                s_cfg = o5["small"]
                probed = math.ceil(40 / y)
                cob_u = (cfg.cob_module_per_unit_usd + cfg.cob_module_test_per_unit_usd) / cfg.cob_assembly_yield
                per_d_var = cob_u + s_cfg["checks_usd"] + s_cfg["breakout_board_usd"] + s_cfg["demo_board_usd"] + s_cfg["postage_usd"]
                var_slot = cfg.intake_mdp_per_paid_tile_usd + probed * cfg.probe_cost_per_die_tested_usd + 40 * per_d_var
                rev_per_full_slot += share * (40 * 100.0)
                var_per_full_slot += share * var_slot
            else:
                t = TIERS[key]
                mult = t["copies_per_slot"]
                y = t["early_yield"] if yield_stage == "early" else t["mature_yield"]
                kgd_needed = math.ceil(20 / cfg.cob_assembly_yield)
                probed = min(5 * SHOTS_PER_WAFER, math.ceil(kgd_needed / y))
                per_design_var = (
                    cfg.intake_mdp_per_paid_tile_usd / mult
                    + probed * cfg.probe_cost_per_die_tested_usd
                    + cfg.cob_setup_and_ship_per_slot_usd
                    + kgd_needed * (cfg.cob_module_per_unit_usd + cfg.cob_module_test_per_unit_usd)
                )
                rev_per_full_slot += share * (mult * t["proto_price_usd"])
                var_per_full_slot += share * (mult * per_design_var)
        return rev_per_full_slot, var_per_full_slot

    # Two reticle area mixes:
    # 1. Access-heavy nonprofit mix: 40% Full ($2,500), 30% Half ($1,250), 20% Quarter ($500), 10% Small ($100)
    access_mix = {"full": 0.40, "half": 0.30, "quarter": 0.20, "small": 0.10}
    # 2. Startup-led mix: 65% Full ($2,500), 25% Half ($1,250), 10% Quarter ($500)
    startup_mix = {"full": 0.65, "half": 0.25, "quarter": 0.10}

    specs = [
        {
            "key": "y1_ramp_120",
            "label": "Stage 1: Early ramp (120 runs/yr, 40% fill, access mix + early infill)",
            "runs": 120,
            "fill": 0.40,
            "mix": access_mix,
            "stage": "early",
            "infill_sell_share": 0.25,  # 25% of spare non-experiment slots sold to early infill graduates
            "bg_shared": 6,
            "bg_ded_first": 0,
            "bg_ded_reord": 0,
        },
        {
            "key": "y3_mid_240",
            "label": "Stage 2: Mid ramp (240 runs/yr, 55% fill, access mix + infill + 24 bg cassettes)",
            "runs": 240,
            "fill": 0.55,
            "mix": access_mix,
            "stage": "mature",
            "infill_sell_share": 0.50,
            "bg_shared": 16,
            "bg_ded_first": 4,
            "bg_ded_reord": 4,
        },
        {
            "key": "steady_360_proto_only",
            "label": "Stage 3a: Full 360 runs/yr, 70% fill — Prototypes ONLY (access mix, $0 prod)",
            "runs": 360,
            "fill": 0.70,
            "mix": access_mix,
            "stage": "mature",
            "infill_sell_share": 0.0,
            "bg_shared": 0,
            "bg_ded_first": 0,
            "bg_ded_reord": 0,
        },
        {
            "key": "steady_360_access_ladder",
            "label": "Stage 3b: Full 360 runs/yr, 70% fill — Access mix + Infill + 48 bg cassettes",
            "runs": 360,
            "fill": 0.70,
            "mix": access_mix,
            "stage": "mature",
            "infill_sell_share": 0.75,  # 9 of 12 daily non-experiment spare slots sold to infill
            "bg_shared": 24,
            "bg_ded_first": 12,
            "bg_ded_reord": 12,
        },
        {
            "key": "steady_360_startup_ladder",
            "label": "Stage 3c: Full 360 runs/yr, 70% fill — Startup mix + Infill + 72 bg cassettes",
            "runs": 360,
            "fill": 0.70,
            "mix": startup_mix,
            "stage": "mature",
            "infill_sell_share": 0.85,  # ~10.2 of 12 daily non-experiment spare slots sold to infill
            "bg_shared": 32,
            "bg_ded_first": 16,
            "bg_ded_reord": 24,
            "bg_bare_reord": 0,
        },
        {
            "key": "steady_360_max_single_slx",
            "label": "Stage 3d: Full 360 runs/yr, 70% fill — Startup mix + Infill + 108 bg cassettes (1-SLX max)",
            "runs": 360,
            "fill": 0.70,
            "mix": startup_mix,
            "stage": "mature",
            "infill_sell_share": 0.90,  # ~10.8 of 12 daily non-experiment spare slots sold to infill
            "bg_shared": 32,
            "bg_ded_first": 16,
            "bg_ded_reord": 24,
            "bg_bare_reord": 36,  # Bay 1 N2-vault consumer bare-KGD re-orders (0 new SLX plates)
        },
    ]

    scenarios: list[ProfitabilityScenario] = []
    for sp in specs:
        runs = sp["runs"]
        fill = sp["fill"]
        paid_per_run = CUSTOMER_TILES * fill
        spare_per_run = max(0.0, CUSTOMER_TILES - paid_per_run)
        exp_per_run = min(MIN_EXPERIMENT_SLOTS, int(spare_per_run))
        avail_infill_per_run = max(0.0, spare_per_run - exp_per_run)
        infill_sold_per_run = avail_infill_per_run * sp["infill_sell_share"]

        paid_slots_yr = runs * paid_per_run
        exp_slots_yr = runs * exp_per_run
        infill_slots_yr = runs * infill_sold_per_run

        rev_slot, var_slot = proto_slot_var_cost_and_rev(sp["mix"], sp["stage"])
        proto_rev = paid_slots_yr * rev_slot
        # All 5-wafer shuttle front-end mask/wafer/setup costs + experiment metrology ($250/exp slot)
        proto_front_all = runs * shuttle_front_fixed_usd + exp_slots_yr * cfg.exp_tile_metrology_usd
        proto_direct = proto_front_all + paid_slots_yr * var_slot
        proto_contrib = proto_rev - proto_direct

        # Production Rung 2: daily 5w infill
        use_early = sp["stage"] == "early"
        inf_rev_slot = sum(
            w * (
                (infill_by_tier[k].chips_per_full_slot_early if use_early else infill_by_tier[k].chips_per_full_slot_mature)
                * infill_by_tier[k].price_per_chip_usd
            )
            for k, w in infill_weights.items()
        )
        inf_net_slot = sum(
            w * (
                infill_by_tier[k].net_contribution_per_full_slot_early_usd
                if use_early
                else infill_by_tier[k].net_contribution_per_full_slot_mature_usd
            )
            for k, w in infill_weights.items()
        )
        inf_dir_slot = inf_rev_slot - inf_net_slot
        infill_rev = infill_slots_yr * inf_rev_slot
        infill_dir = infill_slots_yr * inf_dir_slot

        # Production Rungs 3 & 4: background 25-wafer cassettes (50/50 Full & Half on Rung 3 shared reticles)
        sh_c = sp["bg_shared"]
        df_c = sp["bg_ded_first"]
        dr_c = sp["bg_ded_reord"] + sp.get("bg_bare_reord", 0)
        dr_full_c = sp["bg_ded_reord"]
        dr_bare_c = sp.get("bg_bare_reord", 0)

        def cass_rev_net(row: ProductionCassetteRow) -> tuple[float, float]:
            chips = row.delivered_chips_per_customer_early if use_early else row.delivered_chips_per_customer_mature
            rev = row.customers_sharing_reticle * chips * row.price_per_chip_usd
            net = row.fab_contribution_per_cassette_early_usd if use_early else row.fab_contribution_per_cassette_mature_usd
            return rev, net

        r_sh_f, n_sh_f = cass_rev_net(shared_full)
        r_sh_h, n_sh_h = cass_rev_net(shared_half)
        r_df, n_df = cass_rev_net(ded_first)
        r_dr, n_dr = cass_rev_net(ded_reord)
        r_br, n_br = cass_rev_net(bare_reord)

        bg_rev = sh_c * 0.5 * (r_sh_f + r_sh_h) + df_c * r_df + dr_full_c * r_dr + dr_bare_c * r_br
        bg_net = sh_c * 0.5 * (n_sh_f + n_sh_h) + df_c * n_df + dr_full_c * n_dr + dr_bare_c * n_br
        bg_dir = bg_rev - bg_net

        prod_rev = infill_rev + bg_rev
        prod_dir = infill_dir + bg_dir
        prod_contrib = prod_rev - prod_dir

        tot_rev = proto_rev + prod_rev
        tot_contrib = proto_contrib + prod_contrib

        slx_plates = (runs + sh_c + df_c) * n_plates  # vault re-orders (dr_c) write 0 new plates!
        tot_wafers = runs * 5 + (sh_c + df_c + dr_c) * 25

        # Surplus (+) or required annual public support (-) against [low_cost, high_cost]:
        # [tot_contrib - low_cost, tot_contrib - high_cost]
        surplus_vs = {
            b_key: [round(tot_contrib - b_pair[0], 0), round(tot_contrib - b_pair[1], 0)]
            for b_key, b_pair in baselines.items()
        }

        scenarios.append(
            ProfitabilityScenario(
                key=sp["key"],
                label=sp["label"],
                proto_runs_per_year=runs,
                proto_fill_rate=fill,
                paid_full_slot_equiv_per_year=round(paid_slots_yr, 1),
                open_experiment_full_slots_per_year=exp_slots_yr,
                infill_full_slots_sold_per_year=round(infill_slots_yr, 1),
                bg_shared25_cassettes_per_year=sh_c,
                bg_ded25_first_cassettes_per_year=df_c,
                bg_ded25_reorder_cassettes_per_year=dr_c,
                slx_plates_per_year=slx_plates,
                within_single_slx_writer=slx_plates <= SLX_MAX_PLATES_24X7,
                total_wafers_per_year=tot_wafers,
                proto_revenue_usd=round(proto_rev, 0),
                proto_direct_cost_usd=round(proto_direct, 0),
                proto_contribution_usd=round(proto_contrib, 0),
                production_revenue_usd=round(prod_rev, 0),
                production_direct_cost_usd=round(prod_dir, 0),
                production_contribution_usd=round(prod_contrib, 0),
                empty_shuttle_unrecovered_usd=0.0,
                total_revenue_usd=round(tot_rev, 0),
                total_net_contribution_usd=round(tot_contrib, 0),
                surplus_or_gap_vs_baselines_usd=surplus_vs,
            )
        )
    return baselines, scenarios


def build_report(sim: dict[str, Any] = SIM) -> dict[str, Any]:
    n_plates, slx_mask_usd = new_plates_33v()
    protos = prototype_options()
    infill = infill_economics()
    cassettes = production_cassette_economics()
    queue = simulate_mixed_line(sim=sim)
    baselines, scenarios = evaluate_fab_profitability()
    return {
        "slx_budget": {
            "new_plates_per_33v_mask_set": n_plates,
            "marginal_slx_mask_set_usd": round(slx_mask_usd, 2),
            "single_slx_24x7_plate_limit": SLX_MAX_PLATES_24X7,
            "plates_used_by_360_proto_runs": 360 * n_plates,
            "spare_plates_for_new_prod_reticles": SLX_MAX_PLATES_24X7 - 360 * n_plates,
            "max_new_prod_reticles_on_one_slx": (SLX_MAX_PLATES_24X7 - 360 * n_plates) // n_plates,
        },
        "rung1_prototypes": [asdict(r) for r in protos],
        "rung2_daily_infill": [asdict(r) for r in infill],
        "rung3_and_4_cassettes": [asdict(r) for r in cassettes],
        "mixed_queue_turnaround": queue,
        "fab_annual_cost_baselines_usd": baselines,
        "fab_profitability_scenarios": [asdict(s) for s in scenarios],
    }


def fmt_signed_m(val: float) -> str:
    sign = "+" if val >= 0 else "−"
    return f"{sign}${abs(val) / 1e6:.1f}M"


def print_report(rep: dict[str, Any]) -> None:
    sb = rep["slx_budget"]
    print("=== 1. Rung 1 — Priority 5-Wafer / 20-Castellated-COB Prototyping vs. 10-Wafer Options (70% Fill) ===")
    print(f"{'Prototype offer':<54}{'Units':>7}{'Avail KGD':>11}{'Probe/run':>11}{'Direct':>9}{'Price':>9}{'Net/full slot':>15}")
    for r in rep["rung1_prototypes"]:
        print(
            f"{r['label']:<54}{r['delivered_units']:>7}{r['available_kgd']:>11}"
            f"{r['prober_hours_per_run']:>9.1f} h"
            f"{'$' + format(r['direct_cost_usd'], ',.0f'):>9}"
            f"{'$' + format(r['price_usd'], ',.0f'):>9}"
            f"{'+$' + format(r['contribution_per_full_slot_usd'], ',.0f'):>15}"
        )

    print("\n=== 2. Rung 2 — Daily 5-Wafer Shuttle Infill ($0 Mask NRE, $0 Extra Wafers) ===")
    print(f"{'Tier':<28}{'Copies':>7}{'Chips/full slot (early->mat)':>30}{'Slots/1k':>10}{'Direct/chip':>15}{'Price':>8}{'Net/full slot':>18}")
    for r in rep["rung2_daily_infill"]:
        ch_s = f"{r['chips_per_full_slot_early']} -> {r['chips_per_full_slot_mature']}"
        dc_s = f"${r['direct_per_chip_early_usd']:.2f}->${r['direct_per_chip_mature_usd']:.2f}"
        nt_s = f"+${r['net_contribution_per_full_slot_early_usd']:,.0f}->+${r['net_contribution_per_full_slot_mature_usd']:,.0f}"
        print(
            f"{r['label']:<28}{r['copies_per_full_slot']:>6}x{ch_s:>30}"
            f"{r['full_slots_for_1000_chips_mature']:>10.1f}{dc_s:>15}"
            f"{'$' + format(r['price_per_chip_usd'], '.2f'):>8}{nt_s:>18}"
        )

    print("\n=== 3. Rungs 3 & 4 — Background 25-Wafer Shared & Dedicated Production Cassettes ===")
    print(f"{'Production option':<58}{'Mask/cust':>11}{'Chips/cust (mat)':>18}{'Direct (mat)':>14}{'Price':>8}{'Fab net/cass':>15}")
    for r in rep["rung3_and_4_cassettes"]:
        print(
            f"{r['label']:<58}"
            f"{'$' + format(r['mask_nre_per_customer_usd'], ',.0f'):>11}"
            f"{r['delivered_chips_per_customer_mature']:>18,}"
            f"{'$' + format(r['direct_per_chip_mature_usd'], '.2f'):>14}"
            f"{'$' + format(r['price_per_chip_usd'], '.2f'):>8}"
            f"{'+$' + format(r['fab_contribution_per_cassette_mature_usd'], ',.0f'):>15}"
        )

    print(
        f"\n=== 4. Mixed-Queue Turnaround: 360 Priority 5w Prototypes + Background 25w Cassettes (85 Tools) ===\n"
        f"Bay 0 single SLX mask-writer budget: 360 x {sb['new_plates_per_33v_mask_set']} = "
        f"{sb['plates_used_by_360_proto_runs']:,} proto plates/yr -> "
        f"{sb['spare_plates_for_new_prod_reticles']:,} spare plates/yr "
        f"({sb['max_new_prod_reticles_on_one_slx']} new 18-plate prod reticles/yr; Bay 1 N2-vault re-orders use 0 plates)."
    )
    print(f"{'Bg 25w/yr':>10}{'Wafers/yr':>11}{'5w bare (avg/p90)':>20}{'5w 20-COB smart':>19}{'25w pkg (avg/p90)':>21}{'SLX plates (50% reord)':>24}")
    for q in rep["mixed_queue_turnaround"]:
        b5 = f"{q['proto_5w_bare_days']['mean']} / {q['proto_5w_bare_days']['p90']} d"
        c5 = f"{q['proto_5w_20cob_smart_days']['mean']} / {q['proto_5w_20cob_smart_days']['p90']} d"
        bg = (
            f"{q['bg_25w_packaged_days']['mean']} / {q['bg_25w_packaged_days']['p90']} d"
            if q["bg_25w_packaged_days"]
            else "—"
        )
        ok = "OK" if q["fits_one_slx_half_reorders"] else ">1 SLX"
        pl = f"{q['slx_plates_half_reorders']:,} ({ok})"
        print(f"{q['bg_25w_cassettes_per_year']:>10}{q['total_wafers_per_year']:>11,}{b5:>20}{c5:>19}{bg:>21}{pl:>24}")

    b = rep["fab_annual_cost_baselines_usd"]
    print(
        f"\n=== 5. Annual Fab Revenue, Net Contribution & Operating Break-Even ($M/yr) ===\n"
        f"85-tool annual running cost floors: SE Asia today ${b['sea_today'][0]/1e6:.1f}–{b['sea_today'][1]/1e6:.1f}M | "
        f"SE Asia with AI ${b['sea_with_ai'][0]/1e6:.1f}–{b['sea_with_ai'][1]/1e6:.1f}M | "
        f"Pocatello today ${b['pocatello_today'][0]/1e6:.1f}–{b['pocatello_today'][1]/1e6:.1f}M | "
        f"Pocatello with AI ${b['pocatello_with_ai'][0]/1e6:.1f}–{b['pocatello_with_ai'][1]/1e6:.1f}M"
    )
    print(
        f"{'Operating scenario':<56}{'Rev':>8}{'Proto net':>11}{'Prod net':>10}{'Total net':>11}"
        f"{'vs SEA w/ AI':>20}{'vs SEA today':>20}{'vs Poc w/ AI':>20}"
    )
    for s in rep["fab_profitability_scenarios"]:
        sv = s["surplus_or_gap_vs_baselines_usd"]
        s_ai = f"{fmt_signed_m(sv['sea_with_ai'][0])} / {fmt_signed_m(sv['sea_with_ai'][1])}"
        s_td = f"{fmt_signed_m(sv['sea_today'][0])} / {fmt_signed_m(sv['sea_today'][1])}"
        p_ai = f"{fmt_signed_m(sv['pocatello_with_ai'][0])} / {fmt_signed_m(sv['pocatello_with_ai'][1])}"
        print(
            f"{s['label'][:55]:<56}"
            f"{'$' + format(s['total_revenue_usd']/1e6, '.1f') + 'M':>8}"
            f"{'$' + format(s['proto_contribution_usd']/1e6, '.1f') + 'M':>11}"
            f"{'$' + format(s['production_contribution_usd']/1e6, '.1f') + 'M':>10}"
            f"{'$' + format(s['total_net_contribution_usd']/1e6, '.1f') + 'M':>11}"
            f"{s_ai:>20}{s_td:>20}{p_ai:>20}"
        )


def main() -> int:
    parser = argparse.ArgumentParser(description="Four-rung 5w/20-COB product ladder & 85-tool fab profitability model.")
    parser.add_argument("--reps", type=int, default=SIM["reps"], help="simulation replications (default: 12)")
    parser.add_argument("--json", action="store_true", dest="as_json", help="emit structured JSON")
    args = parser.parse_args()
    rep = build_report(sim={**SIM, "reps": args.reps})
    if args.as_json:
        print(json.dumps(rep, indent=2))
        return 0
    print_report(rep)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

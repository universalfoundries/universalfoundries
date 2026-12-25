#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
"""Complete end-to-end cost-per-die model for <30-day, 25-wafer, 3.48 mm QFN-48 MPW runs.

Breaks down every cost bucket from GDS intake to tested, QFN-48 packaged silicon
in the customer's hand (~26 days with captive Mycronic SLX mask shop):
1. Automated intake, open-PDK DRC/LVS & MDP fracturing
2. Photomask production (20 custom plates w/ frozen layers + blank reclamation)
3. Front-end 25-wafer full-cassette hot-lot processing (+ 2nd cassette if yield < qty floor)
4. Automated universal-padring wafer probing & KGD sorting
5. Mechanical diamond-blade wafer saw singulation
6. Zero-NRE QFN-48 (7x7 mm, 0.5 mm pitch) assembly, wire-bond, mold, mark, final test & shipping
7. Allocated captive mask-shop & fab fixed OpEx across three operating structures:
   - Hybrid Anchor-WSA Fab (MPW pays pro-rata capacity share)
   - Standalone Overseas Lean 5k WSPM Fab ($28M/yr fixed)
   - Standalone US Lean 5k WSPM Fab ($65M/yr fixed)
"""

from __future__ import annotations

import argparse
import json
import math
from dataclasses import asdict, dataclass, replace


@dataclass(frozen=True)
class CostConfig:
    # Standardized 3.48 x 3.48 mm tile on 26x33 mm scanner (or 22x22 stepper)
    fleet: str = "scanner_26x33"
    total_tiles_per_reticle: int = 63
    pcm_tiles: int = 3
    shots_per_200mm_wafer: int = 26
    wafers_per_cassette: int = 25
    paid_fill_rate: float = 0.70

    # Front-end direct shuttle costs (USD)
    intake_mdp_fixed_per_shuttle_usd: float = 1500.0
    intake_mdp_per_paid_tile_usd: float = 100.0
    mask_cost_per_shuttle_usd: float = 9200.0  # In-house SLX, 20 custom plates w/ reclaim
    wafer_marginal_cost_usd: float = 450.0  # 25w = $11,250 / cassette
    exp_tile_metrology_usd: float = 250.0

    # Automated wafer probe & mechanical dicing (USD)
    probe_setup_per_shuttle_usd: float = 1800.0
    probe_cost_per_die_tested_usd: float = 0.08  # amortized $12k universal cantilever card + prober time
    saw_dicing_per_wafer_usd: float = 45.0  # 25w = $1,125 / cassette

    # Zero-NRE automated QFN-48 (7x7 mm, 0.50 mm pitch) packaging & final test (USD)
    qfn_job_setup_and_ship_per_slot_usd: float = 165.0  # job load, laser mark string, ESD tray, express ship
    qfn_leadframe_per_die_usd: float = 0.25
    qfn_die_attach_and_wirebond_per_die_usd: float = 0.55
    qfn_mold_trim_mark_per_die_usd: float = 0.35
    qfn_final_test_and_inspect_per_die_usd: float = 0.65
    packaging_yield: float = 0.95  # 5% back-end assembly/test loss

    # Alternative fulfilment (v2 reviewer challenge, see docs/v2-disagreement-map.md).
    # PLACEHOLDERS: no vendor quote behind any of these yet.
    bare_die_setup_and_ship_per_slot_usd: float = 120.0  # job load, gel/waffle packs, express ship
    bare_die_pick_and_tray_per_die_usd: float = 0.06  # die sorter pick into waffle pack / tape
    bare_die_handling_yield: float = 0.99
    # WLCSP with one fixed bump map: frozen RDL/UBM/ball-drop masks, cost is per wafer and
    # shared by every paid tile. Excludes the capital cost of a bumping line (not priced).
    wlcsp_rdl_bump_per_wafer_usd: float = 110.0
    wlcsp_tape_reel_per_die_usd: float = 0.05
    wlcsp_setup_and_ship_per_slot_usd: float = 165.0
    wlcsp_handling_yield: float = 0.98
    # Chip-on-board on a castellated 0.1" carrier (40-pin, breadboard-compatible). The $1.50 is a
    # reviewer-reported chip-on-board price; it may not cover the board, flash or ESD parts.
    cob_module_per_unit_usd: float = 1.50
    cob_module_test_per_unit_usd: float = 0.10  # socket test through the module's own pins
    cob_setup_and_ship_per_slot_usd: float = 165.0
    cob_assembly_yield: float = 0.97

    # Fixed OpEx pools (USD/yr)
    slx_fixed_1shift_usd: float = 2_700_000.0  # up to 1,850 plates/yr (~92 shuttles/yr)
    slx_fixed_24x7_usd: float = 3_370_000.0  # up to 7,500 plates/yr (~375 shuttles/yr)
    slx_fixed_2tool_usd: float = 6_200_000.0  # >375 shuttles/yr
    custom_plates_per_shuttle: int = 20

    overseas_5k_fab_fixed_usd: float = 28_000_000.0
    us_5k_fab_fixed_usd: float = 65_000_000.0
    hybrid_anchor_fab_fixed_per_wafer_usd: float = 550.0  # pro-rata fixed overhead per MPW wafer in 20k WSPM anchor fab


STEPPER_22X22_OVERRIDES = {
    "fleet": "stepper_22x22",
    "total_tiles_per_reticle": 36,
    "pcm_tiles": 2,
    "shots_per_200mm_wafer": 52,
}


@dataclass(frozen=True)
class DieCostBreakdown:
    fleet: str
    order_qty_chips: int
    raw_yield: float
    shuttles_per_year: int
    paid_tiles_per_shuttle: int
    exp_tiles_per_shuttle: int
    cassettes_needed: int
    wafers_run: int
    available_kgd_per_tile: int
    # Per-slot direct cost buckets (USD)
    slot_masks_and_mdp_usd: float
    slot_wafer_fab_usd: float
    slot_exp_subsidy_usd: float
    slot_probe_and_saw_usd: float
    slot_qfn_packaging_and_ship_usd: float
    slot_direct_total_usd: float
    direct_cost_per_die_usd: float
    # Fixed OpEx allocations per slot (USD)
    slot_mask_shop_fixed_usd: float
    slot_hybrid_fab_fixed_usd: float
    slot_overseas_standalone_fixed_usd: float
    slot_us_standalone_fixed_usd: float
    # Fully loaded cost per delivered, tested QFN-48 die (USD)
    loaded_per_die_hybrid_anchor_usd: float
    loaded_per_die_overseas_standalone_usd: float
    loaded_per_die_us_standalone_usd: float
    # Fulfilment and test option (defaults reproduce the v1 baseline)
    fulfillment: str = "qfn48"
    foundry_test: bool = True
    units_shipped: int = 0  # equals order_qty_chips when foundry_test is True
    tile_fraction: float = 1.0


FULFILLMENTS = ("qfn48", "bare_die", "wlcsp", "cob_module")
TILE_FRACTIONS = (1.0, 0.5, 0.25)


def compute_cost_per_die(
    order_qty_chips: int,
    raw_yield: float,
    shuttles_per_year: int = 250,
    cfg: CostConfig = CostConfig(),
    fulfillment: str = "qfn48",
    foundry_test: bool = True,
    tile_fraction: float = 1.0,
) -> DieCostBreakdown:
    """Cost of an order that yields `order_qty_chips` working chips.

    fulfillment: "qfn48" (v1 baseline), "bare_die" (sawn dies in waffle packs) or "wlcsp"
    (wafer-level chip-scale package on one fixed bump map).

    foundry_test=True is the v1 flow: wafer probe, ship only known-good parts. With
    foundry_test=False the foundry neither probes nor final-tests; it ships enough untested
    parts that `order_qty_chips` of them are expected to work (see `units_shipped`), and the
    customer finds the dead ones at board test. Costs are per expected working chip either way.

    tile_fraction: 1.0, 0.5 or 0.25 of the standard tile, on integer subdivisions of the step
    pitch (see die_size_trade.evaluate_subtiles). The whole shuttle is treated as that size:
    slots per reticle scale by 1/fraction and the same paid-fill rate is assumed, so this is
    only as good as the demand for the extra slots. `raw_yield` is not adjusted for die area;
    pass the yield for the size you are pricing.
    """
    if order_qty_chips <= 0:
        raise ValueError("order_qty_chips must be positive")
    if not (0.01 <= raw_yield <= 1.0):
        raise ValueError("raw_yield must be in [0.01, 1.0]")
    if fulfillment not in FULFILLMENTS:
        raise ValueError(f"fulfillment must be one of {FULFILLMENTS}")
    if tile_fraction not in TILE_FRACTIONS:
        raise ValueError(f"tile_fraction must be one of {TILE_FRACTIONS}")
    if tile_fraction != 1.0:
        split = round(1.0 / tile_fraction)
        cfg = replace(
            cfg,
            total_tiles_per_reticle=cfg.total_tiles_per_reticle * split,
            pcm_tiles=cfg.pcm_tiles * split,
            exp_tile_metrology_usd=cfg.exp_tile_metrology_usd * tile_fraction,
        )

    allocatable = cfg.total_tiles_per_reticle - cfg.pcm_tiles
    paid_tiles = max(1, round(allocatable * cfg.paid_fill_rate))
    exp_tiles = allocatable - paid_tiles + cfg.pcm_tiles

    back_end_yield = {
        "qfn48": cfg.packaging_yield,
        "bare_die": cfg.bare_die_handling_yield,
        "wlcsp": cfg.wlcsp_handling_yield,
        "cob_module": cfg.cob_assembly_yield,
    }[fulfillment]

    # Need enough KGD to survive back-end packaging/handling yield (95% for QFN-48)
    kgd_needed = math.ceil(order_qty_chips / back_end_yield)
    # Dies that go into the back end: only KGD when probed, every die drawn when not.
    dies_into_back_end = kgd_needed if foundry_test else math.ceil(kgd_needed / raw_yield)
    units_shipped = order_qty_chips if foundry_test else math.ceil(order_qty_chips / raw_yield)
    kgd_per_cassette = cfg.shots_per_200mm_wafer * cfg.wafers_per_cassette * raw_yield
    cassettes_needed = max(1, math.ceil(kgd_needed / kgd_per_cassette))
    wafers_run = cassettes_needed * cfg.wafers_per_cassette
    available_kgd = int(round(cassettes_needed * kgd_per_cassette))

    # 1. Masks & Automated Intake/MDP
    slot_masks_mdp = (
        (cfg.mask_cost_per_shuttle_usd + cfg.intake_mdp_fixed_per_shuttle_usd) / paid_tiles
        + cfg.intake_mdp_per_paid_tile_usd
    )

    # 2. Front-end wafer processing (25w per cassette)
    slot_wafer_fab = (wafers_run * cfg.wafer_marginal_cost_usd) / paid_tiles

    # 3. Unsold self-improvement experiment metrology carried by shuttle
    slot_exp_subsidy = (exp_tiles * cfg.exp_tile_metrology_usd) / paid_tiles

    # 4. Smart KGD probing (probe until kgd_needed found, capped at raw dies run) + mechanical blade saw
    raw_dies_per_tile = wafers_run * cfg.shots_per_200mm_wafer
    dies_probed_per_tile = min(raw_dies_per_tile, math.ceil(kgd_needed / raw_yield))
    slot_probe_saw = (wafers_run * cfg.saw_dicing_per_wafer_usd) / paid_tiles
    if foundry_test:
        slot_probe_saw += (
            cfg.probe_setup_per_shuttle_usd / paid_tiles
            + dies_probed_per_tile * cfg.probe_cost_per_die_tested_usd
        )

    # 5. Back-end fulfilment & shipping (zero-NRE QFN-48 by default)
    if fulfillment == "qfn48":
        var_per_die = (
            cfg.qfn_leadframe_per_die_usd
            + cfg.qfn_die_attach_and_wirebond_per_die_usd
            + cfg.qfn_mold_trim_mark_per_die_usd
            + (cfg.qfn_final_test_and_inspect_per_die_usd if foundry_test else 0.0)
        )
        slot_qfn_pack = cfg.qfn_job_setup_and_ship_per_slot_usd + dies_into_back_end * var_per_die
    elif fulfillment == "bare_die":
        slot_qfn_pack = (
            cfg.bare_die_setup_and_ship_per_slot_usd
            + dies_into_back_end * cfg.bare_die_pick_and_tray_per_die_usd
        )
    elif fulfillment == "cob_module":
        slot_qfn_pack = cfg.cob_setup_and_ship_per_slot_usd + dies_into_back_end * (
            cfg.cob_module_per_unit_usd + (cfg.cob_module_test_per_unit_usd if foundry_test else 0.0)
        )
    else:  # wlcsp: bumping is a wafer-level step shared by every paid tile
        slot_qfn_pack = (
            cfg.wlcsp_setup_and_ship_per_slot_usd
            + (wafers_run * cfg.wlcsp_rdl_bump_per_wafer_usd) / paid_tiles
            + dies_into_back_end * cfg.wlcsp_tape_reel_per_die_usd
        )

    slot_direct_total = (
        slot_masks_mdp + slot_wafer_fab + slot_exp_subsidy + slot_probe_saw + slot_qfn_pack
    )
    direct_per_die = slot_direct_total / order_qty_chips

    # 6. Fixed OpEx allocations per paid slot
    annual_plates = shuttles_per_year * cfg.custom_plates_per_shuttle
    if annual_plates <= 1850:
        mask_shop_fixed = cfg.slx_fixed_1shift_usd
    elif annual_plates <= 7500:
        mask_shop_fixed = cfg.slx_fixed_24x7_usd
    else:
        mask_shop_fixed = cfg.slx_fixed_2tool_usd

    annual_paid_slots = shuttles_per_year * paid_tiles
    slot_mask_fixed = mask_shop_fixed / annual_paid_slots
    slot_hybrid_fab_fixed = (wafers_run * cfg.hybrid_anchor_fab_fixed_per_wafer_usd) / paid_tiles
    slot_overseas_fixed = cfg.overseas_5k_fab_fixed_usd / annual_paid_slots
    slot_us_fixed = cfg.us_5k_fab_fixed_usd / annual_paid_slots

    loaded_hybrid = (slot_direct_total + slot_mask_fixed + slot_hybrid_fab_fixed) / order_qty_chips
    loaded_overseas = (slot_direct_total + slot_mask_fixed + slot_overseas_fixed) / order_qty_chips
    loaded_us = (slot_direct_total + slot_mask_fixed + slot_us_fixed) / order_qty_chips

    return DieCostBreakdown(
        fleet=cfg.fleet,
        order_qty_chips=order_qty_chips,
        raw_yield=raw_yield,
        shuttles_per_year=shuttles_per_year,
        paid_tiles_per_shuttle=paid_tiles,
        exp_tiles_per_shuttle=exp_tiles,
        cassettes_needed=cassettes_needed,
        wafers_run=wafers_run,
        available_kgd_per_tile=available_kgd,
        slot_masks_and_mdp_usd=slot_masks_mdp,
        slot_wafer_fab_usd=slot_wafer_fab,
        slot_exp_subsidy_usd=slot_exp_subsidy,
        slot_probe_and_saw_usd=slot_probe_saw,
        slot_qfn_packaging_and_ship_usd=slot_qfn_pack,
        slot_direct_total_usd=slot_direct_total,
        direct_cost_per_die_usd=direct_per_die,
        slot_mask_shop_fixed_usd=slot_mask_fixed,
        slot_hybrid_fab_fixed_usd=slot_hybrid_fab_fixed,
        slot_overseas_standalone_fixed_usd=slot_overseas_fixed,
        slot_us_standalone_fixed_usd=slot_us_fixed,
        loaded_per_die_hybrid_anchor_usd=loaded_hybrid,
        loaded_per_die_overseas_standalone_usd=loaded_overseas,
        loaded_per_die_us_standalone_usd=loaded_us,
        fulfillment=fulfillment,
        foundry_test=foundry_test,
        units_shipped=units_shipped,
        tile_fraction=tile_fraction,
    )


def print_report(cfg: CostConfig, shuttles_per_year: int, raw_yield: float) -> None:
    print(
        f"Universal Foundries — Complete Cost per Delivered QFN-48 Die (<30-Day Turn, 3.48x3.48 mm)\n"
        f"Fleet: {cfg.fleet} ({cfg.total_tiles_per_reticle} tiles/reticle, {cfg.shots_per_200mm_wafer} shots/w) | "
        f"Cadence: {shuttles_per_year} shuttles/yr | Raw Yield: {raw_yield*100:.0f}% | 70% Paid Fill\n"
    )

    print("--- 1. Cost per Delivered QFN-48 Chip by Customer Order Quantity ---")
    hdr = (
        f"{'Order Qty':>10s}"
        f"{'Cass':>6s}"
        f"{'Direct/Slot':>13s}"
        f"{'Direct/Die':>12s}"
        f"{'Hybrid/Die':>12s}"
        f"{'OS 5k/Die':>12s}"
        f"{'US 5k/Die':>12s}"
    )
    print(hdr)
    print("-" * len(hdr))
    for qty in (10, 25, 50, 100, 250, 350, 500):
        b = compute_cost_per_die(qty, raw_yield, shuttles_per_year, cfg)
        print(
            f"{qty:>10d}"
            f"{b.cassettes_needed:>6d}"
            f"{f'${b.slot_direct_total_usd:,.0f}':>13s}"
            f"{f'${b.direct_cost_per_die_usd:,.2f}':>12s}"
            f"{f'${b.loaded_per_die_hybrid_anchor_usd:,.2f}':>12s}"
            f"{f'${b.loaded_per_die_overseas_standalone_usd:,.2f}':>12s}"
            f"{f'${b.loaded_per_die_us_standalone_usd:,.2f}':>12s}"
        )

    b50 = compute_cost_per_die(50, raw_yield, shuttles_per_year, cfg)
    b100 = compute_cost_per_die(100, raw_yield, shuttles_per_year, cfg)
    print("\n--- 2. Itemized Per-Slot Cost Breakdown (50 vs. 100 Packaged QFN-48 Chips) ---")
    items = [
        ("Masks (SLX) + automated MDP", b50.slot_masks_and_mdp_usd, b100.slot_masks_and_mdp_usd),
        (f"Front-end wafer fab ({b50.wafers_run}w)", b50.slot_wafer_fab_usd, b100.slot_wafer_fab_usd),
        ("Self-improvement exp. metrology", b50.slot_exp_subsidy_usd, b100.slot_exp_subsidy_usd),
        ("Universal probe (KGD) + blade saw", b50.slot_probe_and_saw_usd, b100.slot_probe_and_saw_usd),
        ("Zero-NRE QFN-48 pack, test & ship", b50.slot_qfn_packaging_and_ship_usd, b100.slot_qfn_packaging_and_ship_usd),
        ("TOTAL DIRECT COST / SLOT", b50.slot_direct_total_usd, b100.slot_direct_total_usd),
        ("  + Captive SLX fixed OpEx", b50.slot_mask_shop_fixed_usd, b100.slot_mask_shop_fixed_usd),
        ("  + Hybrid anchor fab fixed (pro-rata)", b50.slot_hybrid_fab_fixed_usd, b100.slot_hybrid_fab_fixed_usd),
        ("FULLY LOADED (HYBRID) / SLOT", b50.loaded_per_die_hybrid_anchor_usd * 50, b100.loaded_per_die_hybrid_anchor_usd * 100),
        ("FULLY LOADED (OVERSEAS 5k) / SLOT", b50.loaded_per_die_overseas_standalone_usd * 50, b100.loaded_per_die_overseas_standalone_usd * 100),
    ]
    print(f"{'Cost Bucket':<40s}{'50 Chips':>14s}{'100 Chips':>14s}")
    print("-" * 68)
    for name, v50, v100 in items:
        print(f"{name:<40s}{f'${v50:,.0f}':>14s}{f'${v100:,.0f}':>14s}")

    print("\n--- 3. Yield Sensitivity (100 Packaged QFN-48 Chips, 250 Shuttles/yr) ---")
    hdr3 = f"{'Raw Yield':>10s}{'Cassettes':>11s}{'KGD Avail':>11s}{'Direct/Die':>13s}{'Hybrid/Die':>13s}{'OS 5k/Die':>13s}"
    print(hdr3)
    print("-" * len(hdr3))
    for y in (0.10, 0.20, 0.35, 0.50, 0.59, 0.80):
        b = compute_cost_per_die(100, y, shuttles_per_year, cfg)
        print(
            f"{y*100:>9.0f}%"
            f"{b.cassettes_needed:>11d}"
            f"{b.available_kgd_per_tile:>11,d}"
            f"{f'${b.direct_cost_per_die_usd:,.2f}':>13s}"
            f"{f'${b.loaded_per_die_hybrid_anchor_usd:,.2f}':>13s}"
            f"{f'${b.loaded_per_die_overseas_standalone_usd:,.2f}':>13s}"
        )

    print("\n--- 4. Scale Sensitivity (50 Packaged QFN-48 Chips, 50% Raw Yield) ---")
    hdr4 = f"{'Shuttles/yr':>12s}{'Slots/yr':>11s}{'Direct/Die':>13s}{'Hybrid/Die':>13s}{'OS 5k/Die':>13s}{'US 5k/Die':>13s}"
    print(hdr4)
    print("-" * len(hdr4))
    for n in (52, 100, 150, 250, 375, 500):
        b = compute_cost_per_die(50, raw_yield, n, cfg)
        print(
            f"{n:>12d}"
            f"{n * b.paid_tiles_per_shuttle:>11,d}"
            f"{f'${b.direct_cost_per_die_usd:,.2f}':>13s}"
            f"{f'${b.loaded_per_die_hybrid_anchor_usd:,.2f}':>13s}"
            f"{f'${b.loaded_per_die_overseas_standalone_usd:,.2f}':>13s}"
            f"{f'${b.loaded_per_die_us_standalone_usd:,.2f}':>13s}"
        )

    print_fulfillment_options(cfg, shuttles_per_year)
    print_subtile_modules(cfg, shuttles_per_year)
    print_all_good_chips(cfg, shuttles_per_year)


def print_fulfillment_options(cfg: CostConfig, shuttles_per_year: int, order_qty: int = 1000) -> None:
    """Section 5: the 1,000-chip order a v2 reviewer asked about, across package and test options."""
    print(f"\n--- 5. Fulfilment & Test Options ({order_qty:,} Working Chips from One Tile) ---")
    hdr = (
        f"{'Fulfilment':<12s}{'Foundry test':<14s}{'Raw yield':>10s}{'Cass':>6s}{'Shipped':>9s}"
        f"{'Direct/Chip':>13s}{'Hybrid/Chip':>13s}{'OS 5k/Chip':>12s}"
    )
    print(hdr)
    print("-" * len(hdr))
    for fulfillment in FULFILLMENTS:
        for foundry_test in (True, False):
            for y in (0.35, 0.50, 0.90):
                b = compute_cost_per_die(order_qty, y, shuttles_per_year, cfg, fulfillment, foundry_test)
                print(
                    f"{fulfillment:<12s}{('probe + KGD' if foundry_test else 'none'):<14s}"
                    f"{y*100:>9.0f}%{b.cassettes_needed:>6d}{b.units_shipped:>9,d}"
                    f"{f'${b.direct_cost_per_die_usd:,.2f}':>13s}"
                    f"{f'${b.loaded_per_die_hybrid_anchor_usd:,.2f}':>13s}"
                    f"{f'${b.loaded_per_die_overseas_standalone_usd:,.2f}':>12s}"
                )
    print(
        "Costs are per expected working chip. With no foundry test, 'Shipped' untested parts go to the\n"
        "customer, who finds the dead ones at board test. Bare-die and WLCSP inputs are placeholders."
    )


def print_subtile_modules(cfg: CostConfig, shuttles_per_year: int) -> None:
    """Section 6: half and quarter tiles delivered as tested chip-on-board carrier modules."""
    from die_size_trade import evaluate_subtiles

    print("\n--- 6. Sub-Tiles on a 40-Pin Chip-on-Board Carrier (Probed, Module-Tested) ---")
    hdr = (
        f"{'Tile':<9s}{'Slots/ret':>10s}{'Defects':>12s}{'Yield':>7s}{'Qty':>7s}{'Cass':>6s}"
        f"{'Direct/Slot':>13s}{'Direct/Mod':>12s}{'Hybrid/Mod':>12s}"
    )
    print(hdr)
    print("-" * len(hdr))
    for sub in evaluate_subtiles():
        fraction = 1.0 / sub.per_full_tile
        for label, y in (("D0=5", sub.yield_d0_5_0), ("D0=0.3", sub.yield_d0_0_3)):
            for qty in (100, 1000):
                b = compute_cost_per_die(qty, y, shuttles_per_year, cfg, "cob_module", True, fraction)
                print(
                    f"{sub.name:<9s}{cfg.total_tiles_per_reticle * sub.per_full_tile:>10d}{label:>12s}"
                    f"{y*100:>6.0f}%{qty:>7,d}{b.cassettes_needed:>6d}"
                    f"{f'${b.slot_direct_total_usd:,.0f}':>13s}"
                    f"{f'${b.direct_cost_per_die_usd:,.2f}':>12s}"
                    f"{f'${b.loaded_per_die_hybrid_anchor_usd:,.2f}':>12s}"
                )
    print(
        "Yield from the Stapper model at each die area. Loaded cost assumes the extra slots sell at the\n"
        "same 70% fill. The carrier price is reviewer-reported, not a quote."
    )


def all_good_chips(raw_yield: float, wafers: int, shuttles_per_year: int = 250, cfg: CostConfig = CostConfig(), fulfillment: str = "bare_die") -> DieCostBreakdown:
    """Ship every good chip from one load of wafers, not a fixed 100."""
    c = replace(cfg, wafers_per_cassette=wafers)
    keep = {"bare_die": c.bare_die_handling_yield, "qfn48": c.packaging_yield}[fulfillment]
    # The small margin stops rounding from triggering a second load of wafers.
    qty = int(c.shots_per_200mm_wafer * wafers * raw_yield * keep) - 2
    return compute_cost_per_die(qty, raw_yield, shuttles_per_year, c, fulfillment)


def print_all_good_chips(cfg: CostConfig, shuttles_per_year: int, price: float = 2500.0) -> None:
    # Our own flow needs 25 new plates a run; the sections above keep the earlier 20.
    cfg = replace(cfg, mask_cost_per_shuttle_usd=11_500.0, custom_plates_per_shuttle=25)
    print(f"\n--- 7. Ship Every Good Chip for ${price:,.0f} (Full Tile, 180 nm) ---")
    print(f"{'Wafers':>6}{'Delivered as':>14}{'Yield':>7}{'Chips':>8}{'Price each':>12}{'Direct each':>13}{'Direct/slot':>13}")
    for wafers in (25, 50):
        for f in ("bare_die", "qfn48"):
            for y in (0.59, 0.80):
                b = all_good_chips(y, wafers, shuttles_per_year, cfg, f)
                print(f"{wafers:>6}{f:>14}{y:>7.0%}{b.order_qty_chips:>8,}{f'${price / b.order_qty_chips:,.2f}':>12}"
                      f"{f'${b.direct_cost_per_die_usd:,.2f}':>13}{f'${b.slot_direct_total_usd:,.0f}':>13}")
    print("Bare-die handling costs are placeholders. Fab running costs are not included.")


def main() -> int:
    parser = argparse.ArgumentParser(description="Complete cost-per-die model for <30-day QFN-48 MPW runs.")
    parser.add_argument("--fleet", choices=("scanner", "stepper"), default="scanner")
    parser.add_argument("--shuttles", type=int, default=250, help="Annual shuttles/yr (default: 250)")
    parser.add_argument("--yield", dest="raw_yield", type=float, default=0.50, help="Raw die yield (default: 0.50)")
    parser.add_argument("--json", action="store_true", dest="as_json")
    args = parser.parse_args()

    cfg = CostConfig(**STEPPER_22X22_OVERRIDES) if args.fleet == "stepper" else CostConfig()

    if args.as_json:
        out = [asdict(compute_cost_per_die(q, args.raw_yield, args.shuttles, cfg)) for q in (10, 25, 50, 100, 250, 500)]
        print(json.dumps(out, indent=2))
        return 0

    print_report(cfg, args.shuttles, args.raw_yield)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

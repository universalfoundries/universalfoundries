#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
"""Go-To-Market (GTM) Production Ladder Model for Universal Foundries.

Models how a long-tail customer (benchmark: 10,000-unit drone company targeting
a $100 BOM, needing custom silicon at ~$3-$5/packaged QFN-48 chip) transitions
from <30-day MPW prototyping into small-volume production on the exact same
standardized 3.48 x 3.48 mm QFN-48 chip:

1. Tier 1 — Prototype MPW Slot (50-100 chips, <30 days)
2. Tier 2 — Trickle-Fill Production (hitchhiking in unsold MPW shuttle slots at
   $0 marginal mask & wafer cost, delivered steadily over weeks/months)
3. Tier 3 — Shared Production Reticle (4 graduated customers sharing 1 SLX
   reticle, 15 tiles each, 1-2 cassettes, delivered in <30 days)
4. Tier 4a — Dedicated Full-Reticle First Run (all 63 tiles = customer ASIC,
   1 cassette = 40,950 raw dies, incl. $9.2k SLX masks, <30 days)
5. Tier 4b — Dedicated Full-Reticle Re-Order (next 10k-20k chips, $0 masks!)
"""

from __future__ import annotations

import argparse
import json
import math
from dataclasses import asdict, dataclass


@dataclass(frozen=True)
class GtmConfig:
    tiles_per_reticle: int = 63
    pcm_tiles: int = 3
    shots_per_wafer: int = 26
    wafers_per_cassette: int = 25
    slx_mask_set_usd: float = 9200.0
    wafer_marginal_usd: float = 450.0
    fab_hybrid_fixed_per_wafer_usd: float = 550.0
    saw_per_wafer_usd: float = 45.0
    probe_setup_per_lot_usd: float = 1800.0
    probe_per_die_usd: float = 0.08
    # Volume automated QFN-48 (1k-20k strip reel/tray) variable cost per input KGD
    qfn_vol_leadframe_usd: float = 0.18
    qfn_vol_attach_wb_usd: float = 0.35
    qfn_vol_mold_mark_usd: float = 0.22
    qfn_vol_final_test_usd: float = 0.30
    qfn_lot_setup_and_ship_usd: float = 500.0
    packaging_yield: float = 0.95
    slx_fixed_per_mask_set_usd: float = 13_480.0  # $3.37M / 250 mask sets/yr


@dataclass(frozen=True)
class GtmTierResult:
    tier_key: str
    label: str
    target_chips: int
    delivered_chips: int
    cassettes_used: int
    slots_or_copies: str
    delivery_window: str
    direct_total_usd: float
    direct_per_chip_usd: float
    loaded_total_usd: float
    loaded_per_chip_usd: float
    suggested_price_per_chip_usd: float
    bom_share_pct_at_100_bom: float
    foundry_gross_profit_usd: float


def vol_qfn_per_input_kgd(cfg: GtmConfig) -> float:
    return (
        cfg.qfn_vol_leadframe_usd
        + cfg.qfn_vol_attach_wb_usd
        + cfg.qfn_vol_mold_mark_usd
        + cfg.qfn_vol_final_test_usd
    )


def evaluate_gtm_ladder(
    target_chips: int = 10_000,
    raw_yield: float = 0.50,
    shuttles_per_week: float = 5.0,
    trickle_slots_per_shuttle: int = 4,
    bom_usd: float = 100.0,
    cfg: GtmConfig = GtmConfig(),
) -> list[GtmTierResult]:
    kgd_needed = math.ceil(target_chips / cfg.packaging_yield)
    qfn_var = vol_qfn_per_input_kgd(cfg)
    raw_per_tile_cassette = cfg.shots_per_wafer * cfg.wafers_per_cassette  # 650
    kgd_per_tile_cassette = raw_per_tile_cassette * raw_yield
    chips_per_tile_cassette = kgd_per_tile_cassette * cfg.packaging_yield

    results: list[GtmTierResult] = []

    # ------------------------------------------------------------------
    # Tier 2: Trickle-Fill Production (hitchhike in unsold MPW slots!)
    # $0 marginal masks, $0 marginal wafers, $0 marginal saw!
    # ------------------------------------------------------------------
    slots_needed = math.ceil(target_chips / chips_per_tile_cassette)
    shuttles_needed = math.ceil(slots_needed / max(1, trickle_slots_per_shuttle))
    weeks_trickle = shuttles_needed / shuttles_per_week + 3.7  # +26d first lot TAT
    dies_probed_t2 = math.ceil(kgd_needed / raw_yield)
    direct_t2 = (
        dies_probed_t2 * cfg.probe_per_die_usd
        + kgd_needed * qfn_var
        + shuttles_needed * 120.0  # per-shuttle batch handling/shipping
    )
    # Minimal incremental fixed allocation (only packaging/prober overhead ~$0.35/chip)
    loaded_t2 = direct_t2 + target_chips * 0.35
    price_t2 = 4.00
    results.append(
        GtmTierResult(
            tier_key="trickle_fill",
            label="Tier 2: Trickle-Fill (Unsold MPW Slots)",
            target_chips=target_chips,
            delivered_chips=target_chips,
            cassettes_used=0,  # 0 incremental cassettes
            slots_or_copies=f"{slots_needed} slots ({trickle_slots_per_shuttle}/sh)",
            delivery_window=f"~{weeks_trickle:.0f} wks ({shuttles_needed} shuttles)",
            direct_total_usd=direct_t2,
            direct_per_chip_usd=direct_t2 / target_chips,
            loaded_total_usd=loaded_t2,
            loaded_per_chip_usd=loaded_t2 / target_chips,
            suggested_price_per_chip_usd=price_t2,
            bom_share_pct_at_100_bom=(price_t2 / bom_usd) * 100.0,
            foundry_gross_profit_usd=target_chips * price_t2 - direct_t2,
        )
    )

    # ------------------------------------------------------------------
    # Tier 3: Shared Production Reticle (4 graduates x 15 tiles = 60 + 3 PCM)
    # ------------------------------------------------------------------
    grad_customers = 4
    copies_each = (cfg.tiles_per_reticle - cfg.pcm_tiles) // grad_customers  # 15
    kgd_per_cass_t3 = copies_each * kgd_per_tile_cassette
    cass_t3 = max(1, math.ceil(kgd_needed / kgd_per_cass_t3))
    wafers_t3 = cass_t3 * cfg.wafers_per_cassette
    dies_probed_t3 = math.ceil(kgd_needed / raw_yield)
    direct_t3 = (
        cfg.slx_mask_set_usd / grad_customers
        + (wafers_t3 * (cfg.wafer_marginal_usd + cfg.saw_per_wafer_usd) + cfg.probe_setup_per_lot_usd)
        / grad_customers
        + dies_probed_t3 * cfg.probe_per_die_usd
        + kgd_needed * qfn_var
        + cfg.qfn_lot_setup_and_ship_usd
    )
    loaded_t3 = (
        direct_t3
        + cfg.slx_fixed_per_mask_set_usd / grad_customers
        + (wafers_t3 * cfg.fab_hybrid_fixed_per_wafer_usd) / grad_customers
    )
    price_t3 = 4.50
    results.append(
        GtmTierResult(
            tier_key="shared_prod_reticle",
            label="Tier 3: Shared Prod Reticle (4 Grads)",
            target_chips=target_chips,
            delivered_chips=target_chips,
            cassettes_used=cass_t3,
            slots_or_copies=f"{copies_each} copies/reticle",
            delivery_window="~26 days (<1 mo)",
            direct_total_usd=direct_t3,
            direct_per_chip_usd=direct_t3 / target_chips,
            loaded_total_usd=loaded_t3,
            loaded_per_chip_usd=loaded_t3 / target_chips,
            suggested_price_per_chip_usd=price_t3,
            bom_share_pct_at_100_bom=(price_t3 / bom_usd) * 100.0,
            foundry_gross_profit_usd=target_chips * price_t3 - direct_t3,
        )
    )

    # ------------------------------------------------------------------
    # Tier 4a: Dedicated Full-Reticle (all 63 tiles = customer ASIC, 1st run)
    # ------------------------------------------------------------------
    copies_t4 = cfg.tiles_per_reticle  # 63
    kgd_per_cass_t4 = copies_t4 * kgd_per_tile_cassette  # 20,475 @ 50% yield
    cass_t4 = max(1, math.ceil(kgd_needed / kgd_per_cass_t4))
    wafers_t4 = cass_t4 * cfg.wafers_per_cassette
    dies_probed_t4 = math.ceil(kgd_needed / raw_yield)
    direct_t4a = (
        cfg.slx_mask_set_usd
        + wafers_t4 * (cfg.wafer_marginal_usd + cfg.saw_per_wafer_usd)
        + cfg.probe_setup_per_lot_usd
        + dies_probed_t4 * cfg.probe_per_die_usd
        + kgd_needed * qfn_var
        + cfg.qfn_lot_setup_and_ship_usd
    )
    loaded_t4a = (
        direct_t4a
        + cfg.slx_fixed_per_mask_set_usd
        + wafers_t4 * cfg.fab_hybrid_fixed_per_wafer_usd
    )
    price_t4a = 5.50
    results.append(
        GtmTierResult(
            tier_key="dedicated_first_run",
            label="Tier 4a: Dedicated Reticle (1st 10k)",
            target_chips=target_chips,
            delivered_chips=target_chips,
            cassettes_used=cass_t4,
            slots_or_copies=f"{copies_t4} copies (100%)",
            delivery_window="~26 days (<1 mo)",
            direct_total_usd=direct_t4a,
            direct_per_chip_usd=direct_t4a / target_chips,
            loaded_total_usd=loaded_t4a,
            loaded_per_chip_usd=loaded_t4a / target_chips,
            suggested_price_per_chip_usd=price_t4a,
            bom_share_pct_at_100_bom=(price_t4a / bom_usd) * 100.0,
            foundry_gross_profit_usd=target_chips * price_t4a - direct_t4a,
        )
    )

    # ------------------------------------------------------------------
    # Tier 4b: Dedicated Full-Reticle Re-Order ($0 masks! Harvest full cassette)
    # ------------------------------------------------------------------
    full_cass_chips = math.floor(kgd_per_cass_t4 * cfg.packaging_yield)
    reorder_chips = max(target_chips, full_cass_chips)
    kgd_reorder = min(math.floor(kgd_per_cass_t4), math.ceil(reorder_chips / cfg.packaging_yield)) if reorder_chips == full_cass_chips else math.ceil(reorder_chips / cfg.packaging_yield)
    cass_reorder = 1 if reorder_chips == full_cass_chips else max(1, math.ceil(kgd_reorder / kgd_per_cass_t4))
    wafers_reorder = cass_reorder * cfg.wafers_per_cassette
    dies_probed_re = math.ceil(kgd_reorder / raw_yield)
    direct_t4b = (
        wafers_reorder * (cfg.wafer_marginal_usd + cfg.saw_per_wafer_usd)
        + cfg.probe_setup_per_lot_usd
        + dies_probed_re * cfg.probe_per_die_usd
        + kgd_reorder * qfn_var
        + cfg.qfn_lot_setup_and_ship_usd
    )
    loaded_t4b = direct_t4b + wafers_reorder * cfg.fab_hybrid_fixed_per_wafer_usd
    price_t4b = 3.25
    results.append(
        GtmTierResult(
            tier_key="dedicated_reorder_full_cassette",
            label=f"Tier 4b: Re-Order Full Cass ({reorder_chips:,})",
            target_chips=reorder_chips,
            delivered_chips=reorder_chips,
            cassettes_used=cass_reorder,
            slots_or_copies=f"{copies_t4} copies ($0 mask)",
            delivery_window="~23 days (no mask)",
            direct_total_usd=direct_t4b,
            direct_per_chip_usd=direct_t4b / reorder_chips,
            loaded_total_usd=loaded_t4b,
            loaded_per_chip_usd=loaded_t4b / reorder_chips,
            suggested_price_per_chip_usd=price_t4b,
            bom_share_pct_at_100_bom=(price_t4b / bom_usd) * 100.0,
            foundry_gross_profit_usd=reorder_chips * price_t4b - direct_t4b,
        )
    )

    return results


def trickle_fill_foundry_impact(
    shuttles_per_year: int = 250,
    trickle_slots_per_shuttle: int = 10,
    raw_yield: float = 0.50,
    price_per_chip_usd: float = 4.00,
    cfg: GtmConfig = GtmConfig(),
) -> dict[str, float]:
    """Quantify annual foundry revenue & net profit from monetizing unsold shuttle slots."""
    chips_per_slot = cfg.shots_per_wafer * cfg.wafers_per_cassette * raw_yield * cfg.packaging_yield
    annual_chips = shuttles_per_year * trickle_slots_per_shuttle * chips_per_slot
    kgd_annual = annual_chips / cfg.packaging_yield
    direct_cost = (
        (kgd_annual / raw_yield) * cfg.probe_per_die_usd
        + kgd_annual * vol_qfn_per_input_kgd(cfg)
        + shuttles_per_year * 300.0  # extra batch handling
    )
    revenue = annual_chips * price_per_chip_usd
    return {
        "shuttles_per_year": float(shuttles_per_year),
        "trickle_slots_per_shuttle": float(trickle_slots_per_shuttle),
        "remaining_rd_slots_per_shuttle": float(21 - trickle_slots_per_shuttle),
        "annual_packaged_chips": annual_chips,
        "annual_revenue_usd": revenue,
        "annual_direct_cost_usd": direct_cost,
        "annual_incremental_profit_usd": revenue - direct_cost,
    }


def print_report(target_chips: int, raw_yield: float, bom_usd: float) -> None:
    print(
        f"Universal Foundries — Go-To-Market Small-Volume Production Ladder\n"
        f"Example Customer: {target_chips:,}-unit drone maker @ ${bom_usd:.0f} BOM | "
        f"3.48x3.48 mm QFN-48 | {raw_yield*100:.0f}% Raw Yield\n"
    )
    rows = evaluate_gtm_ladder(target_chips=target_chips, raw_yield=raw_yield, bom_usd=bom_usd)
    hdr = (
        f"{'GTM Fulfillment Tier':<38s}"
        f"{'Turnaround':<22s}"
        f"{'Direct/Chip':>12s}"
        f"{'Loaded/Chip':>12s}"
        f"{'Price':>9s}"
        f"{'% BOM':>8s}"
        f"{'Foundry GP':>12s}"
    )
    print(hdr)
    print("-" * len(hdr))
    for r in rows:
        print(
            f"{r.label:<38s}"
            f"{r.delivery_window:<22s}"
            f"{f'${r.direct_per_chip_usd:,.2f}':>12s}"
            f"{f'${r.loaded_per_chip_usd:,.2f}':>12s}"
            f"{f'${r.suggested_price_per_chip_usd:,.2f}':>9s}"
            f"{f'{r.bom_share_pct_at_100_bom:.1f}%':>8s}"
            f"{f'${r.foundry_gross_profit_usd:,.0f}':>12s}"
        )

    impact = trickle_fill_foundry_impact(shuttles_per_year=250, trickle_slots_per_shuttle=10, raw_yield=raw_yield)
    print("\n--- Foundry P&L Impact: Selling 10 of 21 Unsold Shuttle Slots as Trickle-Fill (250 shuttles/yr) ---")
    print(f"Remaining free R&D/PCM slots/shuttle : {impact['remaining_rd_slots_per_shuttle']:.0f} ({impact['remaining_rd_slots_per_shuttle']*250:,.0f} free exp tiles/yr!)")
    print(f"Annual packaged GTM chips shipped    : {impact['annual_packaged_chips']:,.0f} QFN-48 chips/yr (0 extra wafers!)")
    print(f"Annual Trickle-Fill revenue (@ $4)   : ${impact['annual_revenue_usd']/1e6:,.2f}M / yr")
    print(f"Annual incremental profit            : +${impact['annual_incremental_profit_usd']/1e6:,.2f}M / yr pure contribution!")


def main() -> int:
    parser = argparse.ArgumentParser(description="Go-To-Market 10k-unit QFN-48 production ladder model.")
    parser.add_argument("--chips", type=int, default=10_000)
    parser.add_argument("--yield", dest="raw_yield", type=float, default=0.50)
    parser.add_argument("--bom", type=float, default=100.0)
    parser.add_argument("--json", action="store_true", dest="as_json")
    args = parser.parse_args()

    if args.as_json:
        payload = {
            "tiers": [asdict(r) for r in evaluate_gtm_ladder(args.chips, args.raw_yield, bom_usd=args.bom)],
            "trickle_foundry_impact": trickle_fill_foundry_impact(raw_yield=args.raw_yield),
        }
        print(json.dumps(payload, indent=2))
        return 0

    print_report(args.chips, args.raw_yield, args.bom)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
"""Standardized-tile MPW ('JLCPCB of Semiconductors') unit-economics & scale model.

Models:
1. Reticle geometry & standardized 3.48 x 3.48 mm tile packing (63 tiles on a
   25x33 mm scanner field; see die_size_trade.py and cost_per_die.py)
2. Per-shuttle unit economics across three photomask strategies:
   - External mask shop (full 25-layer 180 nm set)
   - External mask shop (4-in-1 Multi-Layer Mask)
   - Captive in-house laser mask writer + frozen layers
3. Zero-idle-silicon flywheel: automatic allocation of unsold shuttle slots to
   foundry self-improvement experiments
4. Scale-up ramp (12 to 500 shuttles/year) including small-batch graduation
   reorders against dedicated and hybrid 200 mm fab fixed-cost floors.
"""

from __future__ import annotations

import argparse
import json
import math
from dataclasses import asdict, dataclass
from pathlib import Path
from typing import Any

DEFAULT_MPW_ASSUMPTIONS_PATH = Path(__file__).with_name("mpw_assumptions.json")


@dataclass(frozen=True)
class ReticleGeometry:
    total_tiles_per_reticle: int
    reserved_pcm_tiles: int
    allocatable_tiles: int
    gross_dies_per_tile_per_shuttle: int
    good_dies_per_tile_per_shuttle: int


@dataclass(frozen=True)
class ShuttleUnitEconomics:
    strategy_key: str
    label: str
    short_label: str
    mask_lead_time_days: int
    paid_tiles: int
    experiment_tiles: int
    shuttle_revenue_usd: float
    revenue_per_wafer_usd: float
    mask_cost_usd: float
    wafer_cost_usd: float
    tapeout_and_backend_cost_usd: float
    experiment_metrology_cost_usd: float
    total_direct_cost_usd: float
    shuttle_contribution_usd: float
    contribution_margin_pct: float
    breakeven_paid_tiles: int
    self_improvement_shadow_value_usd: float


@dataclass(frozen=True)
class ScaleScenario:
    shuttles_per_year: int
    paid_tapeouts_per_year: int
    experiment_tiles_per_year: int
    mpw_wafers_per_year: int
    graduation_wafers_per_year: float
    total_wspm_consumed: float
    mpw_revenue_usd: float
    graduation_revenue_usd: float
    total_revenue_usd: float
    total_contribution_before_fab_fixed_usd: float
    self_improvement_shadow_value_usd: float
    net_vs_overseas_5k_fab_usd: float
    net_vs_us_5k_fab_usd: float


def compute_geometry(geom_cfg: dict[str, Any], layers_per_plate: int = 1, reserved_pcm_tiles: int | None = None) -> ReticleGeometry:
    """Tiles per exposure. A plate carrying several layers gives each only a share of the field.

    The shared-plate count is the best whole-tile split of the field. It leaves out the gaps
    needed between layers, so it slightly favours shared plates.
    """
    pitch, w, h = geom_cfg["tile_pitch_mm"], geom_cfg["reticle_width_mm"], geom_cfg["reticle_height_mm"]
    full_tiles = math.floor(w / pitch) * math.floor(h / pitch)
    total_tiles = max(
        math.floor(w / a / pitch) * math.floor(h * a / layers_per_plate / pitch)
        for a in range(1, layers_per_plate + 1)
        if layers_per_plate % a == 0
    )
    reserved_pcm = int(geom_cfg["reserved_pcm_tiles_per_reticle"] if reserved_pcm_tiles is None else reserved_pcm_tiles)
    allocatable = max(0, total_tiles - reserved_pcm)
    # A smaller field is stepped more times, so the wafer still holds about the same number of tiles.
    shots = geom_cfg["reticle_shots_per_200mm_wafer"] * full_tiles // total_tiles
    gross_dies = int(shots * geom_cfg["wafers_per_shuttle"])
    good_dies = int(round(gross_dies * geom_cfg["electrical_die_yield"]))
    return ReticleGeometry(
        total_tiles_per_reticle=total_tiles,
        reserved_pcm_tiles=reserved_pcm,
        allocatable_tiles=allocatable,
        gross_dies_per_tile_per_shuttle=gross_dies,
        good_dies_per_tile_per_shuttle=good_dies,
    )


def evaluate_shuttle(
    data: dict[str, Any],
    strategy_key: str,
    paid_fill_rate_override: float | None = None,
) -> ShuttleUnitEconomics:
    econ = data["shuttle_economics"]
    strat = data["mask_strategies"][strategy_key]
    geom = compute_geometry(data["reticle_and_tile"], strat.get("layers_per_plate", 1), strat.get("reserved_pcm_tiles"))
    wafers = int(data["reticle_and_tile"]["wafers_per_shuttle"])

    fill = econ["paid_fill_rate"] if paid_fill_rate_override is None else paid_fill_rate_override
    paid_tiles = int(round(geom.allocatable_tiles * fill))
    unsold_tiles = geom.allocatable_tiles - paid_tiles
    experiment_tiles = unsold_tiles + geom.reserved_pcm_tiles

    shuttle_rev = float(paid_tiles * econ["tile_price_usd"])
    rev_per_wafer = shuttle_rev / wafers if wafers > 0 else 0.0

    mask_cost = float(strat["marginal_mask_cost_per_shuttle_usd"])
    wafer_cost = float(wafers * econ["internal_marginal_wafer_cost_usd"])
    tapeout_backend = float(
        econ["automated_tapeout_fixed_cost_per_shuttle_usd"]
        + paid_tiles
        * (
            econ["automated_tapeout_var_cost_per_paid_tile_usd"]
            + econ["backend_dice_probe_pack_per_paid_tile_usd"]
        )
    )
    exp_metrology = float(experiment_tiles * econ["experiment_metrology_cost_per_exp_tile_usd"])
    total_direct = mask_cost + wafer_cost + tapeout_backend + exp_metrology
    contrib = shuttle_rev - total_direct
    margin = contrib / shuttle_rev if shuttle_rev > 0 else 0.0

    # Fixed per-shuttle cost if 0 paid tiles (all allocatable + PCM tiles run as experiments)
    zero_paid_cost = (
        mask_cost
        + wafer_cost
        + econ["automated_tapeout_fixed_cost_per_shuttle_usd"]
        + geom.total_tiles_per_reticle * econ["experiment_metrology_cost_per_exp_tile_usd"]
    )
    # Net contribution added by converting one experiment tile into one paid customer tile
    net_per_paid_tile = (
        econ["tile_price_usd"]
        - econ["automated_tapeout_var_cost_per_paid_tile_usd"]
        - econ["backend_dice_probe_pack_per_paid_tile_usd"]
        + econ["experiment_metrology_cost_per_exp_tile_usd"]
    )
    breakeven_tiles = math.ceil(zero_paid_cost / net_per_paid_tile) if net_per_paid_tile > 0 else 9999

    shadow_val = float(experiment_tiles * econ["self_improvement_tile_shadow_value_usd"])

    return ShuttleUnitEconomics(
        strategy_key=strategy_key,
        label=strat["label"],
        short_label=strat["short_label"],
        mask_lead_time_days=int(strat["mask_lead_time_days"]),
        paid_tiles=paid_tiles,
        experiment_tiles=experiment_tiles,
        shuttle_revenue_usd=shuttle_rev,
        revenue_per_wafer_usd=rev_per_wafer,
        mask_cost_usd=mask_cost,
        wafer_cost_usd=wafer_cost,
        tapeout_and_backend_cost_usd=tapeout_backend,
        experiment_metrology_cost_usd=exp_metrology,
        total_direct_cost_usd=total_direct,
        shuttle_contribution_usd=contrib,
        contribution_margin_pct=margin,
        breakeven_paid_tiles=breakeven_tiles,
        self_improvement_shadow_value_usd=shadow_val,
    )


def evaluate_scale(
    data: dict[str, Any],
    shuttles_per_year: int,
    strategy_key: str = "inhouse_mask_writer",
    paid_fill_rate_override: float | None = None,
) -> ScaleScenario:
    shuttle = evaluate_shuttle(data, strategy_key, paid_fill_rate_override)
    strat = data["mask_strategies"][strategy_key]
    grad = data["graduation_ladder"]
    fab_fixed = data["fab_fixed_cost_benchmarks"]
    wafers_per_shuttle = int(data["reticle_and_tile"]["wafers_per_shuttle"])

    paid_tapeouts = shuttles_per_year * shuttle.paid_tiles
    exp_tiles = shuttles_per_year * shuttle.experiment_tiles
    mpw_wafers = shuttles_per_year * wafers_per_shuttle

    graduated_designs = paid_tapeouts * grad["conversion_rate"]
    grad_wafers = graduated_designs * grad["avg_wafers_per_graduated_design"]
    total_wspm = (mpw_wafers + grad_wafers) / 12.0

    mpw_rev = shuttles_per_year * shuttle.shuttle_revenue_usd
    grad_rev = grad_wafers * grad["graduation_wafer_asp_usd"]
    total_rev = mpw_rev + grad_rev

    grad_direct_cost = grad_wafers * (
        grad["graduation_marginal_wafer_cost_usd"] + grad["graduation_backend_and_test_per_wafer_usd"]
    )
    grad_contrib = grad_rev - grad_direct_cost

    annual_plates = shuttles_per_year * int(strat.get("custom_plates_per_shuttle", 0))
    one_shift_cap = int(strat.get("one_shift_plate_capacity", 0))
    if one_shift_cap > 0 and annual_plates > one_shift_cap and "annual_fixed_mask_shop_24x7_usd" in strat:
        fixed_mask_shop = float(strat["annual_fixed_mask_shop_24x7_usd"])
    else:
        fixed_mask_shop = float(strat["annual_fixed_mask_shop_cost_usd"])

    mpw_contrib = shuttles_per_year * shuttle.shuttle_contribution_usd - fixed_mask_shop
    total_contrib = mpw_contrib + grad_contrib
    shadow_val = shuttles_per_year * shuttle.self_improvement_shadow_value_usd

    return ScaleScenario(
        shuttles_per_year=shuttles_per_year,
        paid_tapeouts_per_year=paid_tapeouts,
        experiment_tiles_per_year=exp_tiles,
        mpw_wafers_per_year=mpw_wafers,
        graduation_wafers_per_year=grad_wafers,
        total_wspm_consumed=total_wspm,
        mpw_revenue_usd=mpw_rev,
        graduation_revenue_usd=grad_rev,
        total_revenue_usd=total_rev,
        total_contribution_before_fab_fixed_usd=total_contrib,
        self_improvement_shadow_value_usd=shadow_val,
        net_vs_overseas_5k_fab_usd=total_contrib
        - float(fab_fixed["overseas_dedicated_mpw_fab_5k_wspm_annual_fixed_usd"]),
        net_vs_us_5k_fab_usd=total_contrib
        - float(fab_fixed["us_dedicated_mpw_fab_5k_wspm_annual_fixed_usd"]),
    )


def fmt_usd(amount: float) -> str:
    sign = "-" if amount < 0 else ""
    val = abs(amount)
    if val >= 1_000_000:
        return f"{sign}${val / 1_000_000:,.2f}M"
    if val >= 1_000:
        return f"{sign}${val:,.0f}"
    return f"{sign}${val:,.2f}"


def print_shuttle_comparison(data: dict[str, Any]) -> None:
    geom = compute_geometry(data["reticle_and_tile"])
    econ = data["shuttle_economics"]
    wafers = data["reticle_and_tile"]["wafers_per_shuttle"]
    die = data["reticle_and_tile"]["die_size_mm"]

    print("Universal Foundries — Standardized-Tile MPW ('JLCPCB of Semiconductors') Unit Economics")
    print(
        f"Reticle: {geom.total_tiles_per_reticle} tiles ({die:.2f}x{die:.2f} mm) | "
        f"{geom.allocatable_tiles} customer slots + {geom.reserved_pcm_tiles} PCM | "
        f"{wafers} wafers/shuttle → ~{geom.good_dies_per_tile_per_shuttle} good dies/tile @ "
        f"${econ['tile_price_usd']:,}/tile ({econ['paid_fill_rate']*100:.0f}% paid fill)\n"
    )

    results = [evaluate_shuttle(data, k) for k in ("external_full", "external_mlm", "inhouse_mask_writer")]

    def slots(r: ShuttleUnitEconomics) -> int:
        s = data["mask_strategies"][r.strategy_key]
        return compute_geometry(data["reticle_and_tile"], s.get("layers_per_plate", 1), s.get("reserved_pcm_tiles")).allocatable_tiles

    label_w = 34
    col_w = 22
    print(f"{'Per-Shuttle Metric':<{label_w}}" + "".join(f"{r.short_label:>{col_w}}" for r in results))
    print("-" * (label_w + col_w * len(results)))

    rows: list[tuple[str, list[str]]] = [
        ("Mask turnaround (days)", [f"{r.mask_lead_time_days} d" for r in results]),
        ("Paid customer tiles", [f"{r.paid_tiles}" for r in results]),
        ("Self-improvement exp. tiles", [f"{r.experiment_tiles}" for r in results]),
        ("Shuttle gross revenue", [fmt_usd(r.shuttle_revenue_usd) for r in results]),
        ("Effective revenue / wafer", [fmt_usd(r.revenue_per_wafer_usd) for r in results]),
        ("Photomask cost / shuttle", [fmt_usd(r.mask_cost_usd) for r in results]),
        (f"Internal wafer cost ({wafers}w)", [fmt_usd(r.wafer_cost_usd) for r in results]),
        ("Tape-out + probe/pack cost", [fmt_usd(r.tapeout_and_backend_cost_usd) for r in results]),
        ("Experiment metrology cost", [fmt_usd(r.experiment_metrology_cost_usd) for r in results]),
        ("Total direct shuttle cost", [fmt_usd(r.total_direct_cost_usd) for r in results]),
        ("Shuttle contribution", [fmt_usd(r.shuttle_contribution_usd) for r in results]),
        ("Direct contribution margin", [f"{r.contribution_margin_pct*100:.1f}%" for r in results]),
        ("Photomask cost / paid tile", [fmt_usd(r.mask_cost_usd / r.paid_tiles) for r in results]),
        ("Direct cost / paid tile", [fmt_usd(r.total_direct_cost_usd / r.paid_tiles) for r in results]),
        ("Breakeven paid tiles (of slots)", [f"{r.breakeven_paid_tiles} of {slots(r)}" for r in results]),
        ("Free R&D shadow value / shuttle", [fmt_usd(r.self_improvement_shadow_value_usd) for r in results]),
    ]
    for metric, vals in rows:
        print(f"{metric:<{label_w}}" + "".join(f"{v:>{col_w}}" for v in vals))


def mask_tco_per_plate(data: dict[str, Any], annual_plates: int) -> dict[str, float]:
    """Full TCO per 180 nm binary 6025 plate across merchant, used ALTA, and new SLX."""
    b = data["mask_shop_tco_benchmarks"]
    alta = b["used_alta_cell"]
    slx = b["new_slx_cell"]

    if annual_plates <= alta["one_shift_cap_plates"]:
        alta_fixed = alta["fixed_1shift_usd"]
    elif annual_plates <= alta["max_24x7_cap_plates"]:
        alta_fixed = alta["fixed_24x7_1tool_usd"]
    else:
        alta_fixed = alta["fixed_24x7_2tool_usd"]

    if annual_plates <= slx["one_shift_cap_plates"]:
        slx_fixed = slx["fixed_1shift_usd"]
    else:
        slx_fixed = slx["fixed_24x7_1tool_usd"]

    return {
        "merchant_180_std": float(b["merchant_180nm_std_per_plate_usd"]),
        "merchant_180_rush": float(b["merchant_180nm_rush_per_plate_usd"]),
        "used_alta_per_plate": alta_fixed / annual_plates + alta["variable_per_plate_usd"],
        "new_slx_per_plate": slx_fixed / annual_plates + slx["variable_per_plate_usd"],
    }


def print_mask_tco_table(data: dict[str, Any]) -> None:
    print("\n--- Captive Mask-Shop TCO Crossover ($/plate, 180 nm binary 6025) ---")
    print("Note: 1 Mycronic SLX covers up to 1,850 plates/yr on 1 shift (4 FTEs); ALTA needs 24/7 (7 FTEs) above 700 plates/yr.\n")
    volumes = [
        ("12/yr (4x MLM, 14 tiles)", 84),
        ("12/yr (Full set)", 300),
        ("52/yr (4x MLM, 14 tiles)", 364),
        ("52/yr (Full set)", 1300),
        ("250/yr (4x MLM, 14 tiles)", 1750),
        ("120/yr (Full set)", 3000),
        ("250/yr (Full set)", 6250),
    ]
    hdr = f"{'Demand Tier':<20s}{'Plates/yr':>10s}{'Merch Std':>12s}{'Merch Rush':>12s}{'Used ALTA':>12s}{'New SLX':>12s}"
    print(hdr)
    print("-" * len(hdr))
    for label, plates in volumes:
        r = mask_tco_per_plate(data, plates)
        print(
            f"{label:<20s}"
            f"{plates:>10,d}"
            f"{fmt_usd(r['merchant_180_std']):>12s}"
            f"{fmt_usd(r['merchant_180_rush']):>12s}"
            f"{fmt_usd(r['used_alta_per_plate']):>12s}"
            f"{fmt_usd(r['new_slx_per_plate']):>12s}"
        )


def kgd_yield_sensitivity(
    geom_cfg: dict[str, Any],
    yields: tuple[float, ...] = (0.05, 0.10, 0.20, 0.35, 0.50, 0.80),
    delivered_kgd_target: int = 50,
) -> list[dict[str, Any]]:
    """Compute Known-Good-Die (KGD) fulfillment across 1-cassette (25w) and 2-cassette (50w) runs."""
    shots = int(geom_cfg["reticle_shots_per_200mm_wafer"])
    one_cassette = int(geom_cfg["wafers_per_shuttle"])
    two_cassettes = one_cassette * 2
    rows: list[dict[str, Any]] = []
    for y in yields:
        good_1c = int(round(shots * one_cassette * y))
        good_2c = int(round(shots * two_cassettes * y))
        min_wafers = math.ceil(delivered_kgd_target / (shots * y)) if (shots * y) > 0 else 9999
        rows.append(
            {
                "yield_rate": y,
                "good_dies_one_cassette": good_1c,
                "good_dies_two_cassettes": good_2c,
                "min_wafers_for_target": min_wafers,
                "surplus_ratio_one_cassette": good_1c / delivered_kgd_target if delivered_kgd_target > 0 else 0.0,
            }
        )
    return rows


def print_kgd_table(data: dict[str, Any]) -> None:
    geom_cfg = data["reticle_and_tile"]
    one_c = int(geom_cfg["wafers_per_shuttle"])
    two_c = one_c * 2
    target = 50
    die = geom_cfg["die_size_mm"]
    print(f"\n--- KGD Yield Tolerance ({die:.2f}x{die:.2f} mm Tile, Target = {target} Tested Known-Good Dies/Customer) ---")
    print(f"Standardized on 1 full 200 mm cassette ({one_c} wafers) or 2 cassettes ({two_c} wafers) per shuttle:\n")
    hdr = f"{'Yield':>8s}{f'1 Cass ({one_c}w)':>15s}{f'2 Cass ({two_c}w)':>15s}{'Min Wafers':>13s}{f'Surplus ({one_c}w)':>15s}"
    print(hdr)
    print("-" * len(hdr))
    for r in kgd_yield_sensitivity(geom_cfg, delivered_kgd_target=target):
        print(
            f"{r['yield_rate']*100:>7.0f}%"
            f"{r['good_dies_one_cassette']:>15,d}"
            f"{r['good_dies_two_cassettes']:>15,d}"
            f"{r['min_wafers_for_target']:>13d}"
            f"{r['surplus_ratio_one_cassette']:>14.1f}x"
        )


def print_scale_table(data: dict[str, Any]) -> None:
    print("\n--- Scale-Up Ramp (In-House Laser Mask Writer + Frozen Layers + Small-Batch Graduation Reorders) ---")
    print("Shows physical WSPM consumed vs. contribution margin against right-sized 5k WSPM fab fixed-opex floors:\n")
    cadences = [12, 26, 52, 150, 250, 500]
    hdr = (
        f"{'Shuttles/yr':>11s}"
        f"{'Tapeouts/yr':>12s}"
        f"{'ExpTiles/yr':>12s}"
        f"{'Total WSPM':>11s}"
        f"{'Total Rev':>12s}"
        f"{'Contrib':>12s}"
        f"{'vs OS 5kFab':>13s}"
        f"{'vs US 5kFab':>13s}"
    )
    print(hdr)
    print("-" * len(hdr))
    for n in cadences:
        sc = evaluate_scale(data, n, strategy_key="inhouse_mask_writer")
        print(
            f"{sc.shuttles_per_year:>11d}"
            f"{sc.paid_tapeouts_per_year:>12,d}"
            f"{sc.experiment_tiles_per_year:>12,d}"
            f"{sc.total_wspm_consumed:>11.0f}"
            f"{fmt_usd(sc.total_revenue_usd):>12s}"
            f"{fmt_usd(sc.total_contribution_before_fab_fixed_usd):>12s}"
            f"{fmt_usd(sc.net_vs_overseas_5k_fab_usd):>13s}"
            f"{fmt_usd(sc.net_vs_us_5k_fab_usd):>13s}"
        )


def main() -> int:
    parser = argparse.ArgumentParser(description="Standardized-tile MPW unit-economics & scale model.")
    parser.add_argument(
        "--assumptions",
        type=Path,
        default=DEFAULT_MPW_ASSUMPTIONS_PATH,
        help="Path to MPW JSON assumptions file",
    )
    parser.add_argument(
        "--scale",
        action="store_true",
        help="Print annual scale-up ramp from monthly (12/yr) to 2x/day (500/yr)",
    )
    parser.add_argument(
        "--json",
        action="store_true",
        dest="as_json",
        help="Output machine-readable JSON",
    )
    args = parser.parse_args()

    data = json.loads(args.assumptions.read_text(encoding="utf-8"))
    if args.as_json:
        payload = {
            "geometry": asdict(compute_geometry(data["reticle_and_tile"])),
            "shuttle_strategies": [
                asdict(evaluate_shuttle(data, k))
                for k in ("external_full", "external_mlm", "inhouse_mask_writer")
            ],
            "scale_ramp": [
                asdict(evaluate_scale(data, n, "inhouse_mask_writer"))
                for n in (12, 26, 52, 150, 250, 500)
            ],
        }
        print(json.dumps(payload, indent=2))
        return 0

    print_shuttle_comparison(data)
    if args.scale:
        print_scale_table(data)
        print_mask_tco_table(data)
        print_kgd_table(data)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

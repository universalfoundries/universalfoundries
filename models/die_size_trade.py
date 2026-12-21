#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
"""Quantitative trade-study tool for standardized MPW die size & packaging.

Evaluates candidate square die sizes across:
1. Reticle packing efficiency on vintage 200 mm steppers (22x22) and scanners (25x33, 26x33)
   including mechanical diamond-blade saw street width (default 80 um)
2. Usable core area & inline pad capacity (seal ring + IO/ESD padring overhead)
3. JEDEC QFN-32 / QFN-48 / QFN-64 / QFN-88 exposed-pad clearance & corner wire-bond length
4. Stapper Negative Binomial yield across mature (D0=0.3) to harsh bring-up (D0=10) regimes
5. 25-wafer cassette KGD output and direct per-tile breakeven economics.
"""

from __future__ import annotations

import argparse
import json
import math
from dataclasses import asdict, dataclass

CANDIDATE_DIES_MM: tuple[float, ...] = (2.0, 2.5, 3.0, 3.48, 3.5, 4.0, 4.5, 5.0, 6.0)

# Vintage 200 mm lithography fields: (key, width_mm, height_mm, approx_shots_per_200mm_wafer)
LITHO_FIELDS = {
    "stepper_22x22": (22.0, 22.0, 52),
    "nikon_25x33": (25.0, 33.0, 28),
    "asml_26x33": (26.0, 33.0, 26),
}

# JEDEC MO-220 QFN packages: (name, body_mm, pins, pitch_mm, std_ep_mm, lead_inset_mm, max_wb_mm)
QFN_PACKAGES = [
    ("QFN-32 (5x5)", 5.0, 32, 0.50, 3.3, 0.55, 2.5),
    ("QFN-48 (7x7)", 7.0, 48, 0.50, 5.2, 0.55, 2.6),
    ("QFN-64 (9x9)", 9.0, 64, 0.50, 7.1, 0.55, 2.8),
    ("QFN-88 (10x10)", 10.0, 88, 0.40, 7.5, 0.55, 2.9),
]


@dataclass(frozen=True)
class DieTradeRow:
    die_mm: float
    step_pitch_mm: float
    gross_area_mm2: float
    core_area_mm2: float
    core_efficiency_pct: float
    max_inline_pads_100um: int
    tiles_22x22: int
    eff_22x22_pct: float
    tiles_25x33: int
    eff_25x33_pct: float
    tiles_26x33: int
    eff_26x33_pct: float
    min_cross_fleet_eff_pct: float
    best_qfn_package: str
    best_qfn_wb_mm: float | None
    yield_d0_0_3: float
    yield_d0_5_0: float
    yield_d0_10_0: float
    kgd_25w_scanner_d0_5: int
    kgd_25w_stepper_d0_5: int
    breakeven_tile_usd_scanner: float


def stapper_yield(area_mm2: float, d0_per_cm2: float, alpha: float = 2.0) -> float:
    area_cm2 = area_mm2 / 100.0
    return (1.0 + (area_cm2 * d0_per_cm2) / alpha) ** (-alpha)


def pack_field(field_x: float, field_y: float, die_mm: float, street_mm: float) -> tuple[int, float]:
    pitch = die_mm + street_mm
    nx = math.floor(field_x / pitch)
    ny = math.floor(field_y / pitch)
    n = nx * ny
    die_eff = (n * die_mm * die_mm) / (field_x * field_y) * 100.0
    return n, die_eff


def corner_wirebond_mm(
    die_mm: float,
    body_mm: float,
    pins: int,
    lead_pitch_mm: float,
    lead_inset_mm: float,
    pad_edge_inset_mm: float = 0.15,
    pad_corner_inset_mm: float = 0.35,
) -> float:
    """Exact 2D distance from outermost die bond pad to outermost JEDEC QFN lead tip."""
    lead_x = body_mm / 2.0 - lead_inset_mm
    lead_y = ((pins / 4.0 - 1.0) / 2.0) * lead_pitch_mm
    pad_x = max(0.0, die_mm / 2.0 - pad_edge_inset_mm)
    pad_y = max(0.0, die_mm / 2.0 - pad_corner_inset_mm)
    return math.hypot(lead_x - pad_x, lead_y - pad_y)


def best_qfn_fit(die_mm: float, ep_clearance_per_side: float = 0.20) -> tuple[str, float | None]:
    """Find smallest JEDEC QFN that meets both EP clearance and wire-bond length limits."""
    for name, body, pins, pitch, ep, lead_inset, max_wb in QFN_PACKAGES:
        if die_mm > ep - 2.0 * ep_clearance_per_side:
            continue
        corner_wb = corner_wirebond_mm(die_mm, body, pins, pitch, lead_inset)
        if corner_wb <= max_wb:
            return name, corner_wb
    for name, body, pins, pitch, ep, lead_inset, _ in QFN_PACKAGES:
        if die_mm <= ep - 2.0 * ep_clearance_per_side:
            corner_wb = corner_wirebond_mm(die_mm, body, pins, pitch, lead_inset)
            return f"{name}*", corner_wb
    return "Custom/LQFP", None


def evaluate_die_size(
    die_mm: float,
    street_mm: float = 0.080,
    border_per_side_mm: float = 0.280,
    pad_pitch_mm: float = 0.100,
    wafers_per_shuttle: int = 25,
    paid_fill: float = 0.70,
) -> DieTradeRow:
    pitch = die_mm + street_mm
    gross = die_mm * die_mm
    core_side = max(0.0, die_mm - 2.0 * border_per_side_mm)
    core = core_side * core_side
    core_eff = (core / gross * 100.0) if gross > 0 else 0.0

    # Usable perimeter span per side for inline pads (excluding 2x corner keepout = 0.56 mm)
    pad_span_per_side = max(0.0, die_mm - 2.0 * border_per_side_mm)
    pads_per_side = math.floor(pad_span_per_side / pad_pitch_mm)
    max_pads = 4 * pads_per_side

    t22, e22 = pack_field(22.0, 22.0, die_mm, street_mm)
    t25, e25 = pack_field(25.0, 33.0, die_mm, street_mm)
    t26, e26 = pack_field(26.0, 33.0, die_mm, street_mm)
    min_eff = min(e22, e25, e26)

    pkg_name, wb_len = best_qfn_fit(die_mm)

    y_03 = stapper_yield(gross, 0.3)
    y_50 = stapper_yield(gross, 5.0)
    y_10 = stapper_yield(gross, 10.0)

    kgd_scanner = int(round(LITHO_FIELDS["asml_26x33"][2] * wafers_per_shuttle * y_50))
    kgd_stepper = int(round(LITHO_FIELDS["stepper_22x22"][2] * wafers_per_shuttle * y_50))

    # Direct per-shuttle breakeven price/tile on 26x33 scanner with in-house SLX ($9.2k masks + $11.25k 25w)
    pcm = 2
    alloc = max(1, t26 - pcm)
    paid = max(1, round(alloc * paid_fill))
    exp = alloc - paid + pcm
    direct_cost = 9200.0 + wafers_per_shuttle * 450.0 + 1500.0 + paid * 800.0 + exp * 300.0
    be_price = direct_cost / paid

    return DieTradeRow(
        die_mm=die_mm,
        step_pitch_mm=pitch,
        gross_area_mm2=gross,
        core_area_mm2=core,
        core_efficiency_pct=core_eff,
        max_inline_pads_100um=max_pads,
        tiles_22x22=t22,
        eff_22x22_pct=e22,
        tiles_25x33=t25,
        eff_25x33_pct=e25,
        tiles_26x33=t26,
        eff_26x33_pct=e26,
        min_cross_fleet_eff_pct=min_eff,
        best_qfn_package=pkg_name,
        best_qfn_wb_mm=wb_len,
        yield_d0_0_3=y_03,
        yield_d0_5_0=y_50,
        yield_d0_10_0=y_10,
        kgd_25w_scanner_d0_5=kgd_scanner,
        kgd_25w_stepper_d0_5=kgd_stepper,
        breakeven_tile_usd_scanner=be_price,
    )


@dataclass(frozen=True)
class SubTileRow:
    name: str
    die_x_mm: float
    die_y_mm: float
    per_full_tile: int
    gross_area_mm2: float
    core_std_ring_mm2: float  # full on-die IO/ESD ring (0.28 mm per side)
    core_slim_ring_mm2: float  # handling-level ESD on die, system-level ESD on the carrier
    pad_pitch_um_for_carrier: float
    yield_d0_0_3: float
    yield_d0_5_0: float


def evaluate_subtiles(
    full_die_mm: float = 3.48,
    street_mm: float = 0.080,
    carrier_pins: int = 40,
    border_std_mm: float = 0.280,
    border_slim_mm: float = 0.150,
    corner_keepout_mm: float = 0.150,
) -> list[SubTileRow]:
    """Full, half and quarter tiles on integer subdivisions of one step pitch.

    Halving the step pitch (3.56 -> 1.78 mm) costs one extra saw street, so the sub-die is
    1.70 mm on the split axis. With the die on a chip-on-board carrier the package no longer
    bounds die size, and the carrier can hold system-level ESD parts, which allows a slimmer
    on-die ring. border_slim_mm is a placeholder, not a measured pad-ring design.
    """
    pitch = full_die_mm + street_mm
    half = pitch / 2.0 - street_mm
    rows = []
    for name, x, y, n in (
        ("full", full_die_mm, full_die_mm, 1),
        ("half", half, full_die_mm, 2),
        ("quarter", half, half, 4),
    ):
        perimeter = 2.0 * ((x - 2.0 * corner_keepout_mm) + (y - 2.0 * corner_keepout_mm))
        rows.append(
            SubTileRow(
                name=name,
                die_x_mm=x,
                die_y_mm=y,
                per_full_tile=n,
                gross_area_mm2=x * y,
                core_std_ring_mm2=(x - 2 * border_std_mm) * (y - 2 * border_std_mm),
                core_slim_ring_mm2=(x - 2 * border_slim_mm) * (y - 2 * border_slim_mm),
                pad_pitch_um_for_carrier=perimeter / carrier_pins * 1000.0,
                yield_d0_0_3=stapper_yield(x * y, 0.3),
                yield_d0_5_0=stapper_yield(x * y, 5.0),
            )
        )
    return rows


def tartan_layout(cols: int = 7, rows: int = 9, split_cols: int = 0, split_rows: int = 0) -> dict[str, int]:
    """Die counts when whole columns and rows of the reticle grid are cut at half pitch.

    A saw cut crosses the whole wafer, so a half-pitch cut has to run the full length of a
    column or row. Cells in a split column are half-width, cells in a split row are
    half-height, and cells in both are quarters. Streets stay straight and orthogonal.
    """
    if not (0 <= split_cols <= cols and 0 <= split_rows <= rows):
        raise ValueError("split counts must fit inside the grid")
    return {
        "full": (cols - split_cols) * (rows - split_rows),
        "half": 2 * (split_cols * (rows - split_rows) + (cols - split_cols) * split_rows),
        "quarter": 4 * split_cols * split_rows,
    }


def print_subtile_table(street_mm: float) -> None:
    print("\n--- Sub-Tiles on One Step Pitch, 40-Pin Chip-on-Board Carrier (no package bound on die size) ---")
    hdr = (
        f"{'Tile':<9s}{'Die (mm)':>13s}{'Per tile':>9s}{'Core std':>10s}{'Core slim':>11s}"
        f"{'40-pad pitch':>14s}{'Y(D0=5)':>9s}{'Y(D0=0.3)':>11s}"
    )
    print(hdr)
    print("-" * len(hdr))
    for r in evaluate_subtiles(street_mm=street_mm):
        print(
            f"{r.name:<9s}{f'{r.die_x_mm:.2f} x {r.die_y_mm:.2f}':>13s}{r.per_full_tile:>9d}"
            f"{r.core_std_ring_mm2:>10.2f}{r.core_slim_ring_mm2:>11.2f}"
            f"{f'{r.pad_pitch_um_for_carrier:.0f} um':>14s}"
            f"{r.yield_d0_5_0 * 100:>8.1f}%{r.yield_d0_0_3 * 100:>10.1f}%"
        )
    print(
        "Core std = 0.28 mm IO/ESD ring per side. Core slim = 0.15 mm ring (placeholder) with\n"
        "system-level ESD parts on the carrier. Mixed sizes share a reticle by splitting whole\n"
        "columns and rows, e.g. 7x9 grid with 2 split columns and 3 split rows:"
    )
    mix = tartan_layout(split_cols=2, split_rows=3)
    print(f"  {mix['full']} full + {mix['half']} half + {mix['quarter']} quarter dies per reticle")


def print_trade_table(rows: list[DieTradeRow], street_um: float) -> None:
    print(f"Universal Foundries — Standardized Square Die Trade Study (Saw Street = {street_um:.0f} um, 25-Wafer Cassette)\n")
    hdr = (
        f"{'Die (mm)':>9s}"
        f"{'Core mm2':>10s}"
        f"{'Pads':>6s}"
        f"{'22x22':>11s}"
        f"{'25x33':>11s}"
        f"{'26x33':>11s}"
        f"{'Best QFN (WB)':>21s}"
        f"{'Y(D0=5)':>9s}"
        f"{'KGD(25w)':>10s}"
        f"{'BE $/tile':>11s}"
    )
    print(hdr)
    print("-" * len(hdr))
    for r in rows:
        wb_str = f"{r.best_qfn_wb_mm:.2f}mm" if r.best_qfn_wb_mm is not None else "n/a"
        pkg = f"{r.best_qfn_package} {wb_str}"
        mark = "*" if abs(r.die_mm - 3.48) < 1e-6 else " "
        print(
            f"{mark}{r.die_mm:>5.2f} sq"
            f"{r.core_area_mm2:>10.2f}"
            f"{r.max_inline_pads_100um:>6d}"
            f"{f'{r.tiles_22x22} ({r.eff_22x22_pct:.0f}%)':>11s}"
            f"{f'{r.tiles_25x33} ({r.eff_25x33_pct:.0f}%)':>11s}"
            f"{f'{r.tiles_26x33} ({r.eff_26x33_pct:.0f}%)':>11s}"
            f"{pkg:>21s}"
            f"{r.yield_d0_5_0 * 100:>8.1f}%"
            f"{r.kgd_25w_scanner_d0_5:>10,d}"
            f"{f'${r.breakeven_tile_usd_scanner:,.0f}':>11s}"
        )
    print("\n* Recommended global cross-fleet optimum: 3.48 x 3.48 mm (3.56 mm step pitch) in JEDEC QFN-48 (7x7 mm, 0.5 mm pitch).")


def main() -> int:
    parser = argparse.ArgumentParser(description="Standardized MPW die-size & packaging trade study.")
    parser.add_argument("--street-um", type=float, default=80.0, help="Mechanical saw street width in um (default: 80)")
    parser.add_argument("--json", action="store_true", dest="as_json", help="Output JSON")
    args = parser.parse_args()

    rows = [evaluate_die_size(d, street_mm=args.street_um / 1000.0) for d in CANDIDATE_DIES_MM]
    if args.as_json:
        print(json.dumps([asdict(r) for r in rows], indent=2))
        return 0
    print_trade_table(rows, args.street_um)
    print_subtile_table(args.street_um / 1000.0)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

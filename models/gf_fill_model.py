#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
"""How many design starts does it take to fill a fab?

Part 1 reconstructs Tim 'mithro' Ansell's public spreadsheet "GF Wafer Amounts & Potential
Revenue Calculations" and checks its totals against GlobalFoundries' reported FY2025 results.
Part 2 applies its funnel (1 design start in 100 becomes a 1,000-wafer-a-year customer) and
ours (12% become 15-wafer reorders) to the fab sizes in this repository.

The sheet adds MPW wafers on top of a fab already full of production wafers. Part 1 keeps
that; Part 2 counts both inside the fab's capacity. The sheet's inputs are rough estimates.
"""

from __future__ import annotations

import argparse
import json
from dataclasses import asdict, dataclass, replace
from pathlib import Path
from typing import Any

from mpw_model import compute_geometry

HERE = Path(__file__).parent
DEFAULT_ASSUMPTIONS = HERE / "gf_fill_assumptions.json"
MPW_ASSUMPTIONS = HERE / "mpw_assumptions.json"
AREA_RATIO_300_TO_200 = (300 / 200) ** 2
FAB_SIZES_WSPM = (5_000, 20_000, 54_000)


@dataclass(frozen=True)
class FabRow:
    fab: str
    wafers_per_year: int
    revenue_usd: float
    wafers_300mm_equiv: float
    customers: float
    design_starts: float
    mpws_per_year: float
    mpw_wafers: float
    mpw_share: float


@dataclass(frozen=True)
class Funnel:
    label: str
    conversion: float  # share of design starts that become production customers
    wafers_per_customer_year: float
    paid_slots_per_mpw: float
    wafers_per_mpw: int
    years_in_production: float = 1.0

    @property
    def production_wafers_per_start(self) -> float:
        return self.conversion * self.wafers_per_customer_year * self.years_in_production

    @property
    def mpw_wafers_per_start(self) -> float:
        return self.wafers_per_mpw / self.paid_slots_per_mpw


@dataclass(frozen=True)
class Fill:
    design_starts: float
    new_customers: float
    active_customers: float
    mpws_per_year: float
    mpw_share: float


def reconstruct(data: dict[str, Any]) -> list[FabRow]:
    """The sheet's 'Wafer Revenue' tab, row by row."""
    f = data["funnel"]
    rows = []
    for fab in data["fabs"]:
        wafers = fab["wspm"] * 12
        customers = wafers / f["wafers_per_customer_per_year"]
        starts = customers * f["design_starts_per_customer"]
        mpws = starts / f["slots_per_mpw"]
        mpw_wafers = mpws * f["wafers_per_mpw"]
        rows.append(
            FabRow(
                fab=fab["fab"],
                wafers_per_year=wafers,
                revenue_usd=wafers * fab["price_usd"],
                wafers_300mm_equiv=wafers / (1.0 if fab["wafer_mm"] == 300 else AREA_RATIO_300_TO_200),
                customers=customers,
                design_starts=starts,
                mpws_per_year=mpws,
                mpw_wafers=mpw_wafers,
                mpw_share=mpw_wafers / wafers,
            )
        )
    return rows


def cross_check(data: dict[str, Any]) -> dict[str, float]:
    """Sheet totals against reported FY2025, on a 300 mm-equivalent basis."""
    rows, rep = reconstruct(data), data["reported"]
    revenue = sum(r.revenue_usd for r in rows)
    capacity = sum(r.wafers_300mm_equiv for r in rows)
    reported_capacity = rep["fy2025_shipments_300mm_equiv"] / rep["fy2025_utilization"]
    reported_price = rep["fy2025_revenue_usd"] / rep["fy2025_shipments_300mm_equiv"]
    return {
        "sheet_revenue_usd": revenue,
        "reported_revenue_usd": rep["fy2025_revenue_usd"],
        "revenue_ratio": revenue / rep["fy2025_revenue_usd"],
        "sheet_capacity": capacity,
        "implied_capacity": reported_capacity,
        "capacity_ratio": capacity / reported_capacity,
        "sheet_price_usd": revenue / capacity,
        "reported_revenue_per_wafer_usd": reported_price,
        "price_ratio": revenue / capacity / reported_price,
    }


def funnels(data: dict[str, Any], mpw: dict[str, Any]) -> dict[str, Funnel]:
    f, grad = data["funnel"], mpw["graduation_ladder"]
    sheet = Funnel(
        label="Sheet: 1% x 1,000 wafers",
        conversion=1 / f["design_starts_per_customer"],
        wafers_per_customer_year=f["wafers_per_customer_per_year"],
        paid_slots_per_mpw=f["slots_per_mpw"],
        wafers_per_mpw=f["wafers_per_mpw"],
    )
    paid = compute_geometry(mpw["reticle_and_tile"]).allocatable_tiles * mpw["shuttle_economics"]["paid_fill_rate"]
    return {
        "sheet_large": sheet,
        "sheet_small": replace(
            sheet,
            label="Sheet: 1% x 100 wafers",
            wafers_per_customer_year=f["small_customer_wafers_per_year"],
        ),
        "ours": Funnel(
            label="Ours: 12% x 15 wafers",
            conversion=grad["conversion_rate"],
            wafers_per_customer_year=grad["avg_wafers_per_graduated_design"],
            paid_slots_per_mpw=paid,
            wafers_per_mpw=mpw["reticle_and_tile"]["wafers_per_shuttle"],
        ),
    }


def fill_fab(funnel: Funnel, wspm: float) -> Fill:
    """Steady-state design starts a year that fill a fab, MPW wafers included."""
    capacity = wspm * 12
    starts = capacity / (funnel.production_wafers_per_start + funnel.mpw_wafers_per_start)
    new = starts * funnel.conversion
    return Fill(
        design_starts=starts,
        new_customers=new,
        active_customers=new * funnel.years_in_production,
        mpws_per_year=starts / funnel.paid_slots_per_mpw,
        mpw_share=starts * funnel.mpw_wafers_per_start / capacity,
    )


def print_report(data: dict[str, Any], mpw: dict[str, Any]) -> None:
    rows, x, fs = reconstruct(data), cross_check(data), funnels(data, mpw)
    print("=== Filling a Fab from Design Starts ===")
    print(f"Source: {data['_meta']['source']}")
    print("\n--- 1. The Sheet, Reconstructed (rough estimates, not GlobalFoundries data) ---")
    print(f"{'Fab':<19}{'Wafers/yr':>11}{'Rev $M':>9}{'Customers':>11}{'Starts/yr':>11}{'MPWs/yr':>9}{'MPW waf.':>10}{'MPW %':>8}")
    for r in rows:
        print(
            f"{r.fab:<19}{r.wafers_per_year:>11,}{r.revenue_usd / 1e6:>9,.0f}{r.customers:>11,.0f}"
            f"{r.design_starts:>11,.0f}{r.mpws_per_year:>9,.0f}{r.mpw_wafers:>10,.0f}{r.mpw_share:>8.2%}"
        )
    print(f"{'Total':<19}{sum(r.wafers_per_year for r in rows):>11,}{x['sheet_revenue_usd'] / 1e6:>9,.0f}")

    print("\n--- 2. Cross-Check Against Reported FY2025 (300 mm equivalent) ---")
    print(f"{'':<27}{'Sheet':>12}{'Reported':>12}{'Ratio':>8}")
    print(f"{'Revenue $M':<27}{x['sheet_revenue_usd'] / 1e6:>12,.0f}{x['reported_revenue_usd'] / 1e6:>12,.0f}{x['revenue_ratio']:>7.2f}x")
    print(f"{'Capacity, wafers/yr':<27}{x['sheet_capacity']:>12,.0f}{x['implied_capacity']:>12,.0f}{x['capacity_ratio']:>7.2f}x")
    print(f"{'Revenue per wafer $':<27}{x['sheet_price_usd']:>12,.0f}{x['reported_revenue_per_wafer_usd']:>12,.0f}{x['price_ratio']:>7.2f}x")
    print("Reported capacity is shipments / utilization. Reported revenue includes non-wafer revenue.")

    print("\n--- 3. Design Starts a Year to Fill a Fab (MPW wafers counted inside capacity) ---")
    print(f"{'Funnel':<27}{'Waf/start':>10}{'WSPM':>9}{'Starts/yr':>11}{'Customers':>11}{'MPWs/yr':>9}{'MPW %':>8}")
    for f in fs.values():
        for wspm in FAB_SIZES_WSPM:
            r = fill_fab(f, wspm)
            print(
                f"{f.label:<27}{f.production_wafers_per_start:>10.1f}{wspm:>9,}{r.design_starts:>11,.0f}"
                f"{r.active_customers:>11,.0f}{r.mpws_per_year:>9,.0f}{r.mpw_share:>8.1%}"
            )

    ours = fs["ours"]
    sizes, rates = (15, 50, 100, 300, 1000), (0.01, 0.03, 0.12)
    print("\n--- 4. Starts a Year to Fill 5,000 WSPM, by Conversion and Customer Size (our shuttle) ---")
    print(f"{'Conversion':<12}" + "".join(f"{s:>8,} w/yr" for s in sizes))
    for c in rates:
        cells = (fill_fab(replace(ours, conversion=c, wafers_per_customer_year=s), 5_000).design_starts for s in sizes)
        print(f"{c:<12.0%}" + "".join(f"{v:>13,.0f}" for v in cells))

    print("\n--- 5. If a Product Reorders for Several Years: Starts a Year to Fill 5,000 WSPM ---")
    print(f"{'Funnel':<27}" + "".join(f"{y:>8} yr" for y in (1, 3, 5)))
    for f in fs.values():
        cells = (fill_fab(replace(f, years_in_production=y), 5_000).design_starts for y in (1, 3, 5))
        print(f"{f.label:<27}" + "".join(f"{v:>11,.0f}" for v in cells))


def main() -> int:
    parser = argparse.ArgumentParser(description="Design starts needed to fill a fab.")
    parser.add_argument("--assumptions", type=Path, default=DEFAULT_ASSUMPTIONS)
    parser.add_argument("--json", action="store_true", dest="as_json")
    args = parser.parse_args()
    data = json.loads(args.assumptions.read_text(encoding="utf-8"))
    mpw = json.loads(MPW_ASSUMPTIONS.read_text(encoding="utf-8"))
    if args.as_json:
        fills = {
            k: {str(w): asdict(fill_fab(f, w)) for w in FAB_SIZES_WSPM} for k, f in funnels(data, mpw).items()
        }
        print(json.dumps({"fabs": [asdict(r) for r in reconstruct(data)], "cross_check": cross_check(data), "fill": fills}, indent=2))
        return 0
    print_report(data, mpw)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

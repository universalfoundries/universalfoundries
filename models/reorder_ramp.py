#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
"""Re-run the five-year ramp with reorders that start later and last longer.

loading_model.py assumes 12% of tape-outs reorder, in the same year, once. The evidence in
docs/market-evidence.md suggests fewer designs convert, that production follows a finished
design, and that products then ship for years. This model tracks each year's designs as a
cohort, and asks what happens to the five-year cash gap, including when demand falls short.

Production wafers are capped at what a 5,000 wafer-a-month fab has left after its shuttles.
Lower demand means fewer shuttles at the same fill, which is the favourable way to shrink.
The scenario values are assumptions informed by the evidence, not measurements.
"""

from __future__ import annotations

import argparse
import json
from dataclasses import asdict, dataclass
from pathlib import Path
from typing import Any

from customer_mix_model import customer_contribution, with_conversion
from mpw_model import DEFAULT_MPW_ASSUMPTIONS_PATH, evaluate_scale, fmt_usd

FLOORS = {
    "overseas_dedicated_mpw_fab_5k_wspm_annual_fixed_usd": "Overseas 5k",
    "us_dedicated_mpw_fab_5k_wspm_annual_fixed_usd": "US 5k",
}
CAPACITY_WAFERS = 5_000 * 12
DEMAND = (1.0, 0.5, 0.25, 0.1)


@dataclass(frozen=True)
class Scenario:
    label: str
    conversion: float  # share of paid tape-outs that become a product
    lag_years: int  # years from tape-out to the first production order
    retention: float  # share of products still ordering a year later; 0 = one year only
    wafers_per_year: float
    price_case: str = "Asian"  # volume-price case in customer_mix (no effect at 15 wafers)


SCENARIOS = (
    Scenario("v1: 12%, same year, once", 0.12, 0, 0.0, 15),
    Scenario("v1, orders a year later", 0.12, 1, 0.0, 15),
    Scenario("Evidence: 4.5%, 15 wafers", 0.045, 1, 0.85, 15),
    Scenario("Evidence: 4.5%, 50 wafers", 0.045, 1, 0.85, 50),
    Scenario("Evidence: 4.5%, 150 wafers", 0.045, 1, 0.85, 150),
)


@dataclass(frozen=True)
class Year:
    year: int
    tapeouts: int
    products_ordering: float
    production_wafers: float
    capped: bool
    contribution_usd: float
    gap_by_floor_usd: dict[str, float]


def run(data: dict[str, Any], s: Scenario, demand: float = 1.0, capacity_wafers: int = CAPACITY_WAFERS) -> list[Year]:
    cfg, floors = data["early_loading"], data["fab_fixed_cost_benchmarks"]
    shuttle_only = with_conversion(data, 0.0)
    margin = customer_contribution(data, s.wafers_per_year, s.price_case) / s.wafers_per_year
    tapeouts: list[int] = []
    years = []
    for i, (shuttles, fill) in enumerate(
        zip(cfg["ramp_shuttles_per_year"], cfg["ramp_organic_paid_fill_rate"], strict=True)
    ):
        sc = evaluate_scale(shuttle_only, round(shuttles * demand), paid_fill_rate_override=fill)
        tapeouts.append(sc.paid_tapeouts_per_year)
        # A cohort of age a (years since its first order) keeps retention**a of its products.
        ages = ((n, i - j - s.lag_years) for j, n in enumerate(tapeouts))
        products = sum(n * s.conversion * s.retention**a for n, a in ages if a >= 0)
        wanted = products * s.wafers_per_year
        made = min(wanted, max(0, capacity_wafers - sc.mpw_wafers_per_year))
        contribution = sc.total_contribution_before_fab_fixed_usd + made * margin
        years.append(
            Year(
                year=i + 1,
                tapeouts=tapeouts[-1],
                products_ordering=products,
                production_wafers=made,
                capped=made < wanted,
                contribution_usd=contribution,
                gap_by_floor_usd={k: max(0.0, floors[k] - contribution) for k in FLOORS},
            )
        )
    return years


def cumulative_gap(years: list[Year], floor: str) -> float:
    return sum(y.gap_by_floor_usd[floor] for y in years)


def breakeven(years: list[Year], floor: str) -> str:
    return next((f"Y{y.year}" for y in years if y.gap_by_floor_usd[floor] == 0.0), "never")


def print_report(data: dict[str, Any]) -> None:
    print("=== Five-Year Ramp with Multi-Year Reorders ===")
    print("Evidence scenarios: first order a year after tape-out, 85% of products reorder each year.")
    print("\n--- 1. Contribution by Year and Five-Year Gap, $M (* = production limited by fab capacity) ---")
    print(f"{'Scenario':<28}" + "".join(f"{'Y' + str(n):>8}" for n in range(1, 6))
          + "".join(f"{v:>14}{'even':>6}" for v in ("Overseas gap", "US gap")))
    for s in SCENARIOS:
        ys = run(data, s)
        print(f"{s.label:<28}" + "".join(f"{f'{y.contribution_usd / 1e6:.1f}' + ('*' if y.capped else ''):>8}" for y in ys)
              + "".join(f"{cumulative_gap(ys, k) / 1e6:>14.1f}{breakeven(ys, k):>6}" for k in FLOORS))

    for n, (key, label) in enumerate(FLOORS.items(), start=2):
        print(f"\n--- {n}. Five-Year Gap if Demand Falls Short, {label} (break-even year) ---")
        print(f"{'Scenario':<28}" + "".join(f"{f'{d:.0%} demand':>18}" for d in DEMAND))
        for s in SCENARIOS:
            cells = []
            for d in DEMAND:
                ys = run(data, s, d)
                cells.append(f"{fmt_usd(cumulative_gap(ys, key))} ({breakeven(ys, key)})")
            print(f"{s.label:<28}" + "".join(f"{c:>18}" for c in cells))
    print("\nPaid tape-outs a year, years 1-5:")
    for d in DEMAND:
        print(f"  {d:>4.0%} demand: " + ", ".join(f"{y.tapeouts:,}" for y in run(data, SCENARIOS[0], d)))


def main() -> int:
    parser = argparse.ArgumentParser(description="Five-year ramp with delayed, multi-year reorders.")
    parser.add_argument("--assumptions", type=Path, default=DEFAULT_MPW_ASSUMPTIONS_PATH)
    parser.add_argument("--json", action="store_true", dest="as_json")
    args = parser.parse_args()
    data = json.loads(args.assumptions.read_text(encoding="utf-8"))
    if args.as_json:
        print(json.dumps([{**asdict(s), "demand": d, "years": [asdict(y) for y in run(data, s, d)]} for s in SCENARIOS for d in DEMAND], indent=2))
        return 0
    print_report(data)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

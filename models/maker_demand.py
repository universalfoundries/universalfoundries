#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
"""Demand for the open fab from the top down, in the years it would operate.

Earlier models count today's chip designers, who face long waits and need special skills. This
one asks two questions instead: how few people would fill the fab, and what happens if small
designs keep growing at rates Tiny Tapeout has already seen. Growth slows toward a ceiling.
Several inputs are guesses and are marked in maker_demand_assumptions.json. Production wafers
are left out, so support is overstated if designs turn into products.
"""

from __future__ import annotations

import argparse
import copy
import json
import math
from dataclasses import asdict, dataclass
from pathlib import Path
from typing import Any

from chip_offers import quarter as quarter_offer
from chip_offers import small as small_offer
from chip_offers import with_offer
from mpw_model import DEFAULT_MPW_ASSUMPTIONS_PATH, evaluate_shuttle
from public_fab_budget import capacity_wafers, main_plan, running_cost, support

DEFAULT_PATH = Path(__file__).with_name("maker_demand_assumptions.json")
MASKS = "inhouse_mask_writer"


@dataclass(frozen=True)
class Year:
    year: int
    market_small: float  # small designs a year, all services
    small: float
    quarter: float
    full: float
    runs_needed: int
    runs_made: int
    served: float  # share of tiles wanted that the mask shop can support
    support_usd: float

    @property
    def designs(self) -> float:
        return (self.small + self.quarter + self.full) * self.served


def pool(cfg: dict[str, Any]) -> float:
    return sum(g["people"] for g in cfg["groups"]) * (1 - cfg["overlap_discount"]["value"])


def growth_cases(cfg: dict[str, Any]) -> dict[str, float]:
    """Yearly growth multiples, all taken from the public record."""
    d = {int(k): v for k, v in cfg["market"]["designs_by_year"].items()}
    return {
        "Slowest year seen": d[2025] / d[2024],
        "Its own 2027 forecast": cfg["market"]["next_year_forecast"] / d[2026],
        "Three-year average": (d[2026] / d[2023]) ** (1 / 3),
        "Latest year": d[2026] / d[2025],
    }


def market(cfg: dict[str, Any], growth: float, year: int) -> float:
    base = cfg["market"]["base_year"]
    n = float(cfg["market"]["designs_by_year"][str(base)])
    ceiling = pool(cfg) * cfg["market"]["ceiling_share_of_pool"]["value"]
    for _ in range(year - base):
        n = n * growth / (1 + n * (growth - 1) / ceiling)
    return n


def max_runs(cfg: dict[str, Any], mpw: dict[str, Any], budget: dict[str, Any]) -> int:
    """The tighter of two limits: masks and wafers."""
    s = mpw["mask_strategies"][MASKS]
    wafers = capacity_wafers(budget) // budget["offers"]["wafers_per_run"]
    masks = cfg["mask_writers"] * s["max_24x7_plate_capacity"] // s["custom_plates_per_shuttle"]
    return min(masks, wafers)


def simulate(cfg: dict[str, Any], mpw: dict[str, Any], budget: dict[str, Any], growth: float, end: str = "low") -> list[Year]:
    offers = budget["offers"]
    mpw = with_offer(mpw, offers)
    shuttle, strat = evaluate_shuttle(mpw, MASKS), mpw["mask_strategies"][MASKS]
    econ = mpw["shuttle_economics"]
    per_full = shuttle.shuttle_contribution_usd / shuttle.paid_tiles
    per_quarter = quarter_offer(offers).margin_usd
    per_small = small_offer(offers, cfg["small_designs_per_tile"]).margin_usd
    empty_run = shuttle.mask_cost_usd + shuttle.wafer_cost_usd + econ["automated_tapeout_fixed_cost_per_shuttle_usd"]
    cost = running_cost(budget, cfg["location"], end)
    most = max_runs(cfg, mpw, budget)
    out = []
    for y in range(cfg["first_operating_year"], cfg["first_operating_year"] + cfg["operating_years"]):
        size = market(cfg, growth, y)
        small = size * cfg["extra_tries_from_speed"]["value"] * cfg["our_share"]["value"]
        full = small * cfg["step_up"]["full_tile"]["value"]
        quarter = small * cfg["step_up"]["quarter_tile"]["value"]
        tiles = full + quarter / 4 + small / cfg["small_designs_per_tile"]
        needed = math.ceil(tiles / shuttle.paid_tiles)
        served = min(1.0, most / needed)
        made = max(cfg["minimum_runs_per_year"], min(needed, most))
        writers = math.ceil(made * strat["custom_plates_per_shuttle"] / strat["max_24x7_plate_capacity"])
        one_shift = made * strat["custom_plates_per_shuttle"] <= strat["one_shift_plate_capacity"]
        masks = strat["annual_fixed_mask_shop_cost_usd"] if one_shift else writers * strat["annual_fixed_mask_shop_24x7_usd"]
        sold = full * per_full + quarter * per_quarter + small * per_small
        income = sold * served - max(0, made - needed) * empty_run - masks
        out.append(Year(y, size, small, quarter, full, needed, made, served, max(0.0, cost - income)))
    return out


def tweak(cfg: dict[str, Any], path: tuple[str, ...], value: float) -> dict[str, Any]:
    out = copy.deepcopy(cfg)
    node = out
    for k in path[:-1]:
        node = node[k]
    node[path[-1]] = value
    return out


def print_report(cfg: dict[str, Any], mpw: dict[str, Any], budget: dict[str, Any]) -> None:
    p, limit = pool(cfg), max_runs(cfg, mpw, budget)
    paid = evaluate_shuttle(mpw, MASKS).paid_tiles
    wants = p * (1 - cfg["off_the_shelf_share"]["value"])
    print("=== Who Could Fill the Open Fab ===")
    print(f"People who already build software or hardware, or study it: about {p / 1e6:.0f}M after removing overlap.")
    print("\n--- 1. How Few People It Takes (full-size $2,500 designs, two tries a year each) ---")
    print(f"{'Designs a year':<42}{'People':>9}{'Of that group':>16}{'Of those needing a custom chip':>32}")
    designs = support(budget, mpw, "Southeast Asia", 1.0, "low").designs
    for label, n in (("Plan, five-year average", round(sum(designs) / len(designs))), ("All the fab can make", limit * paid)):
        who = n / 2
        print(f"{f'{label}: {n:,}':<42}{who:>9,.0f}{f'1 in {p / who:,.0f}':>16}{f'1 in {wants / who:,.0f}':>32}")

    cases = {k: simulate(cfg, mpw, budget, g) for k, g in growth_cases(cfg).items()}
    years = [y.year for y in next(iter(cases.values()))]
    head = f"{'Growth case':<34}" + "".join(f"{y:>10}" for y in years)

    def table(title: str, cell: Any) -> None:
        print(f"\n--- {title} ---\n{head}")
        for (k, ys), g in zip(cases.items(), growth_cases(cfg).values(), strict=True):
            print(f"{f'{k} ({g:.2f}x a year)':<34}" + "".join(f"{cell(y):>10}" for y in ys))

    table("2. Small Designs a Year, All Services", lambda y: f"{y.market_small:,.0f}")
    table("3. Full-Size Designs We Would Get", lambda y: f"{y.full:,.0f}")
    table(f"4. Runs a Year Needed (* = more than the fab can make, {limit})",
          lambda y: f"{y.runs_needed:,}" + ("*" if y.runs_needed > limit else ""))
    table("5. Yearly Support, Southeast Asia, Low End, $M", lambda y: f"{y.support_usd / 1e6:.0f}")

    table("6. Support per Design of Any Size", lambda y: f"${y.support_usd / y.designs:,.0f}")

    print("\n--- 7. What Moves the Answer (runs needed in the last year, three-year average growth) ---")
    g = growth_cases(cfg)["Three-year average"]
    print(f"{'As modeled':<44}{simulate(cfg, mpw, budget, g)[-1].runs_needed:>8,}")
    for label, path, lo, hi in (
        ("Our share of the market, 20% / 80%", ("our_share", "value"), 0.2, 0.8),
        ("Extra tries from speed, 1x / 3.5x", ("extra_tries_from_speed", "value"), 1.0, 3.5),
        ("Step up to full size, 1% / 5%", ("step_up", "full_tile", "value"), 0.01, 0.05),
        ("Step up to quarter size, 2% / 20%", ("step_up", "quarter_tile", "value"), 0.02, 0.20),
        ("Growth stops at 0.1% / 5% of the group", ("market", "ceiling_share_of_pool", "value"), 0.001, 0.05),
    ):
        a, b = (simulate(tweak(cfg, path, v), mpw, budget, g)[-1].runs_needed for v in (lo, hi))
        print(f"{label:<44}{f'{a:,} / {b:,}':>8}")


def main() -> int:
    parser = argparse.ArgumentParser(description="Top-down demand for the open fab.")
    parser.add_argument("--assumptions", type=Path, default=DEFAULT_PATH)
    parser.add_argument("--json", action="store_true", dest="as_json")
    args = parser.parse_args()
    cfg, mpw = (json.loads(f.read_text(encoding="utf-8")) for f in (args.assumptions, DEFAULT_MPW_ASSUMPTIONS_PATH))
    budget = main_plan()
    if args.as_json:
        print(json.dumps({k: [asdict(y) for y in simulate(cfg, mpw, budget, g)] for k, g in growth_cases(cfg).items()}, indent=2))
        return 0
    print_report(cfg, mpw, budget)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

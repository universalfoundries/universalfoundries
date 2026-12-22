#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
"""Test demand on a merchant foundry's wafers before owning a fab.

1. What does a two-year test cost, at different numbers of paid designs per run?
2. How many designs a year make owning a fab cheaper than buying the same wafers?
3. With fewer designs, how many contracted production wafers would justify it instead?
4. Can the test tell a 4.5% conversion rate from a 12% one?

Owning replaces merchant masks and wafers with fixed fab and mask-shop cost plus our own
marginal cost. Packaging and intake are the same either way and drop out. The value of
open process data and research, and of faster turnaround, is not included. Section 4 prices it
instead: what owning costs each year beyond buying.
"""

from __future__ import annotations

import argparse
import json
from math import ceil, comb
from pathlib import Path
from typing import Any

from mpw_model import DEFAULT_MPW_ASSUMPTIONS_PATH, evaluate_shuttle, fmt_usd
from reorder_ramp import CAPACITY_WAFERS, FLOORS, SCENARIOS

HOSTED = Path(__file__).with_name("assumptions.json")
# Production wafers a year per yearly design, once three years of designs are ordering.
_S = SCENARIOS[2]
WAFERS_PER_DESIGN = _S.conversion * sum(_S.retention**a for a in range(3)) * _S.wafers_per_year


def run_cost(data: dict[str, Any], paid: int, mask: str, wafer_price: float) -> float:
    """Direct cost of one merchant run. Unsold slots carry open IP and are not measured."""
    e = data["shuttle_economics"]
    return (
        data["mask_strategies"][mask]["marginal_mask_cost_per_shuttle_usd"]
        + data["reticle_and_tile"]["wafers_per_shuttle"] * wafer_price
        + e["automated_tapeout_fixed_cost_per_shuttle_usd"]
        + paid * (e["automated_tapeout_var_cost_per_paid_tile_usd"] + e["backend_dice_probe_pack_per_paid_tile_usd"])
    )


def test_net_cost(data: dict[str, Any], hosted: dict[str, Any], paid: int, price: float, mask: str, wafer_price: float) -> float:
    """Cash needed for the whole test after slot revenue."""
    t = data["demand_test"]
    fixed = hosted["upfront_non_fab_capex_usd"] + t["years"] * hosted["annual_org_overhead_usd"]
    return fixed + t["runs"] * (run_cost(data, paid, mask, wafer_price) - paid * price)


def saving_per_design(data: dict[str, Any], mask: str, wafer_price: float) -> float:
    """Merchant cost avoided per design on our own shuttle, excluding production wafers."""
    ms, n = data["mask_strategies"], data["reticle_and_tile"]["wafers_per_shuttle"]
    masks = ms[mask]["marginal_mask_cost_per_shuttle_usd"] - ms["inhouse_mask_writer"]["marginal_mask_cost_per_shuttle_usd"]
    wafers = n * (wafer_price - data["shuttle_economics"]["internal_marginal_wafer_cost_usd"])
    return (masks + wafers) / evaluate_shuttle(data, "inhouse_mask_writer").paid_tiles


def wafer_saving(data: dict[str, Any], wafer_price: float) -> float:
    return wafer_price - data["shuttle_economics"]["internal_marginal_wafer_cost_usd"]


def fixed_cost(data: dict[str, Any], floor: str) -> float:
    return data["fab_fixed_cost_benchmarks"][floor] + data["mask_strategies"]["inhouse_mask_writer"]["annual_fixed_mask_shop_24x7_usd"]


def designs_to_own(data: dict[str, Any], floor: str, mask: str, wafer_price: float) -> float:
    per_design = saving_per_design(data, mask, wafer_price) + WAFERS_PER_DESIGN * wafer_saving(data, wafer_price)
    return fixed_cost(data, floor) / per_design


def contracted_wafers(data: dict[str, Any], floor: str, mask: str, wafer_price: float, designs: float) -> float:
    """Extra production wafers a year, beyond normal reorders, that make owning break even."""
    per_design = saving_per_design(data, mask, wafer_price) + WAFERS_PER_DESIGN * wafer_saving(data, wafer_price)
    return max(0.0, fixed_cost(data, floor) - designs * per_design) / wafer_saving(data, wafer_price)


def openness_premium(data: dict[str, Any], floor: str, mask: str, wafer_price: float, designs: float) -> float:
    """Yearly cost of owning beyond what buying the same wafers would cost: the price of an open fab."""
    return contracted_wafers(data, floor, mask, wafer_price, designs) * wafer_saving(data, wafer_price)


def wafers_used(data: dict[str, Any], designs: float) -> float:
    paid = evaluate_shuttle(data, "inhouse_mask_writer").paid_tiles
    return designs * (data["reticle_and_tile"]["wafers_per_shuttle"] / paid + WAFERS_PER_DESIGN)


def prob_at_least(k: int, n: int, p: float) -> float:
    return 1 - sum(comb(n, i) * p**i * (1 - p) ** (n - i) for i in range(k))


def print_report(data: dict[str, Any], hosted: dict[str, Any]) -> None:
    t = data["demand_test"]
    cases = [(m, w) for m in t["mask_strategies"] for w in t["merchant_wafer_price_usd"]]
    name = {"external_full_std": "standard masks", "external_full": "rush masks"}
    print("=== Demand Test on Merchant Wafers ===")
    print(f"{t['runs']} runs over {t['years']} years; setup {fmt_usd(hosted['upfront_non_fab_capex_usd'])}, overhead {fmt_usd(hosted['annual_org_overhead_usd'])} a year.")
    print("\n--- 1. Net Cost of the Whole Test, $M, by Paid Designs per Run (Wafers at $1,500) ---")
    print(f"{'Paid/run':<10}" + "".join(f"{f'{name[m]}, ${p:,}':>25}" for m in t["mask_strategies"] for p in (2500, 1000)))
    for paid in (0, 10, 20, 30, 42):
        print(f"{paid:<10}" + "".join(f"{test_net_cost(data, hosted, paid, p, m, 1500) / 1e6:>25.2f}" for m in t["mask_strategies"] for p in (2500, 1000)))

    e = data["shuttle_economics"]
    per_paid = e["tile_price_usd"] - e["automated_tapeout_var_cost_per_paid_tile_usd"] - e["backend_dice_probe_pack_per_paid_tile_usd"]
    print("Paid designs at $2,500 that cover a run's direct cost: " + ", ".join(f"{name[m]} {ceil(run_cost(data, 0, m, 1500) / per_paid)}" for m in t["mask_strategies"]) + " (of 60).")

    print("\n--- 2. Designs a Year at Which Owning Beats Buying (share of fab capacity used) ---")
    print(f"{'Merchant terms':<32}" + "".join(f"{v:>20}" for v in FLOORS.values()))
    for m, w in cases:
        cells = []
        for k in FLOORS:
            n = designs_to_own(data, k, m, w)
            cells.append(f"{n:,.0f} ({wafers_used(data, n) / CAPACITY_WAFERS:.0%})")
        print(f"{f'{name[m]}, ${w:,} wafers':<32}" + "".join(f"{c:>20}" for c in cells))
    print(f"Counts {WAFERS_PER_DESIGN:.2f} production wafers a year per yearly design. Over 100% does not fit.")

    key = next(iter(FLOORS))
    print("\n--- 3. Contracted Wafers a Year That Justify the Overseas Fab with Fewer Designs ---")
    print(f"{'Merchant terms':<32}" + "".join(f"{f'{n:,} designs':>16}" for n in (500, 1000, 2000, 4000)))
    for m, w in cases:
        cells = []
        for n in (500, 1000, 2000, 4000):
            c = contracted_wafers(data, key, m, w, n)
            cells.append(f"{c:,.0f}" + ("" if c + wafers_used(data, n) <= CAPACITY_WAFERS else "x"))
        print(f"{f'{name[m]}, ${w:,} wafers':<32}" + "".join(f"{c:>16}" for c in cells))
    print("x = does not fit a 5,000 wafer-a-month fab.")

    print("\n--- 4. What Openness Costs: Owning Minus Buying, $M a Year, Wafers at $1,500 ---")
    print(f"{'Fab, merchant masks':<32}" + "".join(f"{f'{n:,} designs':>16}" for n in (500, 1000, 2000, 4000)))
    for k, label in FLOORS.items():
        for m in t["mask_strategies"]:
            cells = (openness_premium(data, k, m, 1500, n) / 1e6 for n in (500, 1000, 2000, 4000))
            print(f"{f'{label}, {name[m]}':<32}" + "".join(f"{c:>16.1f}" for c in cells))

    print("\n--- 5. Can the Test Tell 4.5% Conversion from 12%? ---")
    print(f"{'Designs':>8}{'Pass mark':>11}{'Passes if 4.5%':>16}{'Passes if 12%':>15}")
    for n in (60, 120, 168):
        k = ceil(n * 0.08)
        print(f"{n:>8}{k:>11}{prob_at_least(k, n, 0.045):>16.0%}{prob_at_least(k, n, 0.12):>15.0%}")


def main() -> int:
    parser = argparse.ArgumentParser(description="Merchant-foundry demand test and fab gate.")
    parser.add_argument("--assumptions", type=Path, default=DEFAULT_MPW_ASSUMPTIONS_PATH)
    args = parser.parse_args()
    data = json.loads(args.assumptions.read_text(encoding="utf-8"))
    print_report(data, json.loads(HOSTED.read_text(encoding="utf-8"))["hosted_shuttle"])
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

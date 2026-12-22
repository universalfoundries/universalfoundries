#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
"""Own the mask shop, rent the wafer line.

Compares three ways to run the same 63-tile shuttle:
  A. buy masks, buy wafers
  B. own mask shop, buy wafers
  C. own mask shop, own fab

Every option uses the same number of new plates per run, because reused (frozen) layers work
with bought masks too. Packaging and intake are the same everywhere and are left out, as are
production wafers. A partner fab accepting our masks is assumed, not established.
"""

from __future__ import annotations

import argparse
import json
from math import inf
from pathlib import Path
from typing import Any

from demand_test import WAFERS_PER_DESIGN
from mpw_model import DEFAULT_MPW_ASSUMPTIONS_PATH, evaluate_shuttle

WAFER_PRICE = 1500.0
OVERSEAS_FAB = "overseas_dedicated_mpw_fab_5k_wspm_annual_fixed_usd"
CELLS = {"used_alta_cell": "used ALTA", "new_slx_cell": "new SLX"}
MASK_PRICES = {
    "180 nm standard": "merchant_180nm_std_per_plate_usd",
    "180 nm rush": "merchant_180nm_rush_per_plate_usd",
    "130 nm blended": "merchant_130nm_blended_per_plate_usd",
}
SHIP_DAYS = 2  # assumed: our plates to the partner fab


def plates_per_run(data: dict[str, Any]) -> int:
    return data["mask_strategies"]["inhouse_mask_writer"]["custom_plates_per_shuttle"]


def paid_per_run(data: dict[str, Any]) -> int:
    return evaluate_shuttle(data, "inhouse_mask_writer").paid_tiles


def shop_cost(data: dict[str, Any], cell: str, plates: float) -> float:
    """Yearly cost of a mask shop making this many plates; infinite when it cannot."""
    c = data["mask_shop_tco_benchmarks"][cell]
    if plates > c["max_24x7_cap_plates"]:
        return inf
    fixed = c["fixed_1shift_usd"] if plates <= c["one_shift_cap_plates"] else c["fixed_24x7_1tool_usd"]
    return fixed + plates * c["variable_per_plate_usd"]


def break_even_plates(data: dict[str, Any], cell: str, price: float) -> int | None:
    """Fewest plates a year above which the shop stays no dearer than buying at this price."""
    cap = data["mask_shop_tco_benchmarks"][cell]["max_24x7_cap_plates"]
    losing = [n for n in range(1, cap + 1) if shop_cost(data, cell, n) > n * price]
    return None if losing and losing[-1] == cap else (losing[-1] + 1 if losing else 1)


def yearly_cost(data: dict[str, Any], option: str, runs: float, mask_price: float, cell: str = "new_slx_cell", wafer_price: float = WAFER_PRICE) -> float:
    """Masks and wafers for a year of runs, with the fixed cost each option carries."""
    wafers = runs * data["reticle_and_tile"]["wafers_per_shuttle"]
    plates = runs * plates_per_run(data)
    if option == "A":
        return plates * mask_price + wafers * wafer_price
    if option == "B":
        return shop_cost(data, cell, plates) + wafers * wafer_price
    if option == "C":
        own = data["shuttle_economics"]["internal_marginal_wafer_cost_usd"]
        return shop_cost(data, cell, plates) + data["fab_fixed_cost_benchmarks"][OVERSEAS_FAB] + wafers * own
    raise ValueError(option)


def print_report(data: dict[str, Any]) -> None:
    b, ppr, paid = data["mask_shop_tco_benchmarks"], plates_per_run(data), paid_per_run(data)
    prices = {k: b[v] for k, v in MASK_PRICES.items()}
    print("=== Own the Mask Shop, Rent the Wafer Line ===")
    print(f"{ppr} new plates and {paid} paid designs a run; {data['reticle_and_tile']['wafers_per_shuttle']} wafers a run at ${WAFER_PRICE:,.0f} if bought.")

    print("\n--- 1. Volume at Which Our Own Mask Shop Beats Buying Masks ---")
    print(f"{'Bought mask price':<28}{'Shop':<12}{'Set-up':>9}{'Plates/yr':>11}{'Runs/yr':>9}{'Designs/yr':>12}")
    for label, price in prices.items():
        for cell, name in CELLS.items():
            n = break_even_plates(data, cell, price)
            tail = f"{'never':>11}" if n is None else f"{n:>11,}{n / ppr:>9.0f}{n / ppr * paid:>12,.0f}"
            print(f"{f'{label}, ${price:,}':<28}{name:<12}{b[cell]['capex_usd'] / 1e6:>8.1f}M{tail}")

    print("\n--- 2. Masks and Wafers per Paid Design, $ (New SLX) ---")
    print(f"{'Designs/yr (runs)':<20}{'A: buy, standard':>18}{'A: buy, 130 nm':>16}{'B: own masks':>14}{'C: own both':>13}")
    for runs in (12, 26, 52, 100, 150, 250, 350):
        n = runs * paid
        cells = [yearly_cost(data, "A", runs, prices["180 nm standard"]), yearly_cost(data, "A", runs, prices["130 nm blended"]), yearly_cost(data, "B", runs, 0), yearly_cost(data, "C", runs, 0)]
        print(f"{f'{n:,} ({runs})':<20}" + "".join(f"{c / n:>{w},.0f}" for c, w in zip(cells, (18, 16, 14, 13))))

    print("Used ALTA in place of the SLX, option B: " + ", ".join(f"{r * paid:,} designs ${yearly_cost(data, 'B', r, 0, 'used_alta_cell') / (r * paid):,.0f}" for r in (26, 52, 100)) + ".")

    print("\n--- 3. With Our Own Mask Shop, When Does Owning the Fab Also Pay? ---")
    fab, own = data["fab_fixed_cost_benchmarks"][OVERSEAS_FAB], data["shuttle_economics"]["internal_marginal_wafer_cost_usd"]
    wafers = data["reticle_and_tile"]["wafers_per_shuttle"]
    for w in (1500, 1000):
        need = fab / (w - own)
        print(f"At ${w:,} a bought wafer: {need:,.0f} wafers a year of our own demand, or about {need / (wafers / paid + WAFERS_PER_DESIGN):,.0f} designs a year if production orders follow as planned.")

    print("\n--- 4. Selling Masks to Others, With No Chips of Our Own ---")
    for cell, name in CELLS.items():
        parts = []
        for label, price in prices.items():
            n = break_even_plates(data, cell, price)
            parts.append(f"{label} {n:,}" if n else f"{label} never")
        print(f"{name}: plates a year to cover full cost: " + "; ".join(parts))

    print("\n--- 5. Days From a Run Closing to Chips ---")
    ms = data["mask_strategies"]
    rows = {
        "Bought masks, standard": ms["external_full_std"]["mask_lead_time_days"],
        "Bought masks, rush": ms["external_full"]["mask_lead_time_days"],
        f"Our masks, shipped ({SHIP_DAYS} days)": ms["inhouse_mask_writer"]["mask_lead_time_days"] + SHIP_DAYS,
        "Our masks, our fab": ms["inhouse_mask_writer"]["mask_lead_time_days"],
    }
    print(f"{'Masks':<30}{'Mask days':>10}{'Line at 2 days/layer':>22}{'Line at 0.75':>14}")
    for label, d in rows.items():
        print(f"{label:<30}{d:>10}{1 + d + 48 + 5:>22}{1 + d + 18 + 5:>14}")
    print("Includes 1 day of checks and 5 of test and packaging; 24 layers. No queue is included.")


def main() -> int:
    parser = argparse.ArgumentParser(description="Own mask shop with bought wafers, against buying both or owning both.")
    parser.add_argument("--assumptions", type=Path, default=DEFAULT_MPW_ASSUMPTIONS_PATH)
    args = parser.parse_args()
    print_report(json.loads(args.assumptions.read_text(encoding="utf-8")))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

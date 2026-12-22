#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
"""Can a few larger wafer customers pay for low-cost shuttle access?

gf_fill_model.py counts what fills a fab. This model asks what pays for it. Larger customers
pay less per wafer, so it prices each customer size on a line from our small-reorder price to
a volume foundry price, then asks:

1. What does a customer of each size contribute a year?
2. How many would cover each fab fixed-cost floor alone, and would their wafers fit?
3. With N larger customers signed, what shuttle slot price breaks even?

Small graduation reorders and shuttle costs are those of mpw_model.py. Demand is held fixed:
a lower slot price is not assumed to bring in more designs.
"""

from __future__ import annotations

import argparse
import json
import math
from dataclasses import asdict, dataclass
from pathlib import Path
from typing import Any

from mpw_model import evaluate_scale, evaluate_shuttle

DEFAULT_ASSUMPTIONS = Path(__file__).with_name("mpw_assumptions.json")
STRATEGY = "inhouse_mask_writer"
# key -> (label, total wafer capacity a month)
FLOORS = {
    "overseas_dedicated_mpw_fab_5k_wspm_annual_fixed_usd": ("Overseas 5k", 5_000),
    "us_dedicated_mpw_fab_5k_wspm_annual_fixed_usd": ("US 5k", 5_000),
    "us_hybrid_anchor_fab_20k_wspm_wsa_gap_target_usd": ("Hybrid 20k", 20_000),
}
SIZES = (15, 50, 100, 300, 1000)
SHUTTLES = (52, 150, 250)


@dataclass(frozen=True)
class Breakeven:
    slot_price_usd: float
    wafers_per_year: float
    fits: bool


def net_wafer_price(data: dict[str, Any], wafers: float, case: str) -> float:
    """Price per wafer net of packaging and test, for a customer buying `wafers` a year."""
    grad, mix = data["graduation_ladder"], data["customer_mix"]
    w0, w1 = grad["avg_wafers_per_graduated_design"], mix["volume_customer_wafers_per_year"]
    p0 = grad["graduation_wafer_asp_usd"] - grad["graduation_backend_and_test_per_wafer_usd"]
    p1 = mix["volume_wafer_price_usd"][case]
    t = min(1.0, max(0.0, math.log(wafers / w0) / math.log(w1 / w0)))
    return p0 * (p1 / p0) ** t


def customer_contribution(data: dict[str, Any], wafers: float, case: str) -> float:
    cost = data["graduation_ladder"]["graduation_marginal_wafer_cost_usd"]
    return wafers * (net_wafer_price(data, wafers, case) - cost)


def slot_direct_cost(data: dict[str, Any]) -> float:
    s = evaluate_shuttle(data, STRATEGY)
    return s.total_direct_cost_usd / s.paid_tiles


def breakeven_slot_price(
    data: dict[str, Any], shuttles: int, floor_key: str, customers: int, wafers: float, case: str
) -> Breakeven:
    """Slot price at which shuttles, small reorders and N larger customers cover the floor."""
    scale = evaluate_scale(data, shuttles, STRATEGY)
    contribution = scale.total_contribution_before_fab_fixed_usd + customers * customer_contribution(data, wafers, case)
    shortfall = data["fab_fixed_cost_benchmarks"][floor_key] - contribution
    used = scale.mpw_wafers_per_year + scale.graduation_wafers_per_year + customers * wafers
    return Breakeven(
        slot_price_usd=data["shuttle_economics"]["tile_price_usd"] + shortfall / scale.paid_tapeouts_per_year,
        wafers_per_year=used,
        fits=used <= FLOORS[floor_key][1] * 12,
    )


def with_conversion(data: dict[str, Any], rate: float) -> dict[str, Any]:
    return {**data, "graduation_ladder": {**data["graduation_ladder"], "conversion_rate": rate}}


def print_report(data: dict[str, Any]) -> None:
    cases = tuple(data["customer_mix"]["volume_wafer_price_usd"])
    floors = data["fab_fixed_cost_benchmarks"]
    print("=== Customer Mix: Who Pays for the Fab? ===")
    print("Prices net of packaging and test. The discount curve is an assumption.")

    print("\n--- 1. Contribution per Customer per Year, by Size ---")
    print(f"{'Wafers/yr':>9}" + "".join(f"{c + ' $/waf':>15}{'$/yr':>11}" for c in cases))
    for w in SIZES:
        print(f"{w:>9,}" + "".join(f"{net_wafer_price(data, w, c):>15,.0f}{customer_contribution(data, w, c):>11,.0f}" for c in cases))

    print("\n--- 2. Customers Needed to Cover the Floor Alone (share of total fab capacity) ---")
    print(f"{'Prices':<9}{'Wafers/yr':>9}" + "".join(f"{label:>18}" for label, _ in FLOORS.values()))
    for c in cases:
        for w in (15, 100, 1000):
            cells = []
            for key, (_, wspm) in FLOORS.items():
                n = math.ceil(floors[key] / customer_contribution(data, w, c))
                cells.append(f"{n:,} ({n * w / (wspm * 12):.0%})")
            print(f"{c:<9}{w:>9,}" + "".join(f"{x:>18}" for x in cells))
    print("Over 100% cannot be done. The hybrid fab's anchor customer already uses most of its capacity.")

    print("\n--- 3. Break-Even Slot Price with N Larger Customers ---")
    print(f"List price ${data['shuttle_economics']['tile_price_usd']:,}; direct cost ${slot_direct_cost(data):,.0f} a slot. x = wafers do not fit the fab.")
    mixes = ((0, 100), (10, 100), (50, 100), (10, 1000), (25, 1000), (40, 1000))
    for key, (label, _) in FLOORS.items():
        for c in cases:
            print(f"\n{label}, {c} volume prices")
            print(f"{'Shuttles/yr':<12}" + "".join(f"{('none' if n == 0 else f'{n} x {w:,}'):>12}" for n, w in mixes))
            for s in SHUTTLES:
                cells = (breakeven_slot_price(data, s, key, n, w, c) for n, w in mixes)
                print(f"{s:<12}" + "".join(f"{b.slot_price_usd:>11,.0f}{' ' if b.fits else 'x'}" for b in cells))


    key = next(iter(FLOORS))
    print("\n--- 4. If Fewer Designs Reorder: Break-Even Slot Price, Overseas 5k, 250 Shuttles ---")
    print(f"{'Conversion':<12}{'none':>12}" + "".join(f"{f'25 x 1,000 {c}':>20}" for c in cases))
    for rate in (0.12, 0.06, 0.03, 0.01):
        d = with_conversion(data, rate)
        base = breakeven_slot_price(d, 250, key, 0, 1000, cases[0]).slot_price_usd
        cells = (breakeven_slot_price(d, 250, key, 25, 1000, c).slot_price_usd for c in cases)
        print(f"{rate:<12.0%}{base:>12,.0f}" + "".join(f"{v:>20,.0f}" for v in cells))


def main() -> int:
    parser = argparse.ArgumentParser(description="Which customer mix covers fab fixed cost?")
    parser.add_argument("--assumptions", type=Path, default=DEFAULT_ASSUMPTIONS)
    parser.add_argument("--json", action="store_true", dest="as_json")
    args = parser.parse_args()
    data = json.loads(args.assumptions.read_text(encoding="utf-8"))
    if args.as_json:
        out = [
            {"floor": k, "prices": c, "shuttles": s, "customers": n, "wafers_each": 1000, **asdict(breakeven_slot_price(data, s, k, n, 1000, c))}
            for k in FLOORS for c in data["customer_mix"]["volume_wafer_price_usd"] for s in SHUTTLES for n in (0, 10, 25, 40)
        ]
        print(json.dumps(out, indent=2))
        return 0
    print_report(data)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

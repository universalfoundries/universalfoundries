#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
"""Price and direct cost of the three chip offers, on 50-wafer runs at 180 nm.

Full tile: every good bare chip. Quarter tile: a set number of bare chips. Small: a slice of a
shared chip, mounted on a board. Direct cost covers a design's share of masks, wafers, test and
delivery, at the usual 70% of slots sold. It leaves out the cost of keeping the fab and mask
shop open. Inputs are in the "offers" block of public_fab_assumptions.json.
"""

from __future__ import annotations

import json
from dataclasses import dataclass, replace
from pathlib import Path
from typing import Any

from cost_per_die import CostConfig, all_good_chips, compute_cost_per_die

DEFAULT_PATH = Path(__file__).with_name("public_fab_assumptions.json")


@dataclass(frozen=True)
class Offer:
    name: str
    price_usd: float
    chips: int
    direct_cost_usd: float

    @property
    def margin_usd(self) -> float:
        return self.price_usd - self.direct_cost_usd


def cost_config(o: dict[str, Any]) -> CostConfig:
    return CostConfig(
        wafers_per_cassette=o["wafers_per_run"],
        mask_cost_per_shuttle_usd=o["mask_usd_per_run"],
        custom_plates_per_shuttle=o["new_plates_per_run"],
    )


def full(o: dict[str, Any], stage: str = "early") -> Offer:
    b = all_good_chips(o["full_yield"][stage], o["wafers_per_run"], cfg=cost_config(o))
    return Offer("Full tile, all good chips, bare", o["price_usd"]["full"], b.order_qty_chips, b.slot_direct_total_usd)


def quarter(o: dict[str, Any], stage: str = "early", chips: int | None = None, fulfillment: str = "bare_die") -> Offer:
    n, y = chips or o["quarter_chips"], o["quarter_yield"][stage]
    b = compute_cost_per_die(n, y, 250, cost_config(o), fulfillment, tile_fraction=0.25)
    if b.cassettes_needed != 1:
        raise ValueError(f"{n} chips do not fit in one run")
    label = "bare" if fulfillment == "bare_die" else "packaged"
    return Offer(f"Quarter tile, {label}", o["price_usd"]["quarter"], n, b.slot_direct_total_usd)


def quarter_all(o: dict[str, Any], stage: str = "early") -> Offer:
    good = 26 * o["wafers_per_run"] * o["quarter_yield"][stage] * CostConfig().bare_die_handling_yield
    return replace(quarter(o, stage, int(good) - 2), name="Quarter tile, all good chips, bare")


def small(o: dict[str, Any], designs_per_chip: float, kit: bool = True) -> Offer:
    s, c = o["small"], CostConfig()
    package = (
        c.qfn_leadframe_per_die_usd + c.qfn_die_attach_and_wirebond_per_die_usd
        + c.qfn_mold_trim_mark_per_die_usd + c.qfn_final_test_and_inspect_per_die_usd
    ) / c.packaging_yield
    cost = full(o).direct_cost_usd / designs_per_chip + package + s["checks_usd"] + s["breakout_board_usd"] + s["postage_usd"]
    if kit:
        cost += s["demo_board_usd"]
    return Offer("Small design" + (", with demo board" if kit else ", chip on small board"), o["price_usd"]["small"], 1, cost)


def with_offer(mpw: dict[str, Any], o: dict[str, Any]) -> dict[str, Any]:
    """Shuttle assumptions changed to 50 wafers, bare chips and our flow's plates. Safe to apply twice."""
    b = all_good_chips(o["full_yield"]["early"], o["wafers_per_run"], cfg=cost_config(o))
    return {
        **mpw,
        "mask_strategies": {
            **mpw["mask_strategies"],
            "inhouse_mask_writer": {
                **mpw["mask_strategies"]["inhouse_mask_writer"],
                "custom_plates_per_shuttle": o["new_plates_per_run"],
                "marginal_mask_cost_per_shuttle_usd": o["mask_usd_per_run"],
            },
        },
        "reticle_and_tile": {**mpw["reticle_and_tile"], "wafers_per_shuttle": o["wafers_per_run"]},
        "shuttle_economics": {
            **mpw["shuttle_economics"],
            "tile_price_usd": o["price_usd"]["full"],
            "backend_dice_probe_pack_per_paid_tile_usd": b.slot_probe_and_saw_usd + b.slot_qfn_packaging_and_ship_usd,
        },
    }


def main() -> int:
    import argparse
    from public_fab_budget import main_plan

    parser = argparse.ArgumentParser(description="Price and direct cost of the three chip offers at 180 nm.")
    parser.add_argument("--50-wafer", action="store_true", dest="legacy_50", help="use the earlier 50-wafer, 26-plate offer")
    args = parser.parse_args()
    o = json.loads(DEFAULT_PATH.read_text(encoding="utf-8"))["offers"] if args.legacy_50 else main_plan()["offers"]
    n = o["small"]["designs_per_chip"]
    print(f"=== Three Chip Offers, {o['wafers_per_run']}-Wafer Runs at 180 nm ({o['new_plates_per_run']} new plates) ===")
    print(f"{'Offer':<44}{'Price':>8}{'Chips':>8}{'Direct cost':>13}{'Left over':>11}{'Price a chip':>14}")
    rows = [full(o), full(o, "mature"), quarter(o), quarter(o, chips=10, fulfillment="qfn48"),
            quarter(o, chips=100, fulfillment="qfn48"), quarter_all(o), small(o, n), small(o, n, kit=False)]
    rows[1] = replace(rows[1], name="Full tile, all good chips, mature yield")
    for r in rows:
        each = f"${r.price_usd / r.chips:,.2f}"
        print(f"{r.name:<44}{f'${r.price_usd:,.0f}':>8}{r.chips:>8,}{f'${r.direct_cost_usd:,.0f}':>13}{f'${r.margin_usd:,.0f}':>11}{each:>14}")
    print("\nSmall design, direct cost by how many designs share the chip:")
    print(f"{'Designs sharing':<18}{'With demo board':>17}{'Small board only':>18}")
    for k in (20, 40, 80, 158, 300):
        print(f"{k:<18}{f'${small(o, k).direct_cost_usd:,.0f}':>17}{f'${small(o, k, False).direct_cost_usd:,.0f}':>18}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

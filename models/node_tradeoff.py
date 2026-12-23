#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
"""How much money each process node needs, and what the extra money buys.

Uses the budget in public_fab_budget.py and swaps in a fab price, process qualification, staff,
running cost and masks for each node. "Logic" is ideal scaling, (180 / node) squared, which
overstates the gain for real designs. Staff and running costs below 180 nm are guesses.
"""

from __future__ import annotations

import argparse
import copy
import json
from dataclasses import asdict, dataclass
from pathlib import Path
from typing import Any

from public_fab_budget import DEFAULT_PATH as BUDGET_PATH
from public_fab_budget import capital, running_cost

DEFAULT_PATH = Path(__file__).with_name("node_tradeoff_assumptions.json")
REGION = "Southeast Asia"


@dataclass(frozen=True)
class Node:
    nm: int
    open_usd: tuple[float, float]
    yearly_usd: tuple[float, float]
    logic: float
    masks_per_design_usd: tuple[float, float]
    turnaround_days: float
    open_kit: str

    def five_year_cost(self, end: int) -> float:
        return self.open_usd[end] + 5 * self.yearly_usd[end]


def budget_for(budget: dict[str, Any], n: dict[str, Any], base_fab: list[float]) -> dict[str, Any]:
    b = copy.deepcopy(budget)
    items = {c["item"]: c for c in b["capital"]}
    for i, end in enumerate(("low", "high")):
        items["Buy a running 200 mm fab"][f"{end}_usd"] = n["fab_usd"][i]
        items["Bring up and qualify the open process"][f"{end}_usd"] = n["qualify_usd"][i]
        if not n["own_masks"]:
            items["Mask shop"][f"{end}_usd"] = 0
        # Tools cost more to replace in proportion to what the fab cost.
        b["running"]["tool_replacement_usd"][end] *= n["fab_usd"][i] / base_fab[i]
    b["running"]["staff"], b["running"]["non_staff_fixed_usd"] = n["staff"], n["non_staff_usd"]
    return b


def evaluate(cfg: dict[str, Any], budget: dict[str, Any]) -> list[Node]:
    base, out = cfg["nodes"][0], []
    for n in cfg["nodes"]:
        b = budget_for(budget, n, base["fab_usd"])
        phase = b["build_phase"]
        yearly = tuple(running_cost(b, REGION, e) for e in ("low", "high"))
        opening = tuple(
            capital(b, e) + yearly[i] * phase["years"][e] * phase["share_of_running_cost"][e]
            for i, e in enumerate(("low", "high"))
        )
        mask_days = cfg["own_mask_days"] if n["own_masks"] else cfg["bought_mask_days"]
        out.append(Node(
            nm=n["nm"], open_usd=opening, yearly_usd=yearly, logic=(base["nm"] / n["nm"]) ** 2,
            masks_per_design_usd=tuple(m / cfg["paid_designs_per_run"] for m in n["mask_set_usd"]),
            turnaround_days=n["masks"] * cfg["days_per_mask_layer"] + mask_days + cfg["other_days"],
            open_kit=n["open_kit"],
        ))
    return out


def new_fab_usd(cfg: dict[str, Any], nm: int, wspm: int = 5000) -> tuple[float, float]:
    """A new 300 mm fab at large-fab cost per wafer, and with a small-fab penalty."""
    s = cfg["small_fab"]
    large = cfg["new_fab_usd_per_yearly_wafer"][str(nm)] * wspm * 12
    return large, large * (s["reference_wspm"] / wspm) ** (1 - s["scale_exponent"])


def r(pair: tuple[float, float], scale: float = 1e6) -> str:
    lo, hi = (f"{x / scale:,.0f}" for x in pair)
    return lo if lo == hi else f"{lo}-{hi}"


def main() -> int:
    parser = argparse.ArgumentParser(description="Money needed and what it buys at each process node.")
    parser.add_argument("--json", action="store_true", dest="as_json")
    args = parser.parse_args()
    cfg, budget = (json.loads(p.read_text(encoding="utf-8")) for p in (DEFAULT_PATH, BUDGET_PATH))
    nodes = evaluate(cfg, budget)
    if args.as_json:
        print(json.dumps([asdict(n) for n in nodes], indent=2))
        return 0
    print("=== Money Needed by Process Node (5,000 wafers a month, Southeast Asia, $M) ===")
    print(f"{'Node':<8}{'To open':>14}{'Each year':>12}{'Open + 5 years':>17}{'Logic':>8}{'Masks per design':>20}{'...per unit of logic':>22}{'Days':>6}  Open kit")
    for n in nodes:
        five = (n.five_year_cost(0), n.five_year_cost(1))
        per = tuple(m / n.logic for m in n.masks_per_design_usd)
        print(f"{f'{n.nm} nm':<8}{r(n.open_usd):>14}{r(n.yearly_usd):>12}{r(five):>17}{f'{n.logic:.1f}x':>8}"
              f"{'$' + r(n.masks_per_design_usd, 1):>20}{'$' + r(per, 1):>22}{n.turnaround_days:>6.0f}  {n.open_kit}")
    print("\nCosts are before income from chips. Days exclude any queue.")
    print("\nNew 300 mm fab at the same size, large-fab cost and with a small-fab penalty ($M):")
    for nm in (90, 65, 40, 28):
        print(f"{nm} nm: {r(new_fab_usd(cfg, nm))}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

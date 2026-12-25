#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
"""How small should a run be? Turnaround, chips and cost for runs of 5 to 50 wafers.

Adds a fixed time for every lot at every tool, because loading and first-wafer checks do not shrink
with the lot. Without it, tiny runs would look faster than they are.
"""

from __future__ import annotations

import json
from typing import Any

from chip_offers import DEFAULT_PATH as OFFER_PATH
from chip_offers import full, quarter_all
from fab_line_sim import results
from fab_optimizer import load, runs_a_year, two_sets
from process_flow import plates
from voltage_menu import kept, options

SIZES = (50, 25, 10, 5)
RUNS_A_YEAR = (52, 360, 540, 720)  # 52 is the first year
SETUP_HOURS = 0.25  # our guess
HABITS = {"handling_hours": 0.25, "hold_factor": 1.1, "days_outside_line": 4}
MENU = ("3.3 V only", "Everything")


def case(opt: dict[str, Any], size: int, runs: int, setup: float, skip: set[str]) -> dict[str, Any]:
    good = {k: opt["good_upkeep"][k] for k in ("availability", "repair_hours")}
    lots = 2 if size >= 25 else 1
    return {**good, "wspm": runs * size / 12, "lots_per_run": lots, "setup_hours": setup, "set": {"wafers_per_run": size}, "menu": [(1, tuple(skip))]}


def main() -> int:
    opt, cfg, flow = load()
    start, _ = two_sets(opt, cfg, flow)
    menu = options(flow)
    todo = {(name, size, runs, SETUP_HOURS): (start, case(opt, size, runs, SETUP_HOURS, menu[name]))
            for name in MENU for size in SIZES for runs in RUNS_A_YEAR}
    todo |= {(name, size, 360, 0.0): (start, case(opt, size, 360, 0.0, menu[name])) for name in MENU for size in SIZES}
    for name in MENU:
        for size in SIZES:
            c = case(opt, size, 360, SETUP_HOURS, menu[name])
            todo[name, size, 360, "habits"] = (start, {**c, "set": {**c["set"], **HABITS}})
    got = results(todo, reps=5, years=1)
    offers = json.loads(OFFER_PATH.read_text(encoding="utf-8"))["offers"]
    each = offers["mask_usd_per_run"] / offers["new_plates_per_run"]
    for name in MENU:
        new = plates(kept(flow, menu[name])) - opt["goal"]["plates_kept_between_runs"]
        print(f"\n=== {name}: {new} new plates, one mask writer supplies {runs_a_year(opt, new):.0f} runs a year ===")
        print(f"{'':<11}{'Average days / nine in ten back by, at this many runs a year':^96}{'Full tile':^18}{'Quarter tile':^18}")
        print(f"{'Wafers':<11}{'360, no setup':>16}{'360, habits':>16}" + "".join(f"{r:>16}" for r in RUNS_A_YEAR) + f"{'Chips':>9}{'Cost':>9}{'Chips':>9}{'Cost':>9}")
        for size in SIZES:
            cells = []
            for runs, setup in ((360, 0.0), (360, "habits"), *((r, SETUP_HOURS) for r in RUNS_A_YEAR)):
                x = got[name, size, runs, setup]
                cells.append(f"{x['mean']:.0f} / {x['p90']:.0f}" if x["p90"] < 120 else "overloaded")
            o = {**offers, "wafers_per_run": size, "new_plates_per_run": new, "mask_usd_per_run": each * new}
            a = full(o)
            q = quarter_all(o)
            print(f"{size:<11}" + "".join(f"{c:>16}" for c in cells) + f"{a.chips:>9,}{f'${a.direct_cost_usd:,.0f}':>9}{q.chips:>9,}{f'${q.direct_cost_usd:,.0f}':>9}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

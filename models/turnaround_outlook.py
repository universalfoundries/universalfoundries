#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
"""Can we beat 60 days? Combined changes on the full process, at our simulated pace and at real fabs' pace."""

from __future__ import annotations

from typing import Any

from fab_line_sim import results
from fab_optimizer import load, two_sets
from process_flow import exposures
from turnaround_levers import TOP_WIRING, VIA_3, Case

PACES = (2.0, 2.5)  # days a mask layer at most surveyed fabs, docs/engineer-question-research.md


def at_pace(days: float, outside: float, factor: float) -> float:
    """The same run if everything inside the line took longer by this factor."""
    return outside + (days - outside) * factor


def cases() -> tuple[dict[str, Case], int]:
    opt, cfg, flow = load()
    start, _ = two_sets(opt, cfg, flow)
    good = {k: opt["good_upkeep"][k] for k in ("availability", "repair_hours")}
    three = tuple(s["id"] for s in flow["steps"] if s["module"] in TOP_WIRING or s["id"] in VIA_3)
    small = {"wafers_per_run": 25}
    habits = {"handling_hours": 0.25, "hold_factor": 1.1, "days_outside_line": 4}
    half = cfg["wspm"] / 2

    def one(values: dict[str, Any] | None = None, **change: Any) -> Case:
        return start, {**good, **change, "set": values or {}}

    return {
        "Our plan: 50 wafers, five metals": one(),
        "50 wafers, better habits": one(habits),
        "50 wafers, three metals, better habits": one(habits, skip=three),
        "25 wafers, same number of runs": one(small, wspm=half),
        "25 wafers, twice as many runs": one(small),
        "25 wafers, better habits": one({**small, **habits}, wspm=half),
        "25 wafers, three metals, better habits": one({**small, **habits}, wspm=half, skip=three),
        "Our plan, tools as in the cautious case": (start, {}),
        "25 wafers, tools as in the cautious case": (start, {"wspm": half, "set": small}),
    }, exposures(flow["steps"])


def main() -> int:
    todo, layers = cases()
    got = results(todo)
    outside = {k: c.get("set", {}).get("days_outside_line", 8) for k, (_, c) in todo.items()}
    plan = got["Our plan: 50 wafers, five metals"]["mean"]
    ours = (plan - 8) / layers
    print(f"Our plan runs at {ours:.2f} days a mask layer. Average days, with nine in ten back by:\n")
    print(f"{'':<42}{'Simulated':>12}" + "".join(f"{f'At {p}':>12}" for p in PACES))
    for name, x in got.items():
        cells = [f"{at_pace(x['mean'], outside[name], f):.0f} / {at_pace(x['p90'], outside[name], f):.0f}" for f in (1, *(p / ours for p in PACES))]
        print(f"{name:<42}" + "".join(f"{c:>12}" for c in cells))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

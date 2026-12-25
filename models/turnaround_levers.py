#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
"""Which changes would shorten turnaround most? Simulated on the 90-tool starting set with good upkeep."""

from __future__ import annotations

from typing import Any

from fab_line_sim import results
from fab_optimizer import Counts, Line, load, two_sets

Case = tuple[Counts, dict[str, Any]]
TOP_WIRING = {"Metal 4", "Metal 5"}
VIA_3 = {"ILD3", "ILD3CMP", "ILD3CAP", "V3", "V3E", "V3B", "V3W", "V3CMP"}
FIRST_WIRING_STEP = "CESL"  # everything before it makes transistors


def time_split(line: Line, average_days: float) -> dict[str, float]:
    """Where the average run's days go. Waiting is what is left after the rest."""
    opt = line.opt
    in_line = (average_days - opt["goal"]["days_outside_line"]) / opt["hold_factor"]["value"]
    work = sum(n * line.lot_hours(p) for p, n in line.visits.items()) / 24
    moving = sum(line.visits.values()) * opt["handling_hours"]["value"] / 24
    return {
        "Tools working on the wafers": work,
        "Moving and loading": moving,
        "Waiting for a tool, a repair or the other half": in_line - work - moving,
        "Holds, reviews and staffing gaps": in_line * (opt["hold_factor"]["value"] - 1),
        "Outside the line: checks, masks, test, shipping": opt["goal"]["days_outside_line"],
    }


def cases() -> tuple[dict[str, Case], dict[str, Case]]:
    """Each change alone, then changes added one after another."""
    opt, cfg, flow = load()
    start, full = two_sets(opt, cfg, flow)
    good = {k: opt["good_upkeep"][k] for k in ("availability", "repair_hours")}
    fewer_metals = tuple(s["id"] for s in flow["steps"] if s["module"] in TOP_WIRING or s["id"] in VIA_3)
    no_low_voltage = tuple(s["id"] for s in flow["steps"] if s["id"].startswith("LV"))

    def one(**change: Any) -> Case:
        return start, {**good, **change}

    alone = {
        "Starting set, good upkeep": one(),
        "Wafers finished up to the wiring in advance": one(from_step=FIRST_WIRING_STEP),
        "25-wafer runs, same number of runs": one(wspm=cfg["wspm"] / 2, set={"wafers_per_run": 25}),
        "Express: one run in ten goes first": one(express=0.1),
        "  the other nine": one(express=0.1, show_rest=True),
        "All 111 tools": (full, good),
        "Three metal layers, not five": one(skip=fewer_metals),
        "Tools ready 85%, not 80%": one(availability=0.85),
        "Leave out 1.8 V": one(skip=no_low_voltage),
        "Fill the fab to 80%": one(wspm=cfg["wspm"] * 0.8),
        "Moving a lot takes 15 minutes, not 30": one(set={"handling_hours": 0.25}),
        "Holds add 10%, not 25%": one(set={"hold_factor": 1.1}),
        "Repairs take 5 hours, not 10": one(repair_hours=5),
        "Five lots of 10 wafers, not two of 25": one(lots_per_run=5),
        "Test wafers and rework add 10%, not 25%": one(set={"extra_load": 1.1}),
        "Four days outside the line, not eight": one(set={"days_outside_line": 4}),
        "Furnace batches take 4 hours, not 6": one(set={"whole_run_hours": {"Furnace tube": 4}}),
        "One run a week, as in the first year": one(wspm=52 * 50 / 12),
    }
    steps: list[tuple[str, dict[str, Any], dict[str, float]]] = [
        ("Starting set, good upkeep", {}, {}),
        ("+ 15-minute moves and fewer holds", {}, {"handling_hours": 0.25, "hold_factor": 1.1}),
        ("+ four days outside the line", {}, {"days_outside_line": 4}),
        ("+ five small lots a run", {"lots_per_run": 5}, {}),
        ("+ tools ready 85%", {"availability": 0.85}, {}),
        ("Express runs on top of that", {"express": 0.1}, {}),
    ]
    stacked: dict[str, Case] = {}
    change, values = dict(good), {}
    for name, c, v in steps:
        change, values = {**change, **c}, {**values, **v}
        stacked[name] = (start, {**change, "set": dict(values)})
    change.pop("express")
    stacked["Wafers made in advance, on top of that"] = (start, {**change, "from_step": FIRST_WIRING_STEP, "set": dict(values)})
    return alone, stacked


def main() -> int:
    alone, stacked = cases()
    got = results({**{("alone", k): v for k, v in alone.items()}, **{("stacked", k): v for k, v in stacked.items()}})
    base = got["alone", "Starting set, good upkeep"]["mean"]
    opt, cfg, flow = load()
    print("=== Where the Days Go (90 tools, good upkeep) ===")
    for name, days in time_split(Line(opt, cfg, flow), base).items():
        print(f"{name:<50}{days:>6.1f}{days / base:>6.0%}")
    for kind, title in (("alone", "Each Change Alone"), ("stacked", "Added One After Another")):
        print(f"\n--- {title} ---\n{'':<50}{'Average':>8}{'Change':>8}{'9 in 10 by':>12}")
        for (k, name), x in got.items():
            if k == kind:
                print(f"{name:<50}{x['mean']:>8.0f}{x['mean'] - base:>+8.1f}{x['p90']:>12.0f}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

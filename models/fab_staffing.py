#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
"""How many people the fab needs, by role, from the work the simulated line creates."""

from __future__ import annotations

import json
from pathlib import Path
from typing import Any

from fab_optimizer import Line, by_tool, load, two_sets
from process_flow import exposures

DEFAULT_PATH = Path(__file__).with_name("fab_staffing_assumptions.json")
SIZES = ("Lean", "Middle", "Heavy")


def load_staffing() -> dict[str, Any]:
    return json.loads(DEFAULT_PATH.read_text(encoding="utf-8"))


def lot_visits_a_day(line: Line) -> float:
    return 24 * sum(line.arrivals(p) for p in line.visits)


def staff(cfg: dict[str, Any], line: Line, tools: int, i: int) -> dict[str, float]:
    """People by role. i picks the lean, middle or heavy end of every range."""
    def v(key: str) -> float:
        return cfg[key]["value"][i]

    cover = v("people_per_post")
    loading = lot_visits_a_day(line) * v("minutes_per_lot_visit") / 60 / 24  # people busy at any moment
    repairs = tools * (1 - line.availability) * v("hands_on_share_of_downtime") * v("technicians_per_job")
    out = {
        "Operators": loading / v("operator_workload") * cover,
        "Maintenance technicians": max(repairs / v("technician_workload"), cfg["technician_areas"]["value"]) * cover,
    }
    out |= {name: x["posts"][i] * cover for name, x in cfg["round_the_clock_posts"].items()}
    return out | {name: float(x["people"][i]) for name, x in cfg["day_jobs"].items()}


def main() -> int:
    cfg, (opt, tools, flow) = load_staffing(), load()
    start, full = two_sets(opt, tools, flow)
    good = {k: opt["good_upkeep"][k] for k in ("availability", "repair_hours")}
    plans = {"90 tools, good upkeep": (Line(opt, tools, flow, **good), start), "111 tools, cautious": (Line(opt, tools, flow), full)}
    print(f"Lots loaded a day: {lot_visits_a_day(plans['111 tools, cautious'][0]):.0f}")
    totals = {}
    for name, (line, counts) in plans.items():
        n = sum(by_tool(line, counts).values())
        cols = [staff(cfg, line, n, i) for i in range(3)]
        print(f"\n=== {name} ===\n{'':<50}" + "".join(f"{s:>8}" for s in SIZES))
        for role in cols[0]:
            print(f"{role:<50}" + "".join(f"{c[role]:>8.0f}" for c in cols))
        totals[name] = [sum(c.values()) for c in cols]
        print(f"{'Total':<50}" + "".join(f"{t:>8.0f}" for t in totals[name]))
        print(f"{'Staff per tool':<50}" + "".join(f"{t / n:>8.1f}" for t in totals[name]))
    layers = tools["wspm"] * 12 / 365 * exposures(flow["steps"])
    survey = cfg["survey"]
    print(f"\nMask layers a day: {layers:,.0f}")
    print(f"At the survey's productivity: {layers / survey['best_layers_per_person_day']:.0f}-{layers / survey['typical_low']:.0f} staff, "
          f"of whom {layers / survey['best_layers_per_operator_day']:.0f}-{layers / survey['low_layers_per_operator_day']:.0f} operators")
    budget, ai = tools["running"]["staff"], tools["ai"]["speedup"]
    print(f"Budget: {budget} staff, {layers / budget:.1f} layers per person a day")
    cover = cfg["people_per_post"]["value"][1]
    print(f"AI {ai}x: {budget / ai:.0f} staff, about {budget / ai / cover:.1f} on site at a time; "
          f"the emergency team alone needs {cfg['emergency_team']['value']}, or {cfg['emergency_team']['value'] * cover:.0f} staff")
    line = plans["90 tools, good upkeep"][0]
    mid = staff(cfg, line, 90, 1)
    print("\nMiddle case, change in staff from one change at a time:")
    for label, ready in (("Tools ready 85%", 0.85), ("Tools ready 75%", 0.75), ("Tools ready 90%", 0.9)):
        other = Line(opt, tools, flow, availability=ready, repair_hours=line.repair)
        print(f"  {label:<48}{sum(staff(cfg, other, 90, 1).values()) - sum(mid.values()):>+6.0f}")
    small = Line(opt, tools, flow, **good, lots_per_run=5)
    print(f"  {'Five lots a run, not two':<48}{sum(staff(cfg, small, 90, 1).values()) - sum(mid.values()):>+6.0f}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
"""Does the 30-day plan survive what public sources say about small lots and old tools?

Starts from the 83 tools in fast_fab.py, changes one guess at a time, then all together, and buys tools until
nine runs in ten are back in 30 days again. Sources: docs/small-fab-evidence.md.
"""

from __future__ import annotations

from typing import Any

from fab_line_sim import results
from fab_optimizer import Counts, by_tool, load, opening
from fab_staffing import load_staffing, staff
from fast_fab import ALL, FILLS, GOAL_DAYS, QUICK, SPARE, SPREAD_YEARS, change, cheapest, line_for, r, slot_cost, tools_in, yearly
from process_flow import load as load_flow
from process_flow import plates
from voltage_menu import kept, options
from used_tool_fab import ai_speedup

SETUP_HOURS, HOLDS, EXTRA = 0.5, 1.25, 1.5  # a lot at a tool, time on hold, and all wafers for each customer wafer
REPAIR_HOURS = 8  # routine: averages were 3 to 7 hours in 1990s fabs, and our tools are older
OUTAGES = (0.5, 21)  # a year for each tool, and days: a guess, because no source counts them
SPARES = (0.5, 7)  # the same outages, if we hold parts or a donor machine
READY = {"implanter": 0.725, "Etch": 0.775, "insulator": 0.775, "Gap-fill": 0.775, "Tungsten dep": 0.775}  # with scheduled service
READY_OTHERS = 0.85
SIM = {"reps": 6, "years": 1.5}


def ready(groups: Any) -> dict[str, float]:
    return {p: next((a for word, a in READY.items() if word in p), READY_OTHERS) for p in groups}


def safer(runs: int, groups: Any, outages: tuple[float, float] = OUTAGES, skip: tuple[str, ...] = (), extra: float = EXTRA, size: int = 5) -> dict[str, Any]:
    c = change(size, runs, True, True, extra_load=extra, hold_factor=HOLDS)
    return {**c, "setup_hours": SETUP_HOURS, "repair_hours": REPAIR_HOURS, "ready": ready(groups), "outages": outages, "menu": [(1, skip)]}


def buy(counts: Counts, c: dict[str, Any], line: Any, most: int = 40) -> list[tuple[Counts, dict[str, float]]]:
    """Add the two tools that save most time per dollar, again and again, until the goal is met with half a day to spare."""
    path = [(counts, results({0: (counts, c)}, **SIM)[0])]
    while path[-1][1]["p90"] > GOAL_DAYS - 0.5 and len(path) <= most // 2:
        now, was = path[-1]
        got = results({p: ({**now, p: now[p] + 1}, c) for p in now}, reps=4, years=1)
        base = results({0: (now, c)}, reps=4, years=1)[0]
        gain = {p: (base["mean"] - x["mean"] + base["p90"] - x["p90"]) / line.mid_usd({p: 1}) for p, x in got.items()}
        best = sorted(gain, key=gain.get, reverse=True)[:2]
        then = {p: n + (p in best) for p, n in now.items()}
        path.append((then, results({0: (then, c)}, **SIM)[0]))
    return path


def money(tools: Counts, runs: int, size: int = 5) -> dict[str, tuple[float, float]]:
    """What these tools cost to open and run in an existing cleanroom, and what one full-tile 3.3 V design costs."""
    opt, cfg, flow = load()
    line, ai = line_for(change(size, runs, True, True)), ai_speedup(cfg)
    counts = by_tool(line, tools)
    people = sum(staff(load_staffing(), line, sum(counts.values()), 1).values())
    new = plates(kept(flow, options(flow)[QUICK])) - opt["goal"]["plates_kept_between_runs"]
    slots, chips, direct = slot_cost(size, new, FILLS[0])
    opened, new_site = (opening(cfg, counts, line.grows, case=c) for c in ("existing_cleanroom", "new_site"))
    year = yearly(cfg, counts, line.grows, people)
    share = tuple(y / runs / slots for y in year)
    return {"staff": (people, people), "open": opened, "year": year,
            "open, AI": opening(cfg, counts, line.grows, case="existing_cleanroom", speedup=ai), "year, AI": yearly(cfg, counts, line.grows, tuple(people / x for x in ai)),
            "existing cleanroom saves": tuple(n - o for n, o in zip(new_site, opened)), "design, share": share, "design": tuple(x + direct for x in share),
            "chip": tuple((x + direct) / chips for x in share), "design, opening": tuple(o / SPREAD_YEARS / runs / slots for o in opened)}


def main() -> int:
    opt, cfg, flow = load()
    skip = tuple(options(flow)[QUICK])
    plan = change(5, 360, True, True)
    small = cheapest({"plan": (plan, QUICK)})["plan"][0]
    start = {**small, SPARE: small[SPARE] + 1}
    base, line = {**plan, "menu": [(1, skip)]}, line_for(plan)
    tests = {
        "As planned": base,
        "Setup 30 minutes, not 15": {**base, "setup_hours": SETUP_HOURS},
        "Holds add 25%, not 10%": {**safer(360, start, (0, 0), skip, 1.25), "setup_hours": 0.25, "repair_hours": 10, "ready": {}},
        "50% extra wafers, not 25%": {**change(5, 360, True, True, extra_load=EXTRA), "menu": [(1, skip)]},
        "Ready time by type, 8-hour repairs": {**base, "repair_hours": REPAIR_HOURS, "ready": ready(start)},
        "Long outages": {**base, "outages": OUTAGES},
        "Long outages, with spares on the shelf": {**base, "outages": SPARES},
        "All of them": safer(360, start, skip=skip),
        "All of them, with spares on the shelf": safer(360, start, SPARES, skip),
        "All of them, 180 runs a year": safer(180, start, skip=skip, extra=2.0),
        "All of them, 52 runs a year": safer(52, start, skip=skip, extra=3.0),
        "All of them, 52 runs, with spares": safer(52, start, SPARES, skip, 3.0),
    }
    print(f"=== {tools_in(line, start)} Tools, 5 Wafers, 3.3 V ===\n{'':<44}{'Average':>8}{'9 in 10':>9}")
    for name, x in results({k: (start, c) for k, c in tests.items()}, reps=10, years=1.5).items():
        print(f"{name:<44}{x['mean']:>8.1f}{x['p90']:>9.1f}", flush=True)
    for name, outages in (("with spares", SPARES), ("without spares", OUTAGES)):
        c = safer(360, start, outages, skip)
        path = buy(start, c, line)
        print(f"\n=== Buying Tools, All Changes, 360 Runs, {name} ===")
        for counts, x in path:
            print(f"{tools_in(line, counts)} tools: {x['mean']:.1f}, {x['p90']:.1f}")
        final = path[-1][0]
        more = {p: n - start[p] for p, n in final.items() if n > start[p]}
        print("Added:", ", ".join(f"{p} +{n}" for p, n in more.items()))
        print("To open, $M:", r(opening(cfg, by_tool(line, final), line.grows, case="existing_cleanroom")))
        for runs in (360, 52):
            print(f"{runs} runs:", "; ".join(f"{k} {r(v, 1e6 if k.split(',')[0] in ('open', 'year', 'existing cleanroom saves') else 1)}" for k, v in money(final, runs).items()))
        again = results({"goal": (final, c), "52 runs": (final, safer(52, start, outages, skip, 3.0)), "every voltage": (final, {**c, "menu": [(1, ())]}),
                         **{f"redraft, {n}": (final, {**c, "redraft": True, "menu": [(1, tuple(o))]}) for n, o in options(load_flow()).items()},
                         **{f"with fallbacks, {n}": (final, {**c, "redraft": "fallbacks", "menu": [(1, tuple(options(load_flow())[n]))]}) for n in ("3.3 to 10 V", ALL)}}, reps=16, years=1.5)
        print("; ".join(f"{k} {x['mean']:.1f}/{x['p90']:.1f}" for k, x in again.items()), flush=True)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

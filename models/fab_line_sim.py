#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
"""Follow every run through every step of the line, with random breakdowns.

Checks the quick formula in fab_optimizer.py, which cannot see one half of a run waiting for the other,
and shows how much turnaround varies from run to run. Runs start at even intervals, because we choose
when they close. Lots queue first come, first served, except that implanters take lots needing the element
they are already set up for first. A lot on a broken tool waits for a routine repair. In a long outage,
it goes back to the front of the queue for another tool.
"""

from __future__ import annotations

import heapq
import random
from collections import deque
from concurrent.futures import ProcessPoolExecutor
from itertools import count
from typing import Any

from fab_optimizer import Counts, Line, by_tool, current, load, load_case, two_sets

YEAR = 8760.0
WARM_UP = YEAR / 2  # several times longer than a run spends in the line


def route(line: Line) -> list[tuple[str, str, str]]:
    """The pool used at each visit, in order, with the element for implants and the step. Measurement visits are spread evenly along the line."""
    front, seq = set(line.opt["front_end"]), []
    for s in line.flow["steps"]:
        zone = "front" if s["module"] in front else "back"
        for tool in s["tools"]:
            seq += [(p["pool"], s.get("source", ""), s["id"]) for p in line.opt["pools"] if p["tool"] == tool and "visits" not in p
                    and s["id"] in p.get("steps", [s["id"]]) and p.get("zone", zone) == zone]
    placed = [(i + 0.5, v) for i, v in enumerate(seq)]
    for p in line.opt["pools"]:
        n = p.get("visits", 0)
        placed += [((k + 0.75) / n * len(seq), (p["pool"], "", "")) for k in range(n)]
    return [v for _, v in sorted(placed)]


def shorten(seq: list[tuple[str, str, str]], skip: tuple[str, ...]) -> list[tuple[str, str, str]]:
    """The route without some steps, and with measurement visits cut in proportion."""
    keep = sum(v[2] != "" and v[2] not in skip for v in seq) / sum(v[2] != "" for v in seq)
    out, owed = [], 0.0
    for v in seq:
        if v[2] == "":
            owed += keep
            if owed >= 1 - 1e-9:
                owed -= 1
                out.append(v)
        elif v[2] not in skip:
            out.append(v)
    return out


def simulate(counts: Counts, change: dict[str, Any], seed: int, years: float, random_starts: bool = False) -> list[float]:
    """Days from run close to chips shipped, for each run started after the warm-up.

    express: share of runs that go to the front of every queue. Only their days are returned,
    or only the other runs' days if show_rest is set.
    menu: (share of runs, steps they leave out) for each option offered. show picks the option whose days are returned.
    sizes: wafers in a run for each option, where they differ. first: options that go to the front of every queue.
    ready: share of time ready for each pool, where it differs from the line's.
    outages: (how many a year for each tool, average days), for rare long ones on top of routine repairs.
    from_step: start the clock when a run reaches this step, for wafers made ahead of time.
    """
    change = dict(change)
    express, from_step = change.pop("express", 0), change.pop("from_step", None)
    show_rest = change.pop("show_rest", False)
    ready_share, (outages, outage_days) = change.pop("ready", {}), change.pop("outages", (0, 0))
    menu, show = change.pop("menu", [(1, ())]), change.pop("show", 0)
    sizes, first = change.pop("sizes", None), change.pop("first", ())
    opt, cfg, flow, rest = load_case(change)
    line, rng = Line(opt, cfg, flow, **rest), random.Random(seed)
    seq = route(line)
    seqs = [shorten(seq, skip) for _, skip in menu]
    option: dict[int, int] = {}  # run -> menu option
    clocks = [next(k for k, v in enumerate(s) if from_step in (None, v[2])) for s in seqs]
    fast: set[int] = set()
    share = {p: ready_share.get(p, line.availability) for p in counts}
    up = {p: line.repair * a / (1 - a) for p, a in share.items()}  # hours between routine repairs
    cv2, handling = opt["run_variability"], opt["handling_hours"]["value"]
    whole = {p: line.tool_of[p] in opt["whole_run_hours"] for p in counts}
    hours = [{p: line.lot_hours(p, n) for p in counts} for n in sizes or [None] * len(menu)]
    idle: dict[str, set[int]] = {p: set(range(n)) for p, n in counts.items()}
    queue: dict[str, deque] = {p: deque() for p in counts}
    work: dict[tuple[str, int], list] = {}  # tool -> [lots, finish time or hours left, ticket]
    setup: dict[tuple[str, int], str] = {}  # implanter -> element it is set up for
    broken: dict[tuple[str, int], int] = {}  # tool -> what is wrong with it: 1 for a routine repair, 2 for both at once
    joining: dict[tuple[int, int], int] = {}
    left: dict[int, list] = {}  # run -> [start, lots still in the line]
    out: list[float] = []
    ticket, events = count(), []

    def at(t: float, kind: str, *data: Any) -> None:
        heapq.heappush(events, (t, next(ticket), kind, data))

    def feed(now: float, pool: str) -> None:
        while queue[pool] and idle[pool]:
            lot, extra = queue[pool][0], 0.0
            if line.sources[pool]:
                ready = {setup.get((pool, i)): i for i in idle[pool]}
                lot = lot if lot[0] in fast else next((x for x in queue[pool] if seqs[option[x[0]]][x[1]][1] in ready), lot)
                need = seqs[option[lot[0]]][lot[1]][1]
                tool = (pool, ready[need] if need in ready else min(idle[pool]))
                extra = 0.0 if need in ready else line.changeover
                idle[pool].remove(tool[1])
                setup[tool] = need
            else:
                tool = (pool, idle[pool].pop())
            queue[pool].remove(lot)
            finish, tag = now + extra + rng.gammavariate(1 / cv2, hours[option[lot[0]]][pool] * cv2), next(ticket)
            work[tool] = [lot, finish, tag]
            at(finish, "done", tool, tag)

    for p, n in counts.items():
        for i in range(n):
            at(rng.expovariate(1 / up[p]), "fail", (p, i), False)
            if outages:
                at(rng.expovariate(outages / YEAR), "fail", (p, i), True)
    at(0, "start", 0)
    end = WARM_UP + years * YEAR
    while events:
        now, _, kind, data = heapq.heappop(events)
        if now > end:
            break
        if kind == "start":
            run = data[0]
            left[run] = [now, line.split]
            option[run] = rng.choices(range(len(menu)), [share for share, _ in menu])[0] if len(menu) > 1 else 0
            if option[run] in first or (express and rng.random() < express):
                fast.add(run)
            for _ in range(line.split):
                at(now, "arrive", run, 0)
            at(now + (rng.expovariate(line.runs_per_hour) if random_starts else 1 / line.runs_per_hour), "start", run + 1)
        elif kind == "arrive":
            run, k = data
            steps = seqs[option[run]]
            if k == clocks[option[run]] > 0:
                left[run][0] = now  # the last lot to arrive sets it
            if k == len(steps):
                left[run][1] -= 1
                if not left[run][1]:
                    begun = left.pop(run)[0]
                    if begun >= WARM_UP and option[run] == show and (not express or (run in fast) != show_rest):
                        out.append(opt["goal"]["days_outside_line"] + (now - begun) * opt["hold_factor"]["value"] / 24)
                continue
            pool, lots = steps[k][0], 1
            if whole[pool]:
                joining[run, k] = joining.get((run, k), 0) + 1
                if joining[run, k] < line.split:
                    continue
                lots = line.split
                del joining[run, k]
            if run in fast:
                ahead = sum(x[0] in fast for x in queue[pool])
                queue[pool].insert(ahead, (run, k, lots))
            else:
                queue[pool].append((run, k, lots))
            feed(now, pool)
        elif kind == "done":
            tool, tag = data
            if tool in broken or tool not in work or work[tool][2] != tag:
                continue
            run, k, lots = work.pop(tool)[0]
            for _ in range(lots):
                at(now + handling, "arrive", run, k + 1)
            idle[tool[0]].add(tool[1])
            feed(now, tool[0])
        elif kind == "fail":
            tool, long = data
            idle[tool[0]].discard(tool[1])
            if tool in work and tool not in broken:
                work[tool][1] -= now
            broken[tool] = broken.get(tool, 0) + 1
            at(now + rng.expovariate(1 / (outage_days * 24 if long else line.repair)), "fixed", tool, long)
            if long and tool in work:
                queue[tool[0]].appendleft(work.pop(tool)[0])
                feed(now, tool[0])
        else:
            tool, long = data
            at(now + rng.expovariate(outages / YEAR if long else 1 / up[tool[0]]), "fail", tool, long)
            broken[tool] -= 1
            if broken[tool]:
                continue
            del broken[tool]
            if tool in work:
                tag = next(ticket)
                work[tool][1:] = [now + work[tool][1], tag]
                at(work[tool][1], "done", tool, tag)
            else:
                idle[tool[0]].add(tool[1])
                feed(now, tool[0])
    return out


def results(cases: dict[str, tuple[Counts, dict[str, Any]]], reps: int = 8, years: float = 2, random_starts: bool = False) -> dict[str, dict[str, float]]:
    """Mean, 90th percentile and share within 60 days for each case, all run side by side."""
    with ProcessPoolExecutor() as pool:
        jobs = {name: [pool.submit(simulate, counts, change, seed, years, random_starts) for seed in range(reps)]
                for name, (counts, change) in cases.items()}
        out = {}
        for name, js in jobs.items():
            days = sorted(d for j in js for d in j.result()) or [float("inf")]  # an overloaded line may finish nothing
            out[name] = {"mean": sum(days) / len(days), "p90": days[int(0.9 * len(days))], "in_60": sum(d <= 60 for d in days) / len(days)}
    return out


def main() -> int:
    opt, cfg, flow = load()
    line = Line(opt, cfg, flow)
    start, best = two_sets(opt, cfg, flow)
    good = {k: opt["good_upkeep"][k] for k in ("availability", "repair_hours")}
    now = current(Line(opt, cfg, flow, fewest_per_group=1))
    cases = {
        "Current tools": (now, {}),
        "Current, good upkeep": (now, good),
        "Start set, good upkeep": (start, good),
        "Start set, cautious": (start, {}),
        "Full set, cautious": (best, {}),
        "Full set, good upkeep": (best, good),
        "Full, no changeovers": (best, {"changeover_hours": 0}),
        "Full, runs not split": (best, {"lots_per_run": 1}),
        "Full, tools ready 65%": (best, {"availability": 0.65}),
        "Full, repairs take 72 hours": (best, {"repair_hours": 72}),
        "Full, both": (best, {"availability": 0.65, "repair_hours": 72}),
        "Full, tools ready 85%": (best, {"availability": 0.85}),
        "Start set, 1,200 wafers a month": (start, {**good, "wspm": 1200}),
        "Fewer tools (formula 50 days)": (line.optimize(50), {}),
        "More tools (formula 40 days)": (line.optimize(40), {}),
    }
    print("=== Days From Run Close to Chips, Simulated ===")
    print(f"{'':<32}{'Tools':>6}{'Formula':>9}{'Average':>9}{'9 in 10 by':>12}{'Within 60':>11}")
    for name, x in results(cases).items():
        counts, change = cases[name]
        formula = Line(opt, cfg, flow, **change).days(counts)
        print(f"{name:<32}{sum(by_tool(line, counts).values()):>6}{formula:>9.0f}{x['mean']:>9.0f}{x['p90']:>12.0f}{x['in_60']:>11.0%}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

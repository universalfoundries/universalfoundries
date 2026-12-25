#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
"""Follow every run through every step of the line, with random breakdowns.

Checks the quick formula in fab_optimizer.py, which cannot see one half of a run waiting for the other,
and shows how much turnaround varies from run to run. Runs start at even intervals, because we choose
when they close. Lots queue first come, first served. A lot on a broken tool waits for the repair.
"""

from __future__ import annotations

import heapq
import random
from collections import deque
from concurrent.futures import ProcessPoolExecutor
from itertools import count
from typing import Any

from fab_optimizer import Counts, Line, by_tool, current, load

YEAR = 8760.0
WARM_UP = YEAR / 2  # several times longer than a run spends in the line


def route(line: Line) -> list[str]:
    """The pool used at each visit, in order. Measurement visits are spread evenly along the line."""
    front, seq = set(line.opt["front_end"]), []
    for s in load()[2]["steps"]:
        zone = "front" if s["module"] in front else "back"
        for tool in s["tools"]:
            seq += [p["pool"] for p in line.opt["pools"] if p["tool"] == tool and "visits" not in p
                    and s["id"] in p.get("steps", [s["id"]]) and p.get("zone", zone) == zone]
    placed = [(i + 0.5, p) for i, p in enumerate(seq)]
    for p in line.opt["pools"]:
        n = p.get("visits", 0)
        placed += [((k + 0.75) / n * len(seq), p["pool"]) for k in range(n)]
    return [p for _, p in sorted(placed)]


def simulate(counts: Counts, change: dict[str, float], seed: int, years: float, random_starts: bool = False) -> list[float]:
    """Days from run close to chips shipped, for each run started after the warm-up."""
    line, rng = Line(*load(), **change), random.Random(seed)
    opt, seq = line.opt, route(line)
    up = line.repair * line.availability / (1 - line.availability)
    cv2, handling = opt["run_variability"], opt["handling_hours"]["value"]
    whole = {p: line.tool_of[p] in opt["whole_run_hours"] for p in counts}
    hours = {p: line.lot_hours(p) for p in counts}
    idle: dict[str, set[int]] = {p: set(range(n)) for p, n in counts.items()}
    queue: dict[str, deque] = {p: deque() for p in counts}
    work: dict[tuple[str, int], list] = {}  # tool -> [lots, finish time or hours left, ticket]
    broken: set[tuple[str, int]] = set()
    joining: dict[tuple[int, int], int] = {}
    left: dict[int, list] = {}  # run -> [start, lots still in the line]
    out: list[float] = []
    ticket, events = count(), []

    def at(t: float, kind: str, *data: Any) -> None:
        heapq.heappush(events, (t, next(ticket), kind, data))

    def feed(now: float, pool: str) -> None:
        while queue[pool] and idle[pool]:
            tool = (pool, idle[pool].pop())
            finish, tag = now + rng.gammavariate(1 / cv2, hours[pool] * cv2), next(ticket)
            work[tool] = [queue[pool].popleft(), finish, tag]
            at(finish, "done", tool, tag)

    for p, n in counts.items():
        for i in range(n):
            at(rng.expovariate(1 / up), "fail", (p, i))
    at(0, "start", 0)
    end = WARM_UP + years * YEAR
    while events:
        now, _, kind, data = heapq.heappop(events)
        if now > end:
            break
        if kind == "start":
            run = data[0]
            left[run] = [now, line.split]
            for _ in range(line.split):
                at(now, "arrive", run, 0)
            at(now + (rng.expovariate(line.runs_per_hour) if random_starts else 1 / line.runs_per_hour), "start", run + 1)
        elif kind == "arrive":
            run, k = data
            if k == len(seq):
                left[run][1] -= 1
                if not left[run][1]:
                    begun = left.pop(run)[0]
                    if begun >= WARM_UP:
                        out.append(opt["goal"]["days_outside_line"] + (now - begun) * opt["hold_factor"]["value"] / 24)
                continue
            pool, lots = seq[k], 1
            if whole[pool]:
                joining[run, k] = joining.get((run, k), 0) + 1
                if joining[run, k] < line.split:
                    continue
                lots = line.split
                del joining[run, k]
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
            tool = data[0]
            broken.add(tool)
            idle[tool[0]].discard(tool[1])
            if tool in work:
                work[tool][1] -= now
            at(now + rng.expovariate(1 / line.repair), "fixed", tool)
        else:
            tool = data[0]
            broken.discard(tool)
            if tool in work:
                tag = next(ticket)
                work[tool][1:] = [now + work[tool][1], tag]
                at(work[tool][1], "done", tool, tag)
            else:
                idle[tool[0]].add(tool[1])
                feed(now, tool[0])
            at(now + rng.expovariate(1 / up), "fail", tool)
    return out


def results(cases: dict[str, tuple[Counts, dict[str, float]]], reps: int = 8, years: float = 2, random_starts: bool = False) -> dict[str, dict[str, float]]:
    """Mean, 90th percentile and share within 60 days for each case, all run side by side."""
    with ProcessPoolExecutor() as pool:
        jobs = {name: [pool.submit(simulate, counts, change, seed, years, random_starts) for seed in range(reps)]
                for name, (counts, change) in cases.items()}
        out = {}
        for name, js in jobs.items():
            days = sorted(d for j in js for d in j.result())
            out[name] = {"mean": sum(days) / len(days), "p90": days[int(0.9 * len(days))], "in_60": sum(d <= 60 for d in days) / len(days)}
    return out


def main() -> int:
    opt, cfg, flow = load()
    line = Line(opt, cfg, flow)
    best = line.optimize(opt["goal"]["formula_days"])
    now = current(Line(opt, cfg, flow, fewest_per_group=1))
    cases = {
        "Current tools": (now, {}),
        "Best tools": (best, {}),
        "Best, runs not split": (best, {"lots_per_run": 1}),
        "Best, tools ready 65%": (best, {"availability": 0.65}),
        "Best, repairs take 72 hours": (best, {"repair_hours": 72}),
        "Best, both": (best, {"availability": 0.65, "repair_hours": 72}),
        "Best, tools ready 85%": (best, {"availability": 0.85}),
        "Best, 1,250 wafers a month": (best, {"wspm": 1250}),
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

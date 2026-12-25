#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
"""What fab brings 50 working chips back 30 days after a run closes?

Chooses tools for 5- and 10-wafer runs and checks every set by following runs through the line. The formula
in fab_optimizer.py only suggests sets to try, because it misjudges groups that have one tool.
"""

from __future__ import annotations

import json
from dataclasses import replace
from typing import Any

from chip_offers import DEFAULT_PATH as OFFER_PATH
from chip_offers import cost_config, quarter_all
from cost_per_die import all_good_chips
from fab_line_sim import results, route
from fab_optimizer import Counts, Line, by_tool, load, load_case, opening, runs_a_year, two_sets, with_tools
from fab_staffing import load_staffing, staff
from process_flow import plates
from public_fab_budget import base_plan, running_cost
from run_size import HABITS, SETUP_HOURS
from used_tool_fab import REGION, plan
from voltage_menu import kept, options

GOAL_DAYS, GOAL_SHARE, CHIPS = 30, 0.9, 50
QUICK, ALL = "3.3 V only", "Everything"
LONG_OUTAGE = {"chance_a_year": 0.02, "days": 30}  # our guess: a part for an old tool cannot be found quickly
WRITE_MINUTES = (45, 85)  # one plate on a new laser writer, one pass or two, docs/mask-shop.md
SPARE = "Furnace: other oxide"  # the group that chokes first when test wafers grow
FILLS = (0.7, 0.4)  # share of slots sold: our usual assumption, and a slow first year
SPREAD_YEARS = 10  # to share out the opening cost
SIM = {"reps": 5, "years": 1.5}


def change(size: int, runs: int, good: bool, habits: bool, fewest: int = 2, **values: Any) -> dict[str, Any]:
    opt = load()[0]
    up = {k: opt["good_upkeep"][k] for k in ("availability", "repair_hours")} if good else {}
    return {**up, "wspm": runs * size / 12, "lots_per_run": 1, "setup_hours": SETUP_HOURS, "fewest_per_group": fewest,
            "set": {"wafers_per_run": size, **(HABITS if habits else {}), **values}}


def line_for(c: dict[str, Any]) -> Line:
    opt, cfg, flow, rest = load_case(c)
    return Line(opt, cfg, flow, **rest)


def tools_in(line: Line, counts: Counts) -> int:
    return sum(by_tool(line, counts).values())


def candidates(line: Line, most: int = 14) -> list[Counts]:
    """Sets to try, cheapest first: from the fewest tools, always adding the one the formula likes best per dollar."""
    counts = {p: line.fewest(p) for p in line.visits}
    price = {p: line.mid_usd({p: 1}) for p in counts}
    out = [dict(counts)]
    for _ in range(most):
        def gain(p: str) -> float:
            now, then = line.pool_days(p, counts[p]), line.pool_days(p, counts[p] + 1)
            return (now - then) / price[p]
        best = max(counts, key=gain)
        counts[best] += 1
        out.append(dict(counts))
    return out


def cheapest(cases: dict[str, tuple[dict[str, Any], str]]) -> dict[str, tuple[Counts, dict[str, float]] | None]:
    """For each case, the first set whose promised option is back in time for nine runs in ten."""
    menu = options(load()[2])
    todo = {(name, k): (counts, {**c, "menu": [(1, tuple(menu[promise]))]})
            for name, (c, promise) in cases.items() for k, counts in enumerate(candidates(line_for(c)))}
    got = results(todo, **SIM)
    out: dict[str, Any] = {}
    for name in cases:
        fits = [k for (n, k), x in got.items() if n == name and x["p90"] <= GOAL_DAYS]
        out[name] = (todo[name, min(fits)][0], got[name, min(fits)]) if fits else None
    return out


def single_groups(c: dict[str, Any]) -> tuple[Counts, dict[str, float], int]:
    """Start with two tools in every group, then give up the spares that save most per day lost."""
    line, skip = line_for(c), tuple(options(load()[2])[QUICK])
    pair = {p: line.fewest(p) for p in line.visits}
    base = results({"pair": (pair, {**c, "menu": [(1, skip)]})}, **SIM)["pair"]["mean"]
    alone = results({p: ({**pair, p: 1}, {**c, "menu": [(1, skip)]}) for p in pair}, **SIM)
    order = sorted(pair, key=lambda p: max(alone[p]["mean"] - base, 0.02) / line.mid_usd({p: 1}))
    sets = {n: ({**pair, **{p: 1 for p in order[:n]}}, {**c, "menu": [(1, skip)]}) for n in range(len(order) + 1)}
    got = results(sets, **SIM)
    close = [k for k, x in got.items() if x["p90"] <= GOAL_DAYS + 1]
    again = results({k: sets[k] for k in close}, reps=16, years=1.5)  # more runs, so a lucky set is not picked
    n = max(k for k, x in again.items() if x["p90"] <= GOAL_DAYS)
    return sets[n][0], again[n], n


def yearly(cfg: dict[str, Any], tools: Counts, grows: float, people: float) -> tuple[float, float]:
    """Running cost a year with staff from fab_staffing.py's middle estimate."""
    c = with_tools(cfg, tools, grows)
    c["running"]["staff"] = people
    b = plan(c, base_plan(), case="existing_cleanroom")
    return running_cost(b, REGION, "low"), running_cost(b, REGION, "high")


def offer(size: int, new_plates: int) -> dict[str, Any]:
    o = json.loads(OFFER_PATH.read_text(encoding="utf-8"))["offers"]
    return {**o, "wafers_per_run": size, "new_plates_per_run": new_plates, "mask_usd_per_run": o["mask_usd_per_run"] / o["new_plates_per_run"] * new_plates}


def slot_cost(size: int, new_plates: int, fill: float) -> tuple[int, int, float]:
    """Full-tile slots sold in a run, good chips and direct cost for each. Empty slots push the direct cost up."""
    o = offer(size, new_plates)
    c = replace(cost_config(o), paid_fill_rate=fill)
    b = all_good_chips(o["full_yield"]["early"], size, cfg=c)
    return round((c.total_tiles_per_reticle - c.pcm_tiles) * fill), b.order_qty_chips, b.slot_direct_total_usd


def days_to_first_mask(c: dict[str, Any]) -> float:
    """Working and moving time before the first exposure, with no waiting: when the first plate is needed."""
    line = line_for(c)
    seq = [v for v in route(line)]
    k = next(i for i, v in enumerate(seq) if v[2] == "STI")
    handling = line.opt["handling_hours"]["value"]
    return sum(line.lot_hours(p) + handling for p, _, _ in seq[:k]) / 24


def r(pair: tuple[float, float], unit: float = 1e6) -> str:
    return f"{pair[0] / unit:,.0f}-{pair[1] / unit:,.0f}"


def main() -> int:
    opt, cfg, flow = load()
    menu = options(flow)
    cases = {}
    for size in (5, 10):
        for runs in (52, 360, 720):
            for good in (True, False):
                for habits in (True, False):
                    label = f"{size} wafers, {runs} runs, {'good upkeep' if good else 'cautious'}, {'better habits' if habits else 'usual habits'}"
                    cases[label] = (change(size, runs, good, habits), QUICK)
    for runs in (52, 360):
        cases[f"5 wafers, {runs} runs, good upkeep, better habits, EVERY option in time"] = (change(5, runs, True, True), ALL)
    found = cheapest(cases)
    print(f"=== Fewest Tools for 3.3 V Chips in {GOAL_DAYS} Days, Nine Runs in Ten (two or more in every group) ===")
    print(f"{'':<78}{'Tools':>6}{'Average':>9}{'9 in 10':>9}")
    for name, x in found.items():
        print(f"{name:<78}" + (f"{tools_in(line_for(cases[name][0]), x[0]):>6}{x[1]['mean']:>9.0f}{x[1]['p90']:>9.0f}" if x else f"{'not reached with 14 more tools':>32}"))

    c52 = change(5, 52, True, True)
    lean, lean_days, singles = single_groups(c52)
    lean_line = line_for(c52)
    n = tools_in(lean_line, lean)
    print(f"\n=== Opening With Single Tools ===\n{n} tools: {singles} of {len(lean)} groups have one tool. Average {lean_days['mean']:.0f} days, nine in ten by {lean_days['p90']:.0f}")
    print("Groups that keep two:", ", ".join(p for p, k in lean.items() if k > 1))
    chance = 1 - (1 - LONG_OUTAGE["chance_a_year"]) ** singles
    print(f"If each tool had a {LONG_OUTAGE['chance_a_year']:.0%} chance a year of a {LONG_OUTAGE['days']}-day outage, the line would stop in {chance:.0%} of years")

    small360 = found["5 wafers, 360 runs, good upkeep, better habits"][0]
    chosen = {**small360, SPARE: small360[SPARE] + 1}
    old, _ = two_sets(opt, cfg, flow)
    base = load_staffing()
    old_line = Line(opt, cfg, flow, availability=opt["good_upkeep"]["availability"], repair_hours=opt["good_upkeep"]["repair_hours"])
    fabs = {
        "90-tool plan, 360 runs of 50": (old_line, old, 360, 50, ALL),
        "Suggested set, 360 runs of 5": (line_for(change(5, 360, True, True)), chosen, 360, 5, QUICK),
        "Suggested set, 52 runs of 5": (line_for(change(5, 52, True, True)), chosen, 52, 5, QUICK),
        "Single tools, 52 runs of 5": (lean_line, lean, 52, 5, QUICK),
    }
    print("\n=== Money, $M, Existing Cleanroom, Southeast Asia, Today's Staffing ===")
    print(f"{'':<32}{'Tools':>6}{'Staff':>7}{'To open':>12}{'A year':>9}")
    rows = {}
    for name, (line, counts, runs, size, option) in fabs.items():
        tools = by_tool(line, counts)
        people = sum(staff(base, line, sum(tools.values()), 1).values())
        opened, year = opening(cfg, tools, line.grows, case="existing_cleanroom"), yearly(cfg, tools, line.grows, people)
        new = plates(kept(flow, menu[option])) - opt["goal"]["plates_kept_between_runs"]
        rows[name] = (runs, size, new, opened, year)
        print(f"{name:<32}{sum(tools.values()):>6}{people:>7.0f}{r(opened):>12}{r(year):>9}")

    print("\n=== Cost of One Full-Tile Design ===")
    print(f"{'':<32}{'Slots sold':>11}{'Chips':>7}{'Direct':>8}{'Running the fab':>17}{'Total':>15}{'With opening':>16}{'A chip':>9}")
    for name, (runs, size, new, opened, year) in rows.items():
        for fill in FILLS:
            slots, chips, direct = slot_cost(size, new, fill)
            share = tuple(y / runs / slots for y in year)
            total = tuple(s + direct for s in share)
            more = tuple(t + op / SPREAD_YEARS / runs / slots for t, op in zip(total, opened))
            print(f"{name if fill == FILLS[0] else '':<32}{fill:>11.0%}{chips:>7}{direct:>8,.0f}{r(share, 1):>17}{r(total, 1):>15}{r(more, 1):>16}{r(total, chips):>9}")
    q = quarter_all(offer(5, 18))
    print(f"Quarter tile, 5 wafers: {q.chips} good chips, ${q.direct_cost_usd:,.0f} direct")

    c = change(5, 360, True, True)
    new = plates(kept(flow, menu[QUICK])) - 1
    lo, hi = (new * m / 60 for m in WRITE_MINUTES)
    print(f"\n=== Masks ===\n{new} plates take {lo:.0f} to {hi:.0f} hours to write. First plate needed {days_to_first_mask(c):.1f} days after wafers start, even with no waiting.")
    print(f"One writer supplies {runs_a_year(opt, new):.0f} quick runs a year, or {runs_a_year(opt, plates(flow['steps']) - 1):.0f} with every voltage")

    print("\n=== What If (360 runs of 5 with good upkeep and better habits, unless it says otherwise) ===")
    skip = [(1, tuple(menu[QUICK]))]
    mixed = [(0.5, tuple(menu[QUICK])), (0.5, ())]
    busy = change(5, 360, True, True, extra_load=2)
    few = change(5, 52, True, True)
    tests = {
        "82 tools, as planned": (small360, {**c, "menu": skip}),
        "82 tools, 60% more wafers in the line": (small360, {**busy, "menu": skip}),
        "83 tools, as planned": (chosen, {**c, "menu": skip}),
        "83 tools, 60% more wafers in the line": (chosen, {**busy, "menu": skip}),
        "83 tools, half the runs use every voltage: quick runs": (chosen, {**c, "menu": mixed, "show": 0}),
        "83 tools, half the runs use every voltage: the others": (chosen, {**c, "menu": mixed, "show": 1}),
        "83 tools, every run uses every voltage": (chosen, {**c, "menu": [(1, ())]}),
        "83 tools, setup takes 30 minutes a lot, not 15": (chosen, {**c, "setup_hours": 0.5, "menu": skip}),
        "83 tools, usual habits": (chosen, {**change(5, 360, True, False), "menu": skip}),
        "83 tools, cautious upkeep": (chosen, {**change(5, 360, False, True), "menu": skip}),
        "83 tools, 10-wafer runs": (chosen, {**change(10, 360, True, True), "menu": skip}),
        "83 tools, 10-wafer runs of every voltage": (chosen, {**change(10, 360, True, True), "menu": [(1, ())]}),
        "83 tools, 52 runs": (chosen, {**few, "menu": skip}),
        "83 tools, 52 runs, four test wafers for each customer wafer": (chosen, {**change(5, 52, True, True, extra_load=5), "menu": skip}),
        "Single tools, 52 runs, four test wafers for each": (lean, {**change(5, 52, True, True, extra_load=5), "menu": skip}),
        "Single tools, 52 runs, cautious upkeep": (lean, {**change(5, 52, False, True), "menu": skip}),
        "83 tools, runs close at random, not evenly": (chosen, {**c, "menu": skip}),
    }
    got = results({k: v for k, v in tests.items() if "random" not in k}, **SIM)
    got |= results({k: v for k, v in tests.items() if "random" in k}, **SIM, random_starts=True)
    print(f"{'':<62}{'Average':>8}{'9 in 10':>9}{'9 in 10, line 30% slower':>26}")
    for k, x in got.items():
        out = 8 if "usual habits" in k else HABITS["days_outside_line"]
        print(f"{k:<62}{x['mean']:>8.0f}{x['p90']:>9.0f}{out + (x['p90'] - out) * 1.3:>26.0f}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

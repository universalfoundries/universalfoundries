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
from run_size import HABITS as LINE_HABITS
from run_size import SETUP_HOURS
from used_tool_fab import REGION, ai_speedup, plan
from voltage_menu import kept, options

# Days outside the line, sourced or guessed in docs/fifty-chips-thirty-days.md: check designs, wait for the first plate,
# test, dice, and courier (one or two business days, so 1.5)
OUTSIDE = {"checks": 1.0, "first_plate": 0.5, "test": 1.5, "dice": 0.5, "courier": 1.5}
HABITS = {**LINE_HABITS, "days_outside_line": sum(OUTSIDE.values())}
SURVEY = {"best fabs in a 1990s survey": 1.5, "most fabs in it, low": 2.0, "most fabs in it, high": 2.5}  # days per exposure, Berkeley
# Test wafers bought for each customer wafer: average, and the most, in US patent 6,901,342. Or one a day for every tool: our guess.
TEST_WAFERS_EACH = (0.8, 3.0)
TEST_WAFER_USD = (40, 100)  # reclaimed (a 1990s article), and new (the same patent: "some cost more than $100")
GOAL_DAYS, GOAL_SHARE, CHIPS = 30, 0.9, 50
QUICK_EXPOSURES = 20  # docs/voltage-menu.md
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


def yearly(cfg: dict[str, Any], tools: Counts, grows: float, people: Any) -> tuple[float, float]:
    """Running cost a year. people is one number, or a pair for the low and high ends."""
    if isinstance(people, tuple):
        return yearly(cfg, tools, grows, people[0])[0], yearly(cfg, tools, grows, people[1])[1]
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


def test_wafer_usd(runs: int, size: int, tools: int) -> tuple[float, float, float]:
    """A year of test wafers: from the usual ratios to customer wafers, and from one reclaimed wafer a day for every tool."""
    wafers = runs * size
    return wafers * TEST_WAFERS_EACH[0] * TEST_WAFER_USD[0], wafers * TEST_WAFERS_EACH[1] * TEST_WAFER_USD[1], tools * 365 * TEST_WAFER_USD[0]


def tester_hours(chips: int, seconds: float, move: float = 1.0) -> float:
    """One tester, one chip at a time, with a second to move between chips."""
    return chips * (seconds + move) / 3600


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
    ai = ai_speedup(cfg)
    print(f"{'':<32}{'Tools':>6}{'Staff':>7}{'To open':>12}{'A year':>9}{'Opening, with AI':>18}{'A year, with AI':>16}")
    rows = {}
    for name, (line, counts, runs, size, option) in fabs.items():
        tools = by_tool(line, counts)
        people = sum(staff(base, line, sum(tools.values()), 1).values())
        opened, year = opening(cfg, tools, line.grows, case="existing_cleanroom"), yearly(cfg, tools, line.grows, people)
        new = plates(kept(flow, menu[option])) - opt["goal"]["plates_kept_between_runs"]
        rows[name] = (runs, size, new, opened, year)
        with_ai = opening(cfg, tools, line.grows, case="existing_cleanroom", speedup=ai), yearly(cfg, tools, line.grows, tuple(people / x for x in ai))
        print(f"{name:<32}{sum(tools.values()):>6}{people:>7.0f}{r(opened):>12}{r(year):>9}{r(with_ai[0]):>18}{r(with_ai[1]):>16}")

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

    print("\n=== Test Wafers and Testing ===")
    for runs in (360, 52):
        slots = slot_cost(5, new, FILLS[0])[0]
        usd = test_wafer_usd(runs, 5, tools_in(line_for(c), chosen))
        print(f"{runs} runs: ${usd[0]:,.0f} to ${usd[1]:,.0f} a year at the usual ratios, ${usd[0] / runs / slots:,.0f} to ${usd[1] / runs / slots:,.0f} a design. "
              f"One a day for every tool: ${usd[2]:,.0f}, ${usd[2] / runs / slots:,.0f} a design")
    print("Hours for one tester to test 7,800 chips:", ", ".join(f"{x} s each {tester_hours(7800, x):.0f}" for x in (3, 5, 10)))
    print(f"\n=== Days Per Exposure, With {QUICK_EXPOSURES} Exposures ===")
    for name, d in SURVEY.items():
        print(f"At the pace of {name}, {d}: {QUICK_EXPOSURES * d + HABITS['days_outside_line']:.0f} days in all")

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

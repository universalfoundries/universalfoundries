#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
"""How do days and cost per chip change with run size in the 85-tool fab, and can it mix two run sizes?

Uses the same tools, spare parts and safer inputs as the main plan, for 3.3 V chips. See docs/speed-curve.md.
"""

from __future__ import annotations

from typing import Any

from fab_line_sim import results
from fab_optimizer import Counts, by_tool, load
from fab_staffing import load_staffing, staff
from fab_tour_plan import PLAN, chosen
from fast_fab import FILLS, QUICK, change, line_for, slot_cost, yearly
from process_flow import load as load_flow
from process_flow import plates
from safer_fab import EXTRA, HOLDS, OUTAGES, REPAIR_HOURS, SETUP_HOURS, SPARES, ready
from voltage_menu import kept, options

SIZES, RATES = (5, 10, 15, 20, 25, 50), (360, 180)
CASSETTE = 25  # larger runs travel as two lots
STANDARD, EXPRESS = PLAN["wafers"], PLAN["express"]
SHARES = (0.1, 0.25, 0.5)  # of runs that are express
SIM = {"reps": 16, "years": 1.5}


def case(size: int, runs: int, pools: Counts, **more: Any) -> dict[str, Any]:
    skip = tuple(options(load_flow())[QUICK])
    return {**change(size, runs, True, True, extra_load=EXTRA, hold_factor=HOLDS), "lots_per_run": -(-size // CASSETTE), "setup_hours": SETUP_HOURS,
            "repair_hours": REPAIR_HOURS, "ready": ready(pools), "outages": SPARES, "redraft": True, "menu": [(1, skip)], **more}


def mix(share: float, first: bool, show: int, pools: Counts, runs: int = PLAN["runs"]) -> dict[str, Any]:
    """Standard and express runs in one line. show is 0 for the standard runs' days and 1 for the express runs'."""
    skip = tuple(options(load_flow())[QUICK])
    return case(STANDARD, runs, pools, menu=[(1 - share, skip), (share, skip)], sizes=[STANDARD, EXPRESS], first=(1,) if first else (), show=show)


def standard_cases(pools: Counts) -> dict[Any, Any]:
    """Standard runs for each choice of voltages: with the first draft of our process, the second, and the second with every fallback mask."""
    out = {(name, draft): (pools, case(STANDARD, PLAN["runs"], pools, redraft=draft, menu=[(1, tuple(skip))]))
           for draft, flow in ((False, load()[2]), (True, load_flow()), ("fallbacks", load_flow())) for name, skip in options(flow).items()}
    return out | {"no spares": (pools, case(STANDARD, PLAN["runs"], pools, outages=OUTAGES)), "weekly": (pools, case(STANDARD, 52, pools, extra_load=3.0))}


def cost(size: int, runs: int, pools: Counts) -> dict[str, Any]:
    """One full-tile design with 70% of slots sold: direct cost plus its share of a year's running cost. Opening the fab is extra."""
    opt, cfg, flow = load()
    line = line_for({**change(size, runs, True, True), "lots_per_run": -(-size // CASSETTE)})
    tools = by_tool(line, pools)
    people = sum(staff(load_staffing(), line, sum(tools.values()), 1).values())
    new = plates(kept(flow, options(flow)[QUICK])) - opt["goal"]["plates_kept_between_runs"]
    slots, chips, direct = slot_cost(size, new, FILLS[0])
    design = tuple(y / runs / slots + direct for y in yearly(cfg, tools, line.grows, people))
    return {"chips": chips, "direct": direct, "design": design, "chip": tuple(x / chips for x in design)}


def main() -> int:
    pools = chosen()
    todo: dict[Any, Any] = {(s, r): (pools, case(s, r, pools)) for r in RATES for s in SIZES}
    todo |= {(share, first, show): (pools, mix(share, first, show, pools)) for share in SHARES for first in (False, True) for show in (0, 1)}
    got = results(todo, **SIM)
    print("=== One Run Size, 85 Tools, 3.3 V, 70% of Slots Sold ===")
    print(f"{'Wafers':>6}{'Runs a year':>13}{'Average':>9}{'9 in 10':>9}{'Chips':>7}{'Direct':>8}{'A design':>15}{'A chip':>11}")
    for r in RATES:
        for s in SIZES:
            x, c = got[s, r], cost(s, r, pools)
            print(f"{s:>6}{r:>13}{x['mean']:>9.1f}{x['p90']:>9.1f}{c['chips']:>7}{c['direct']:>8,.0f}{'-'.join(f'{v:,.0f}' for v in c['design']):>15}{'-'.join(f'{v:.0f}' for v in c['chip']):>11}")
    print(f"\n=== {STANDARD}- and {EXPRESS}-Wafer Runs in One Line, {PLAN['runs']} Runs a Year (average / nine in ten) ===")
    print(f"{'Express share':>13}  {'Express goes first':<20}{f'{EXPRESS} wafers':>14}{f'{STANDARD} wafers':>14}")
    for share in SHARES:
        for first in (False, True):
            small, big = (got[share, first, show] for show in (1, 0))
            print(f"{share:>13.0%}  {'yes' if first else 'no':<20}{small['mean']:>7.1f} /{small['p90']:>5.1f}{big['mean']:>7.1f} /{big['p90']:>5.1f}")
    print(f"\n=== {STANDARD}-Wafer Runs, {PLAN['runs']} a Year Unless Stated (average / nine in ten) ===")
    for name, x in results(standard_cases(pools), **SIM).items():
        print(f"{name if isinstance(name, str) else name[0] + {False: ', first draft', True: '', 'fallbacks': ', all fallback masks'}[name[1]]:<44}{x['mean']:>7.1f} /{x['p90']:>5.1f}")
    weekly = cost(STANDARD, 52, pools)
    print(f"Weekly runs: ${weekly['design'][0]:,.0f}-{weekly['design'][1]:,.0f} a design, ${weekly['chip'][0]:.0f}-{weekly['chip'][1]:.0f} a chip")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

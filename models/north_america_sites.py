#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
"""Rough cost of our 85-tool fab in Quebec, Mexico, Malaysia, India or Southeast Asia, beside Pocatello and a new US building.

Only pay, electricity and other yearly costs change by country. Building, tool and permit costs stay the same everywhere, which is
a guess. See docs/north-america-sites.md, docs/where-to-build.md and docs/malaysia-and-mexico.md.
"""

from __future__ import annotations

import copy
import json
from typing import Any

from brownfield_sites import USED_TOOL_PATH, evaluate_option, load_assumptions, pv_annuity_factor
from public_fab_budget import ENDS, US, base_plan, opening_cost, running_cost
from used_tool_fab import ai_speedup, plan_85

CAD, MXN = 1.4222, 18.4163  # per US dollar, October 2026
MYR = 4.175  # per US dollar, 22 December 2026
PAY = {  # loaded cost per person a year, low and high; our guesses from public pay data
    "Quebec": (75_000, 105_000),
    "Mexico": (25_000, 45_000),
    "Malaysia": (25_000, 40_000),  # local job ads say $9,000-26,000; we need senior people
    "India": (20_000, 40_000),
    "Southeast Asia": (40_000, 40_000),
    US: (135_000, 135_000),
}
TODAY = 189
MWH_HOURS, LOAD_FACTOR = 8760, 0.85
US_COSTS = ("Quebec",)  # places given the US figure for costs other than pay; the rest get our overseas figure, about $9M a year lower
CREWS = (61, 91, 126, 19)  # staff for the comparison by crew; 19 is only a later goal
ROBOT_YEARS = (0, 2, 5, 10)
CASES = {"New building": "new_site", "Existing cleanroom": "existing_cleanroom"}


def cents_per_kwh(place: str) -> float:
    """US cents, all in, for a fab drawing a few megawatts around the clock."""
    hours = MWH_HOURS * LOAD_FACTOR / 12  # hours of peak load used each month
    if place == "Quebec":  # Rate M: Rate L is cheaper but needs a larger customer
        return (18.242 / hours + 0.04666) / CAD * 100
    if place == "Mexico":  # Monterrey, GDMTH; a plain average of the three time bands
        return ((386.39 + 57.74) / hours + (0.9904 + 1.5334 + 1.6634) / 3) / MXN * 100
    if place == "Malaysia":  # TNB medium voltage, with the December 2026 fuel charge
        return (89.27 / hours + 0.2983 + 0.0379) / MYR * 100
    raise ValueError(place)


def power_change(cfg: dict[str, Any], place: str) -> tuple[float, float]:
    """Yearly saving or extra against the US power price used in brownfield_sites.py."""
    if place not in ("Quebec", "Mexico", "Malaysia"):
        return (0.0, 0.0)
    ref = cfg["electric_tariffs"]["us_industrial_reference"]["energy_usd_per_kwh"]
    mw = cfg["active_fab_power"]["average_mw"]
    return tuple(mw[i] * 1000 * MWH_HOURS * (cents_per_kwh(place) / 100 - ref[i]) for i in (0, 1))


def ai() -> tuple[float, float]:
    return ai_speedup(json.loads(USED_TOOL_PATH.read_text(encoding="utf-8")))


def site(place: str, case: str, speedup: Any = 1, us_costs: bool = False) -> dict[str, tuple[float, float]]:
    """Money to open, yearly cost, and ten years of both in today's money. speedup can be a pair, for the low and high ends."""
    if isinstance(speedup, tuple):
        low, high = (site(place, case, s, us_costs) for s in speedup)
        return {k: (low[k][0], high[k][1]) for k in low}
    cfg, used = load_assumptions(), json.loads(USED_TOOL_PATH.read_text(encoding="utf-8"))
    power, years = power_change(cfg, place), pv_annuity_factor(10, 0.05)
    opening, yearly = [], []
    for i, end in enumerate(ENDS):
        plan = copy.deepcopy(plan_85(used, base_plan(), case=CASES[case], speedup=speedup))
        if place != US:
            for part in (plan, plan["build_phase"]):
                run = part["running"]
                if us_costs or place in US_COSTS:
                    run["non_staff_fixed_usd"] = run["us_fixed_usd"] - run["staff"] * used["ai"]["us_salary_usd"]
                run["regions_loaded_salary_usd"] = {place: PAY[place][i]}
        opening.append(opening_cost(plan, place, end))
        yearly.append(running_cost(plan, place, end) + power[i])
    return {"open": tuple(opening), "yearly": tuple(yearly), "ten_years": tuple(o + years * y for o, y in zip(opening, yearly))}


def pocatello(speedup: Any = 1) -> dict[str, tuple[float, float]]:
    e = evaluate_option(load_assumptions(), json.loads(USED_TOOL_PATH.read_text(encoding="utf-8")), base_plan(), "pocatello_id", speedup=speedup)
    return {"open": e.opening_usd, "yearly": e.net_annual_usd, "ten_years": e.npv_10yr_usd}


def gap(place: str, speedup: Any = 1, us_costs: bool = False) -> tuple[float, float]:
    """Ten-year cost of a new building there, less Pocatello's."""
    there, here = site(place, "New building", speedup, us_costs)["ten_years"], pocatello(speedup)["ten_years"]
    return (there[0] - here[0], there[1] - here[1])


def robots_after(place: str | None, years: int) -> tuple[float, float]:
    """Ten-year cost if building goes at today's pace, and the smaller AI crew comes only after this many years of running. No place means Pocatello."""
    now, later = (site(place, "New building", s) if place else pocatello(s) for s in (1, ai()))
    return tuple(now["open"][i] + sum((now if t <= years else later)["yearly"][i] / 1.05**t for t in range(1, 11)) for i in (0, 1))


def table(speedup: Any = 1) -> dict[str, dict[str, tuple[float, float]]]:
    out = {"Pocatello, Idaho": pocatello(speedup)}
    out |= {f"{place}, {case.lower()}": site(place, case, speedup) for place in PAY for case in CASES}
    return out


def main() -> int:
    for speedup, title in ((1, "Today's Staffing"), (ai(), "With AI, 61 to 91 Staff")):
        print(f"\n=== 85-Tool Fab by Place, {title} ($M) ===")
        print(f"{'':<38}{'To open':>12}{'Each year':>12}{'Ten years':>14}")
        for name, x in table(speedup).items():
            cells = [f"{lo / 1e6:,.0f}-{hi / 1e6:,.0f}" for lo, hi in x.values()]
            print(f"{name:<38}{cells[0]:>12}{cells[1]:>12}{cells[2]:>14}")
    print("\n=== Ten Years in a New Building Abroad, Less Pocatello ($M; negative means abroad is cheaper) ===")
    print(f"{'Staff':>6}{'Southeast Asia':>18}{'India':>14}{'SE Asia, US-level other costs':>32}")
    for crew in (189, *CREWS):
        speedup = TODAY / crew
        gaps = [f"{lo / 1e6:+,.0f} to {hi / 1e6:+,.0f}" for lo, hi in (gap("Southeast Asia", speedup), gap("India", speedup), gap("Southeast Asia", speedup, True))]
        print(f"{crew:>6}{gaps[0]:>18}{gaps[1]:>14}{gaps[2]:>32}")
    print("\n=== Pocatello's Extra Ten-Year Cost Over a New Building in Southeast Asia, by Years of Running Before the AI Crew ($M) ===")
    for years in ROBOT_YEARS:
        here, there = robots_after(None, years), robots_after("Southeast Asia", years)
        print(f"{years:>4} years: " + " to ".join(f"{(a - b) / 1e6:.0f}" for a, b in zip(here, there)))
    print(f"\nPower, US cents a kWh: Quebec {cents_per_kwh('Quebec'):.1f}, Monterrey {cents_per_kwh('Mexico'):.1f}, Malaysia {cents_per_kwh('Malaysia'):.1f}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

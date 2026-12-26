#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
"""How many robots could load our tools, what they might cost, and whose work they would do. See docs/robot-ready-fab.md."""

from __future__ import annotations

from math import ceil
from types import SimpleNamespace

from fab_optimizer import load
from fab_staffing import load_staffing, staff
from fab_tour_plan import saved

RUNS_A_DAY = 360 / 365
MINUTES = (8, 18)  # hands-on time for one lot at one tool, from fab_staffing_assumptions.json
SLOWER = (1, 2)  # robot time against a person's; our guess
READY = (0.8, 0.5)  # share of the day a robot is working, not charging, broken or being cleaned; our guess
PRICE = (50_000, 300_000)  # each, with hands, cleanroom covers and setup; our guess around public price lists
LIFE = (5, 3)  # years; our guess
UPKEEP = (0.1, 0.25)  # share of the price each year; our guess
HANDS_ON = ("Operators", "Maintenance technicians", "Facilities: power, gas, water, air", "Mask shop", "Test and packaging")


def visits_a_day() -> float:
    return sum(g["visits"] for g in saved()["groups"]) * RUNS_A_DAY


def robots() -> tuple[float, float]:
    """Robots needed to do all the loading, averaged over a day."""
    return tuple(visits_a_day() * m * s / 1440 / r for m, s, r in zip(MINUTES, SLOWER, READY))


def yearly_cost(count: tuple[float, float]) -> tuple[float, float]:
    return tuple(n * p * (1 / y + u) for n, p, y, u in zip(count, PRICE, LIFE, UPKEEP))


def fleet() -> tuple[int, int]:
    """Whole robots, plus one spare."""
    return tuple(ceil(n) + 1 for n in robots())


def roles() -> dict[str, float]:
    """People by role for today's 85-tool plan at its own number of loads, middle case."""
    good = load()[0]["good_upkeep"]["availability"]
    line = SimpleNamespace(availability=good, visits=["all"], arrivals=lambda _: visits_a_day() / 24)
    return staff(load_staffing(), line, 85, 1)


def main() -> int:
    n, r = robots(), roles()
    total, hands = sum(r.values()), sum(r[k] for k in HANDS_ON)
    print(f"Lots loaded a day: {visits_a_day():.0f}")
    print(f"Robots busy or charging, average: {n[0]:.1f}-{n[1]:.1f}")
    f, y = fleet(), yearly_cost(fleet())
    print(f"Fleet with a spare: {f[0]}-{f[1]}, ${f[0] * PRICE[0] / 1e6:.1f}-{f[1] * PRICE[1] / 1e6:.1f}M to buy, ${y[0] / 1e6:.1f}-{y[1] / 1e6:.1f}M a year")
    print(f"Staff, middle case: {total:.0f}; loading {r['Operators']:.0f}; repairs {r['Maintenance technicians']:.0f}; all hands-on work {hands:.0f}; the rest {total - hands:.0f}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

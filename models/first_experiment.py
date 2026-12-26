#!/usr/bin/env python3
"""Numbers behind docs/first-experiment.md: what shared wells force on us, how many wafers we need, and rough cost.

    python3 models/first_experiment.py

Nothing here has been quoted by a lab. Rates are published; hours and visits are our guesses.
"""

from __future__ import annotations

import json
from math import sqrt
from pathlib import Path

FLOW = json.loads((Path(__file__).parent / "process_flow.json").read_text(encoding="utf-8"))
OXIDE_NM = {"1.8 V": 4, "3.3 V": 8, "5 to 10 V": 15}
LIMIT_V = 0.10  # how close to a published target counts as a match

# With one well under several gate oxides, a long transistor turns on at START_V + slope x oxide thickness, because the
# well holds the same charge under each. START_V is from our 2D simulations of the 2005 thesis's wells (its value for
# NMOS and PMOS is about the same). Hand theory gives -0.05 to -0.15 V.
START_V = -0.08
SIMULATED_V = {"PMOS": {4: 0.110, 8: 0.292, 15: 0.618}, "NMOS": {4: 0.057, 8: 0.204}}  # 10 um gates

# Variances of turn-on voltage in V squared, from about 1,400 tests in the thesis (figures 3.2.2 and 3.2.3)
SPREAD = {
    "3.3 V NMOS": {"lot": 0.001465, "wafer": 0.000028, "site": 0.0000973, "rest": 0.0001351},
    "1.8 V PMOS": {"lot": 0.0002572, "wafer": 0.0000145, "site": 0.0001003, "rest": 0.0003337},
}
SITES, REPEATS = 9, 2

# (wafers, what they are). One lot each; the lab's box holds 25, and we leave one place for its own check wafer
STAGE_1 = [(18, "P and N wells, 3 well doses, 3 gate oxides"), (2, "N wells, 4 nm oxide with added nitrogen"),
           (2, "Repeats of the middle well under 15 nm"), (2, "Implant samples, cut up for depth profiles")]
STAGE_2 = [(12, "15 nm oxide, 3 well doses, with and without the pocket, 2 of each"), (6, "8 nm oxide, 3 well doses, with the pocket, 2 of each"),
           (4, "Half-strength pocket, middle well, both oxides, 2 of each"), (2, "Spares and set-up")]

# Separate set-ups on a tool. A split that needs its own implant or oxide counts once for each setting
VISITS_1 = {"Clean and screen oxide": 1, "Deep well implants": 2, "Shallow well implants": 6, "Well anneal": 1, "Gate oxides": 4, "Gate film": 1,
            "Gate doping": 2, "Anneal": 1, "Print and etch gates": 2, "Back contact": 2, "Sample implants": 8, "Thickness checks": 1}
VISITS_2 = {"Isolation": 7, "Screen oxide": 1, "Well implants": 4, "Well anneal": 1, "Gate oxides": 2, "Gate film, print and etch": 3, "Re-oxidation": 1,
            "Extension and pocket implants": 3, "Anneals": 2, "Spacer": 2, "Source and drain print, implant and strip": 3, "Insulator": 1,
            "Contacts": 2, "Metal": 3, "Back contact and final anneal": 3}

EUR = 1.15  # dollars per euro, our assumption
# Low: RIT's external rates for 2023-24, staff $95 + tool $125 an hour. High: Berkeley's company rates from June 2026,
# staff $145.80 + its dearest tools at $165, plus 60.5% overhead
HOUR = (95 + 125, (145.80 + 165) * 1.605)
HOURS_PER_VISIT = (2, 4)  # guess
PROFILE = (496 * EUR, 2499 * EUR)  # published price range for one depth profile
PROFILES = 16
PLATE = (650, 5000)  # RIT's price for a 6 inch quartz plate; the high end is a guess
PLATES = 5
WAFER = (50, 150)  # guess
TEST_HOURS = (40, 120)  # guess
EXTRA = (1.3, 1.5)  # rework and planning, a guess


def turn_on(volts: float, at_nm: float, to_nm: float) -> float:
    """Long-gate turn-on voltage under another oxide, for the same well. Sizes only; PMOS values are negative."""
    return START_V + (volts - START_V) * to_nm / at_nm


def window(kind: str) -> tuple[float, float]:
    """Turn-on voltages within the limit of all of GF180MCU's 5, 6 and 10 V values at once, which were our targets at first."""
    goals = [abs(t["gf180_threshold_v"]) for t in FLOW["targets"] if t["device"].endswith(kind) and "gf180_threshold_v" in t]
    return max(goals) - LIMIT_V, min(goals) + LIMIT_V


def goal_33(kind: str) -> float:
    return next(abs(t["threshold_v"]) for t in FLOW["targets"] if t["device"] == f"3.3 V {kind}")


def smallest_difference(s: dict, times: float = 1, repeats: int = REPEATS) -> float:
    """Difference between two settings in the same lot that we would find four times in five, at the usual 5% limit."""
    one = (s["wafer"] + (s["site"] + s["rest"]) / SITES) / repeats
    return 2.8 * sqrt(2 * one) * times


def cost(visits: dict, wafers: int, profiles: int = 0, plates: int = 0) -> list[float]:
    n = sum(visits.values())
    return [(HOUR[i] * (n * HOURS_PER_VISIT[i] + TEST_HOURS[i]) + profiles * PROFILE[i] + plates * PLATE[i] + wafers * WAFER[i]) * EXTRA[i]
            for i in (0, 1)]


def budget() -> dict[str, list[float]]:
    w1, w2 = (sum(n for n, _ in s) for s in (STAGE_1, STAGE_2))
    return {"Stage 1, capacitors": cost(VISITS_1, w1, PROFILES, 1), "Stage 2, PMOS lot": cost(VISITS_2, w2, plates=PLATES),
            "Stage 2, NMOS lot": cost(VISITS_2, w2)}


def main() -> int:
    print("=== One Well Under Three Oxides: Long-Gate Turn-On, V ===")
    print("Straight-line rule against our 2D simulator, starting from the 8 nm value")
    for kind, got in SIMULATED_V.items():
        print(f"  {kind}: " + ", ".join(f"{nm} nm {turn_on(got[8], 8, nm):.2f} (simulated {v:.2f})" for nm, v in got.items()))
    for kind in ("NMOS", "PMOS"):
        low, high = window(kind)
        aim = (low + high) / 2
        long33, long18 = (turn_on(aim, 15, OXIDE_NM[v]) for v in ("3.3 V", "1.8 V"))
        print(f"{kind}: 5, 6 and 10 V targets agree only from {low:.2f} to {high:.2f}. Aim {aim:.2f}: long 3.3 V gates {long33:.2f}, "
              f"so short ones need {goal_33(kind) - long33:.2f} more; long 1.8 V gates {long18:.2f}")
    print("\n=== Smallest Difference We Would Reliably See, mV ===")
    for name, s in SPREAD.items():
        print(f"{name}: {smallest_difference(s) * 1e3:.0f} at the thesis's spread, {smallest_difference(s, 3) * 1e3:.0f} if three times worse. "
              f"Wafers in a lot differ by {sqrt(s['wafer']) * 1e3:.0f}, lots by {sqrt(s['lot']) * 1e3:.0f}")
    print("\n=== Wafers and Rough Cost ===")
    for name, stage, visits in (("Stage 1", STAGE_1, VISITS_1), ("Stage 2, each lot", STAGE_2, VISITS_2)):
        print(f"{name}: {sum(n for n, _ in stage)} wafers, {sum(visits.values())} set-ups")
    total = [0.0, 0.0]
    for name, (low, high) in budget().items():
        total = [total[0] + low, total[1] + high]
        print(f"{name:<22}${low:>9,.0f} to ${high:>9,.0f}")
    print(f"{'All':<22}${total[0]:>9,.0f} to ${total[1]:>9,.0f}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
"""How many people we need to repair 85 old, lightly used tools, checked against public figures. See docs/fab-staffing.md."""

from __future__ import annotations

from fab_staffing import load_staffing
from fab_tour_plan import saved
from robot_ready import REPAIR, RUNS_A_DAY, ai_crew, roles

# Technicians per tool in Berkeley's 200 mm fab cost model, 25,000 wafers a month, no automation
# https://microlab.berkeley.edu/csm/wafercost20.xls, sheet "Expense Cost Calculation", 2001. Matching its tools to ours is our choice.
PER_TOOL = {
    "KrF scanner": 0.3016, "i-line scanner, full field": 0.3016, "Coat and develop track": 0.3016,
    "Line-width microscope": 0.181, "Overlay metrology": 0.181, "Film thickness metrology": 0.181,
    "Defect inspection": 0.3016, "Defect review microscope and particle counter": 0.3016,
    "Dry etcher": 0.181, "Resist strip": 0.1206, "Wet bench": 0.181,
    "Medium-current implanter": 0.3619, "High-current implanter": 0.3619, "High-energy implanter": 0.3016,
    "Furnace tube": 0.1206, "Rapid heating": 0.1206,
    "Metal deposition": 0.3016, "General insulator deposition": 0.181, "Gap-fill oxide deposition": 0.181, "Tungsten deposition": 0.2413,
    "Polisher": 0.3016, "Wafer sorters, laser marker and scrubbers": 0.181, "Resistance, stress and electrical test": 0.1206,
}
FIXED, THEIR_TECHNICIANS, THEIR_TOOLS = 100, 178.29, 289.11  # same sheet: technicians not tied to a tool, all technicians, all tools
TOOLS_PER_TECHNICIAN = 10  # per shift, photolithography in a lightly loaded foundry: https://www.semiconductorpackagingnews.com/uploads/1/MAX_MPM_2013.pdf
LAB_HOURS = 2.7  # staff maintenance hours per tool a week at NIST's lab, read off a chart: https://doi.org/10.6028/jres.125.009
BEST_AI_GAIN = 0.2  # shorter repairs in one implant case, TU Wien 2025


def cover() -> float:
    return load_staffing()["people_per_post"]["value"][1]


def estimates() -> dict[str, float]:
    groups, cfg = saved()["groups"], load_staffing()
    tools = sum(g["count"] for g in groups)
    tied = sum(PER_TOOL[g["tool"]] * g["count"] for g in groups)
    return {
        "Our staffing model, busy-fab downtime": roles()[REPAIR],
        "Berkeley model, average technicians per tool": THEIR_TECHNICIANS / THEIR_TOOLS * tools,
        "Our staffing model, with the best AI result seen": roles()[REPAIR] * (1 - BEST_AI_GAIN),
        "Berkeley model by tool type, plus a share of its fixed crew": tied + FIXED / THEIR_TOOLS * tools,
        "Ten tools per technician per shift": tools / TOOLS_PER_TECHNICIAN * cover(),
        "One technician in each of six areas, every shift": cfg["technician_areas"]["value"] * cover(),
        "Berkeley model, only the part tied to tools": tied,
        "NIST's lab, maintenance hours per tool": LAB_HOURS * tools / 168 / cfg["technician_workload"]["value"][1] * cover(),
    }


def busy(wafers: int = 10) -> dict[str, float]:
    """Share of the week each kind of tool spends on customer wafers. Leaves out test wafers and warming up."""
    return {g["tool"]: g["visits"] * RUNS_A_DAY * wafers / g["wafers_per_hour"] / 24 / g["count"] for g in saved()["groups"]}


def hours_per_tool() -> float:
    """Hands-on hours a tool a week that our staffing model assumes today."""
    tools = sum(g["count"] for g in saved()["groups"])
    return roles()[REPAIR] / cover() * 168 * load_staffing()["technician_workload"]["value"][1] / tools


def total_staff(repair: float) -> float:
    small = ai_crew()[0]
    return sum(small.values()) - small[REPAIR] + repair


def main() -> int:
    print(f"{'Repair people for 85 tools':<62}{'People':>7}{'On shift':>10}{'All staff, AI case':>20}")
    for name, n in estimates().items():
        print(f"{name:<62}{n:>7.0f}{n / cover():>10.1f}{total_staff(n):>20.0f}")
    print(f"\nOur model assumes {hours_per_tool():.0f} hands-on hours a tool a week")
    print("Busiest tools, share of the week on customer wafers: " + ", ".join(f"{k} {v:.0%}" for k, v in sorted(busy().items(), key=lambda x: -x[1])[:4]))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

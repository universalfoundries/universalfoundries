#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
"""Cost of building the 1,500 wafer-a-month open fab from used 200 mm tools.

Counts tools from process steps, speed and the spares each group needs, prices them, then adds the
cleanroom, utilities and installation. The result replaces the fab purchase in public_fab_budget.py.
We develop our own open process. Two sites: a new cleanroom (the main plan) or an existing one. The AI
scenario cuts headcount and build time by a chosen factor, and can also cut labor-heavy capital.
"""

from __future__ import annotations

import copy
import json
import math
from pathlib import Path
from typing import Any

from public_fab_budget import FAB_ITEM, US, base_plan, capital, opening_cost, running_cost

DEFAULT_PATH = Path(__file__).with_name("used_tool_fab_assumptions.json")
HOURS_PER_MONTH = 730
REGION = "Southeast Asia"
CASES = {"new_site": "New cleanroom", "existing_cleanroom": "Existing cleanroom"}
SITE = ("Cleanroom", "Water, power and waste treatment", "Building", "Site, design and permits")
Range = tuple[float, float]


def tool_count(cfg: dict[str, Any], t: dict[str, Any]) -> int:
    per_tool = t["wafers_per_hour"] * HOURS_PER_MONTH * cfg["useful_hours_share"]["value"]
    return max(t["min"], math.ceil(cfg["wspm"] * t["steps"] / per_tool))


def total_tools(cfg: dict[str, Any]) -> int:
    return sum(tool_count(cfg, t) for t in cfg["tools"])


def fab_parts(cfg: dict[str, Any], case: str = "new_site", labor_cut: float = 1) -> dict[str, Range]:
    def pair(f: Any) -> Range:
        return f(0), f(1)

    bought = pair(lambda i: sum(tool_count(cfg, t) * t["price_usd"][i] for t in cfg["tools"]))
    room = cfg["cleanroom"]
    parts = {
        "Used tools": bought,
        "Refurbish": pair(lambda i: bought[i] * cfg["refurbish_share_of_price"][i]),
        "Move and install": pair(lambda i: total_tools(cfg) * cfg["move_and_install_per_tool_usd"][i]),
        "First spare parts": tuple(cfg["first_spares_usd"]),
        "Gas and chemical systems": tuple(cfg["gas_and_chemical_systems_usd"]),
        "Cleanroom": pair(lambda i: room["square_feet"][i] * room["usd_per_square_foot"][i]),
        "Water, power and waste treatment": tuple(cfg["utilities_usd"]),
        "Building": tuple(cfg["building_usd"]),
        "Site, design and permits": tuple(cfg["site_design_permits_usd"]),
    }
    if case == "existing_cleanroom":
        for k in SITE:
            parts[k] = pair(lambda i, k=k: parts[k][i] * cfg["existing_cleanroom_retrofit_share"][i])
    return {k: tuple(x / (labor_cut if k in cfg["ai"]["labor_heavy"] else 1) for x in v) for k, v in parts.items()}


def plan(cfg: dict[str, Any], budget: dict[str, Any], case: str = "new_site", speedup: float = 1, labor_cut: float = 1) -> dict[str, Any]:
    """The main budget with the used-tool fab in place of a bought one.

    speedup divides staff and build years. labor_cut divides the labor-heavy capital lines.
    """
    parts, b = fab_parts(cfg, case, labor_cut), copy.deepcopy(budget)
    items = {x["item"]: x for x in b["capital"]}
    items[FAB_ITEM].update(item="Cleanroom and used tools", basis="placeholder", source="docs/used-tool-fab.md")
    for i, end in enumerate(("low", "high")):
        items[FAB_ITEM][f"{end}_usd"] = sum(p[i] for p in parts.values())
        for name, usd in cfg["other_capital_usd"].items():
            items[name][f"{end}_usd"] = usd[i] / (labor_cut if name in cfg["ai"]["labor_heavy"] else 1)
        b["contingency"][end] = cfg["contingency"][i]
        b["build_phase"]["years"][end] = cfg["build"][case]["years"][i] / speedup
        b["build_phase"]["share_of_running_cost"][end] = cfg["build"][case]["share_of_running_cost"][i]
        b["running"]["open_team_usd"][end] /= speedup
    run = cfg["running"]
    low, high = run["non_staff_usd"]
    b["running"].update(staff=run["staff"] / speedup, non_staff_fixed_usd=low)
    b["running"]["us_fixed_usd"] = run["us_fixed_usd"] - run["staff"] * cfg["ai"]["us_salary_usd"] * (1 - 1 / speedup)
    b["running"]["non_staff_extra_usd"] = {"low": 0, "high": high - low}
    b["capacity_wspm"] = cfg["wspm"]
    b["production_orders"] = False  # shared runs fill this fab, so production goes to a partner
    return b


def r(lo: float, hi: float) -> str:
    return f"{lo / 1e6:,.0f}-{hi / 1e6:,.0f}"


def main() -> int:
    cfg, budget = json.loads(DEFAULT_PATH.read_text(encoding="utf-8")), base_plan()
    print(f"=== Building from Used 200 mm Tools: {cfg['wspm']:,} Wafers a Month, 180 nm, {REGION} ===")
    for t in cfg["tools"]:
        print(f"{t['tool']:<48}{tool_count(cfg, t):>5}")
    print(f"{'Total':<48}{total_tools(cfg):>5}")
    print("\n$M")
    for k, v in fab_parts(cfg).items():
        print(f"{k:<36}{r(*v):>12}")
    ai = cfg["ai"]["speedup"]
    print(f"\n{'':<46}{'All capital':>12}{'To open':>12}{'Each year':>12}{'Staff':>7}")
    for region in (REGION, "Japan", US):
        print(region)
        for case, label in CASES.items():
            for note, speedup, cut in (("", 1, 1), (f", {ai}x staff and time", ai, 1), (", and labor-heavy capital", ai, ai)):
                b = plan(cfg, budget, case, speedup, cut)
                cap, op, yr = (r(f("low"), f("high")) for f in (
                    lambda e: capital(b, e), lambda e: opening_cost(b, region, e), lambda e: running_cost(b, region, e)))
                print(f"  {label + note:<44}{cap:>12}{op:>12}{yr:>12}{b['running']['staff']:>7.0f}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

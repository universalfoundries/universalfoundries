#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
"""Cost of building the open 180 nm fab from used 200 mm tools.

Counts and prices the 85-tool plan (360 ten-wafer runs a year in an existing cleanroom, with a new
cleanroom compared alongside; pass --82-tool for the older 1,500 wafer-a-month reference table that
fab_optimizer.py scales from). The result replaces the fab purchase in public_fab_budget.py. We
develop our own open process. The AI case keeps the repair and safety people, hands
most desk work to AI, and shortens the build by the same ratio. It can also cut labor-heavy capital.
"""

from __future__ import annotations

import argparse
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
GROWING = ("first_spares_usd", "gas_and_chemical_systems_usd", "utilities_usd")
Range = tuple[float, float]


def tool_count(cfg: dict[str, Any], t: dict[str, Any]) -> int:
    per_tool = t["wafers_per_hour"] * HOURS_PER_MONTH * cfg["useful_hours_share"]["value"]
    return max(t["min"], math.ceil(cfg["wspm"] * t["steps"] / per_tool))


def capacity_wspm(cfg: dict[str, Any], t: dict[str, Any], steps: int | None = None) -> float:
    """Wafers a month this group could run at the planned useful hours, by speed alone."""
    per_tool = t["wafers_per_hour"] * HOURS_PER_MONTH * cfg["useful_hours_share"]["value"]
    return tool_count(cfg, t) * per_tool / (t["steps"] if steps is None else steps)


def tools_for_speed_alone(cfg: dict[str, Any]) -> int:
    return sum(tool_count(cfg, {**t, "min": 0}) for t in cfg["tools"] if t["steps"])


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


def ai_speedup(cfg: dict[str, Any]) -> Range:
    """How many times fewer staff the AI case has than today's plan, for the low and high ends of cost."""
    return tuple(cfg["plan_85"]["operating_staff"] / crew for crew in cfg["ai"]["crew"])


def by_end(make: Any, speedup: Any, labor_cut: Any) -> dict[str, Any]:
    """One plan whose low end uses the first speedup and whose high end uses the second."""
    cuts = labor_cut if isinstance(labor_cut, tuple) else (labor_cut, labor_cut)
    low, high = (make(s, c) for s, c in zip(speedup, cuts))
    out = copy.deepcopy(high)
    for mine, theirs in zip(out["capital"], low["capital"]):
        mine["low_usd"] = theirs["low_usd"]
    out["build_phase"]["years"]["low"] = low["build_phase"]["years"]["low"]
    out["running"] = {"by_end": {"low": low["running"], "high": high["running"]}, "staff": (low["running"]["staff"], high["running"]["staff"]),
                      "regions_loaded_salary_usd": high["running"]["regions_loaded_salary_usd"]}
    if "running" in high["build_phase"]:
        out["build_phase"]["running"] = {"by_end": {"low": low["build_phase"]["running"], "high": high["build_phase"]["running"]}}
    return out


def staff_words(staff: Any) -> str:
    return "-".join(f"{x:.0f}" for x in staff) if isinstance(staff, tuple) else f"{staff:.0f}"


def plan(cfg: dict[str, Any], budget: dict[str, Any], case: str = "new_site", speedup: Any = 1, labor_cut: Any = 1) -> dict[str, Any]:
    """The main budget with the used-tool fab in place of a bought one.

    speedup divides staff and build years. labor_cut divides the labor-heavy capital lines. Either can be a pair, for the low and
    high ends.
    """
    if isinstance(speedup, tuple):
        return by_end(lambda s, c: plan(cfg, budget, case, s, c), speedup, labor_cut)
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
    b["capacity_wspm"], b["mask_writers"] = cfg["wspm"], cfg["mask_writers"]
    b["production_orders"] = False  # shared runs use most of this fab, so production goes to a partner
    return b


def sized_85(cfg: dict[str, Any]) -> dict[str, Any]:
    """Scale the 82-tool reference assumptions to the 85-tool plan (matching fab_optimizer.with_tools)."""
    p = cfg["plan_85"]
    counts = p["tools"]
    c = copy.deepcopy(cfg)
    k = 1 + p["grows_with_tools"] * (sum(counts.values()) / total_tools(cfg) - 1)
    for name in GROWING:
        c[name] = [x * k for x in c[name]]
    c["cleanroom"]["square_feet"] = [x * k for x in c["cleanroom"]["square_feet"]]
    us_non_staff = (c["running"]["us_fixed_usd"] - c["running"]["staff"] * c["ai"]["us_salary_usd"]) * k
    c["running"]["staff"] *= k
    c["running"]["non_staff_usd"] = [x * k for x in c["running"]["non_staff_usd"]]
    c["running"]["us_fixed_usd"] = us_non_staff + c["running"]["staff"] * c["ai"]["us_salary_usd"]
    c["tools"] = [{**t, "min": counts[t["tool"]], "steps": 0} for t in c["tools"] if counts.get(t["tool"])]
    return c


def plan_85(
    cfg: dict[str, Any],
    budget: dict[str, Any],
    case: str | None = None,
    speedup: Any = 1,
    labor_cut: Any = 1,
) -> dict[str, Any]:
    """The current 85-tool, 10-wafer, existing-cleanroom budget plan (matching speed_curve.py)."""
    if isinstance(speedup, tuple):
        return by_end(lambda s, c: plan_85(cfg, budget, case, s, c), speedup, labor_cut)
    p = cfg["plan_85"]
    chosen_case = p["case"] if case is None else case
    sc = sized_85(cfg)
    build_b = plan(sc, budget, case=chosen_case, speedup=speedup, labor_cut=labor_cut)
    op_sc = copy.deepcopy(sc)
    us_non_staff = op_sc["running"]["us_fixed_usd"] - op_sc["running"]["staff"] * op_sc["ai"]["us_salary_usd"]
    op_sc["running"]["staff"] = p["operating_staff"]
    op_sc["running"]["us_fixed_usd"] = us_non_staff + op_sc["running"]["staff"] * op_sc["ai"]["us_salary_usd"]
    b = plan(op_sc, budget, case=chosen_case, speedup=speedup, labor_cut=labor_cut)
    b["running"]["open_team_usd"] = copy.deepcopy(budget["running"]["open_team_usd"])
    b["build_phase"]["running"] = build_b["running"]
    b["capacity_wspm"] = p["runs_per_year"] * p["wafers_per_run"] // 12
    o = copy.deepcopy(b["offers"])
    o["wafers_per_run"] = p["wafers_per_run"]
    o["new_plates_per_run"] = p["new_plates_per_run"]
    o["mask_usd_per_run"] = o["mask_usd_per_run"] / budget["offers"]["new_plates_per_run"] * p["new_plates_per_run"]
    b["offers"] = o
    return b


def levers(cfg: dict[str, Any], budget: dict[str, Any]) -> list[tuple[str, Range]]:
    """Change in the money to open from one change at a time, new cleanroom, today's staffing (82-tool reference)."""
    def cost(c: dict[str, Any], **kw: Any) -> Range:
        b = plan(c, budget, **kw)
        return opening_cost(b, REGION, "low"), opening_cost(b, REGION, "high")

    def fewer_tools(n: int) -> dict[str, Any]:
        c, share = copy.deepcopy(cfg), 1 - n / total_tools(cfg)
        for t in c["tools"]:
            t["price_usd"] = [p * share for p in t["price_usd"]]
        c["move_and_install_per_tool_usd"] = [x * share for x in c["move_and_install_per_tool_usd"]]
        return c

    smaller = copy.deepcopy(cfg)
    smaller["cleanroom"]["square_feet"] = [x * 0.8 for x in smaller["cleanroom"]["square_feet"]]
    base = cost(cfg)
    bought = fab_parts(cfg)["Used tools"]
    donated = tuple(base[i] - bought[i] * (1 + cfg["contingency"][i]) for i in (0, 1))
    options = [
        ("Existing cleanroom", cost(cfg, case="existing_cleanroom")),
        ("The AI crew and a shorter build", cost(cfg, speedup=ai_speedup(cfg))),
        ("All tools donated, still refurbished", donated),
        ("A cleanroom one fifth smaller", cost(smaller)),
        ("Ten fewer tools", cost(fewer_tools(10))),
    ]
    return [(name, (c[0] - base[0], c[1] - base[1])) for name, c in options]


def levers_85(cfg: dict[str, Any], budget: dict[str, Any]) -> list[tuple[str, Range]]:
    """Change in the money to open from one change at a time, starting from the 85-tool existing-cleanroom plan."""
    sc = sized_85(cfg)

    def cost(c: dict[str, Any] = cfg, **kw: Any) -> Range:
        b = plan_85(c, budget, **kw)
        return opening_cost(b, REGION, "low"), opening_cost(b, REGION, "high")

    def fewer_tools(n: int) -> dict[str, Any]:
        c = copy.deepcopy(cfg)
        share = 1 - n / sum(c["plan_85"]["tools"].values())
        for t in c["tools"]:
            t["price_usd"] = [p * share for p in t["price_usd"]]
        c["move_and_install_per_tool_usd"] = [x * share for x in c["move_and_install_per_tool_usd"]]
        return c

    smaller = copy.deepcopy(cfg)
    smaller["cleanroom"]["square_feet"] = [x * 0.8 for x in smaller["cleanroom"]["square_feet"]]
    base = cost()
    bought = fab_parts(sc, "existing_cleanroom")["Used tools"]
    donated = tuple(base[i] - bought[i] * (1 + cfg["contingency"][i]) for i in (0, 1))
    options = [
        ("Build a new cleanroom instead", cost(case="new_site")),
        ("The AI crew and a shorter build", cost(speedup=ai_speedup(cfg))),
        ("All tools donated, still refurbished", donated),
        ("Ten fewer tools", cost(fewer_tools(10))),
        ("A cleanroom one fifth smaller", cost(smaller)),
    ]
    return [(name, (c[0] - base[0], c[1] - base[1])) for name, c in options]


def r(lo: float, hi: float) -> str:
    return f"{lo / 1e6:,.0f}-{hi / 1e6:,.0f}"


def main() -> int:
    parser = argparse.ArgumentParser(description="Cost of building the open fab from used 200 mm tools.")
    parser.add_argument("--82-tool", action="store_true", dest="legacy_82", help="show the older 82-tool, 1,500 wafer-a-month reference table")
    args = parser.parse_args()
    cfg, budget = json.loads(DEFAULT_PATH.read_text(encoding="utf-8")), base_plan()
    if args.legacy_82:
        print(f"=== Reference Baseline (82 Tools): {cfg['wspm']:,} Wafers a Month, 180 nm, {REGION} ===")
        print(f"{'':<48}{'Tools':>5}{'Could run':>12}")
        for t in cfg["tools"]:
            run = f"{capacity_wspm(cfg, t):,.0f}" if t["steps"] else "-"
            print(f"{t['tool']:<48}{tool_count(cfg, t):>5}{run:>12}")
        print(f"{'Total':<48}{total_tools(cfg):>5}")
        print(f"\nCould run: wafers a month by speed alone. Speed alone needs {tools_for_speed_alone(cfg)} process and measurement tools; the rest are spares or kept apart")
        print("\n$M (new cleanroom)")
        for k, v in fab_parts(cfg).items():
            print(f"{k:<36}{r(*v):>12}")
        return 0

    p, sc = cfg["plan_85"], sized_85(cfg)
    print(f"=== Building from Used 200 mm Tools: {sum(p['tools'].values())} Tools, {p['runs_per_year']} Runs of {p['wafers_per_run']} Wafers a Year, 180 nm, {REGION} ===")
    print(f"{'':<48}{'85-tool':>8}{'82-ref':>8}")
    for t in cfg["tools"]:
        print(f"{t['tool']:<48}{p['tools'][t['tool']]:>8}{tool_count(cfg, t):>8}")
    print(f"{'Total':<48}{sum(p['tools'].values()):>8}{total_tools(cfg):>8}")
    print("\n$M (existing cleanroom vs. new cleanroom)")
    ex_parts, new_parts = fab_parts(sc, "existing_cleanroom"), fab_parts(sc, "new_site")
    print(f"{'Item':<36}{'Existing':>12}{'New site':>12}")
    for k in ex_parts:
        print(f"{k:<36}{r(*ex_parts[k]):>12}{r(*new_parts[k]):>12}")
    ex_sum = tuple(sum(v[i] for v in ex_parts.values()) for i in (0, 1))
    new_sum = tuple(sum(v[i] for v in new_parts.values()) for i in (0, 1))
    print(f"{'Fab total':<36}{r(*ex_sum):>12}{r(*new_sum):>12}")

    print("\nChange in the money to open, $M, from an existing cleanroom at today's staffing")
    for name, (lo, hi) in levers_85(cfg, budget):
        print(f"{name:<40}{lo / 1e6:>+8,.0f}{hi / 1e6:>+8,.0f}")

    ai = ai_speedup(cfg)
    print(f"\n{'':<46}{'All capital':>12}{'To open':>12}{'Each year':>12}{'Staff':>7}")
    for region in (REGION, "Japan", US):
        print(region)
        for case, label in (("existing_cleanroom", "Existing cleanroom"), ("new_site", "New cleanroom")):
            for note, speedup, cut in (("", 1, 1), (", with AI", ai, 1), (", and labor-heavy capital", ai, ai)):
                b = plan_85(cfg, budget, case, speedup, cut)
                cap, op, yr = (r(f("low"), f("high")) for f in (
                    lambda e: capital(b, e), lambda e: opening_cost(b, region, e), lambda e: running_cost(b, region, e)))
                print(f"  {label + note:<44}{cap:>12}{op:>12}{yr:>12}{staff_words(b['running']['staff']):>7}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

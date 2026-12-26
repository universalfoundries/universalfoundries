#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
"""Choose the used-tool set that meets a turnaround goal for the least money.

Tools that must stay apart for cleanliness form separate pools. Waiting in each pool comes from a
standard queueing approximation (Hopp and Spearman, Factory Physics) that includes breakdowns. The
search starts from the fewest tools that can carry the load, then keeps adding the tool that saves
the most time per dollar until the goal is met, and last removes any tool it no longer needs.
It also estimates how much of the set might be donated.
"""

from __future__ import annotations

import copy
import json
import math
from collections import Counter
from pathlib import Path
from typing import Any

from mpw_model import DEFAULT_MPW_ASSUMPTIONS_PATH
from process_flow import DEFAULT_PATH as REDRAFT_PATH
from process_flow import FIRST_PATH, exposures, plates, with_fallbacks
from process_flow import load as load_flow
from public_fab_budget import base_plan, opening_cost
from used_tool_fab import DEFAULT_PATH as TOOL_PATH
from used_tool_fab import CASES, HOURS_PER_MONTH, REGION, ai_speedup, plan, r, tool_count, total_tools

DEFAULT_PATH = Path(__file__).with_name("fab_optimizer_assumptions.json")
Counts = dict[str, int]
GROWING = ("first_spares_usd", "gas_and_chemical_systems_usd", "utilities_usd")


def load() -> tuple[dict[str, Any], dict[str, Any], dict[str, Any]]:
    return tuple(json.loads(p.read_text(encoding="utf-8")) for p in (DEFAULT_PATH, TOOL_PATH)) + (load_flow(FIRST_PATH),)


def load_case(change: dict[str, Any]) -> tuple[dict[str, Any], dict[str, Any], dict[str, Any], dict[str, float]]:
    """The settings with some of them changed, plus the changes that Line handles itself.

    set: new values for entries in fab_optimizer_assumptions.json. skip: steps to leave out.
    redraft: use the newer flow, which shares more masks, on tools chosen for the first draft.
        "fallbacks" puts back the masks we would need if sharing fails at 5 to 10 V.
    """
    opt, tools, flow = load()
    change = dict(change)
    for key, value in change.pop("set", {}).items():
        if key in opt["goal"]:
            opt["goal"][key] = value
        elif isinstance(opt[key], dict) and "value" in opt[key]:
            opt[key]["value"] = value
        elif isinstance(opt[key], dict):
            opt[key].update(value)
        else:
            opt[key] = value
    before = exposures(flow["steps"])
    redraft = change.pop("redraft", False)
    if redraft:
        flow = load_flow(REDRAFT_PATH)
        flow = with_fallbacks(flow) if redraft == "fallbacks" else flow
    skip = set(change.pop("skip", ()))
    if skip or before != exposures(flow["steps"]):
        flow["steps"] = [s for s in flow["steps"] if s["id"] not in skip]
        for p in opt["pools"]:
            if p.get("visits") == before:  # measured once after each exposure
                p["visits"] = exposures(flow["steps"])
    return opt, tools, flow, change


def pool_visits(opt: dict[str, Any], flow: dict[str, Any]) -> dict[str, int]:
    front = set(opt["front_end"])
    visits = {}
    for p in opt["pools"]:
        if "visits" in p:
            visits[p["pool"]] = p["visits"]
        elif "steps" in p:
            visits[p["pool"]] = sum(s["id"] in p["steps"] for s in flow["steps"])
        else:
            zone = p.get("zone")
            visits[p["pool"]] = sum(
                s["tools"].count(p["tool"]) for s in flow["steps"] if zone is None or (s["module"] in front) == (zone == "front")
            )
    return visits


class Line:
    def __init__(self, opt: dict[str, Any], tools: dict[str, Any], flow: dict[str, Any], **change: float) -> None:
        self.opt, self.cfg, self.flow, self.visits = opt, tools, flow, pool_visits(opt, flow)
        self.by_tool = {t["tool"]: t for t in tools["tools"]}
        self.sources = {p["pool"]: Counter(s["source"] for s in flow["steps"] if "source" in s and p["tool"] in s["tools"]) for p in opt["pools"]}
        self.changeover = change.get("changeover_hours", opt["changeover_hours"]["value"])
        self.sampled = {p["pool"]: p.get("sampled", 1) for p in opt["pools"]}
        self.tool_of = {p["pool"]: p["tool"] for p in opt["pools"]}
        self.availability = change.get("availability", opt["availability"]["value"])
        self.repair = change.get("repair_hours", opt["repair_hours"]["value"])
        self.wspm = change.get("wspm", tools["wspm"])
        self.spare_rule = int(change.get("fewest_per_group", opt["fewest_per_group"]["value"]))
        self.setup = change.get("setup_hours", 0.0)  # loading, pumping down and first-wafer checks for each lot
        self.split = int(change.get("lots_per_run", opt["lots_per_run"]["value"]))
        self.grows = opt["grows_with_tools"]["value"]
        room = tools["cleanroom"]
        services = [sum(tools[k][i] for k in GROWING) + room["square_feet"][i] * room["usd_per_square_foot"][i] for i in (0, 1)]
        self.services_per_tool = self.grows * sum(services) / 2 / total_tools(tools)
        self.runs_per_hour = self.wspm / opt["wafers_per_run"] / HOURS_PER_MONTH * opt["extra_load"]["value"]

    def lot_hours(self, pool: str, wafers: int | None = None) -> float:
        """Hours for one lot, at the plan's run size unless told otherwise."""
        tool, wafers = self.tool_of[pool], wafers or self.opt["wafers_per_run"]
        return self.opt["whole_run_hours"].get(tool) or self.setup + self.sampled[pool] * wafers / self.split / self.by_tool[tool]["wafers_per_hour"]

    def changeover_hours(self, pool: str) -> float:
        """Average changeover time a lot meets if lots of each element arrive at random."""
        n = self.sources[pool]
        return self.changeover * (1 - sum((x / n.total()) ** 2 for x in n.values())) if n else 0.0

    def busy_hours(self, pool: str) -> float:
        return self.lot_hours(pool) + self.changeover_hours(pool)

    def arrivals(self, pool: str) -> float:
        """Visits per hour. Some tools treat the whole run at once; elsewhere each lot is a visit."""
        lots = 1 if self.tool_of[pool] in self.opt["whole_run_hours"] else self.split
        return self.runs_per_hour * lots * self.visits[pool]

    def fewest(self, pool: str) -> int:
        load = self.arrivals(pool) * self.busy_hours(pool) / self.availability
        return max(self.spare_rule, math.floor(load) + 1)

    def wait_hours(self, pool: str, n: int) -> float:
        a, t0 = self.availability, self.busy_hours(pool)
        te = t0 / a
        use = self.arrivals(pool) * te / n
        if use >= 1:
            return math.inf
        spread = self.opt["run_variability"] + 2 * a * (1 - a) * self.repair / t0  # breakdowns, exponential repairs
        return (1 + spread) / 2 * use ** (math.sqrt(2 * (n + 1)) - 1) / (n * (1 - use)) * te

    def pool_days(self, pool: str, n: int) -> float:
        a = self.availability
        hours = self.busy_hours(pool) / a + self.opt["handling_hours"]["value"] + self.wait_hours(pool, n)
        return self.visits[pool] * hours * self.opt["hold_factor"]["value"] / 24

    def days(self, counts: Counts) -> float:
        """From a run closing to chips shipped."""
        return self.opt["goal"]["days_outside_line"] + sum(self.pool_days(p, n) for p, n in counts.items())

    def unit_usd(self, tool: str, i: int) -> float:
        """Buy, refurbish and install one tool, before contingency. i is 0 for low, 1 for high."""
        price = self.by_tool[tool]["price_usd"][i]
        return price * (1 + self.cfg["refurbish_share_of_price"][i]) + self.cfg["move_and_install_per_tool_usd"][i]

    def mid_usd(self, counts: Counts) -> float:
        return sum(n * (sum(self.unit_usd(self.tool_of[p], i) for i in (0, 1)) / 2 + self.services_per_tool) for p, n in counts.items())

    def optimize(self, goal_days: float) -> Counts:
        counts = {p: self.fewest(p) for p in self.visits}
        price = {p: self.mid_usd({p: 1}) for p in counts}
        while self.days(counts) > goal_days:
            gain = {p: (self.pool_days(p, n) - self.pool_days(p, n + 1)) / price[p] for p, n in counts.items()}
            best = max(gain, key=gain.__getitem__)
            if gain[best] * price[best] < 1e-3:
                raise ValueError(f"Cannot reach {goal_days} days; the floor is about {self.days(counts):.1f}")
            counts[best] += 1
        for p in sorted(counts, key=price.__getitem__, reverse=True):
            while counts[p] > self.fewest(p) and self.days({**counts, p: counts[p] - 1}) <= goal_days:
                counts[p] -= 1
        return counts

    def best_split(self, totals: Counts) -> Counts:
        """Share a fixed number of each tool among its pools as well as possible."""
        counts = {p: self.fewest(p) for p in self.visits}
        for tool, total in totals.items():
            pools = [p for p in counts if self.tool_of[p] == tool]
            while pools and sum(counts[p] for p in pools) < total:
                counts[max(pools, key=lambda p: self.pool_days(p, counts[p]) - self.pool_days(p, counts[p] + 1))] += 1
        return counts


def two_sets(opt: dict[str, Any], tools: dict[str, Any], flow: dict[str, Any]) -> tuple[Counts, Counts]:
    """The set to start with, which needs good upkeep, and the full set for the cautious case."""
    good = opt["good_upkeep"]
    start = Line(opt, tools, flow, availability=good["availability"], repair_hours=good["repair_hours"])
    return start.optimize(good["formula_days"]), Line(opt, tools, flow).optimize(opt["goal"]["formula_days"])


def by_tool(line: Line, counts: Counts) -> Counts:
    out: Counts = {}
    for p, n in counts.items():
        out[line.tool_of[p]] = out.get(line.tool_of[p], 0) + n
    for tool in line.opt["support_tools"]:
        out[tool] = tool_count(line.cfg, line.by_tool[tool])
    return out


def with_tools(cfg: dict[str, Any], tools: Counts, grows: float = 0) -> dict[str, Any]:
    """The cost model's settings with this tool set in place of its own.

    grows is the share of space, services, spares and running costs that rises with the number of tools.
    """
    c = copy.deepcopy(cfg)
    k = 1 + grows * (sum(tools.values()) / total_tools(cfg) - 1)
    for name in GROWING:
        c[name] = [x * k for x in c[name]]
    c["cleanroom"]["square_feet"] = [x * k for x in c["cleanroom"]["square_feet"]]
    c["running"]["staff"] *= k
    c["running"]["non_staff_usd"] = [x * k for x in c["running"]["non_staff_usd"]]
    c["tools"] = [{**t, "min": tools[t["tool"]], "steps": 0} for t in c["tools"] if tools.get(t["tool"])]
    return c


def current(line: Line) -> Counts:
    totals = {t["tool"]: tool_count(line.cfg, t) for t in line.cfg["tools"]}
    return line.best_split(totals)


def donations(line: Line, tools: Counts, scale: float) -> tuple[float, tuple[float, float]]:
    """Expected number of gifts, and the purchase money they save, with contingency."""
    d = line.opt["donation"]
    chance = {t: min(d["cap"], d["chance"][t] * scale) for t in tools}
    gifts = sum(n * chance[t] for t, n in tools.items())
    saved = tuple(sum(n * chance[t] * line.by_tool[t]["price_usd"][i] for t, n in tools.items()) * (1 + line.cfg["contingency"][i]) for i in (0, 1))
    return gifts, saved


def opening(cfg: dict[str, Any], tools: Counts, grows: float = 0, writer: tuple[float, float] = (0, 0), **kw: Any) -> tuple[float, float]:
    c = with_tools(cfg, tools, grows)
    shop = c["other_capital_usd"]["Mask shop"]
    c["other_capital_usd"]["Mask shop"] = [shop[i] + writer[i] for i in (0, 1)]
    b = plan(c, base_plan(), **kw)
    return opening_cost(b, REGION, "low"), opening_cost(b, REGION, "high")


def runs_a_year(opt: dict[str, Any], new_plates: int) -> float:
    """Runs a year that one mask writer can supply, working around the clock."""
    strategies = json.loads(DEFAULT_MPW_ASSUMPTIONS_PATH.read_text(encoding="utf-8"))["mask_strategies"]
    return strategies["inhouse_mask_writer"]["max_24x7_plate_capacity"] / new_plates


def without_low_voltage(flow: dict[str, Any]) -> dict[str, Any]:
    """With no 1.8 V transistors to protect, the PMOS extension can share the P+ plate."""
    steps = [s for s in flow["steps"] if not s["id"].startswith("LV")]
    return {**flow, "steps": [{**s, "plate": "PSD"} if s["id"] == "PLDD" else s for s in steps]}


def main() -> int:
    opt, cfg, flow = load()
    goal = opt["goal"]["formula_days"]
    line = Line(opt, cfg, flow)
    now = current(Line(opt, cfg, flow, fewest_per_group=1))
    start, best = two_sets(opt, cfg, flow)
    now_t, start_t, best_t = (by_tool(line, x) for x in (now, start, best))
    good = opt["good_upkeep"]
    writer = tuple(opt["second_mask_writer_usd"]["value"])
    print(f"=== Cheapest Tool Set for {goal} Days by the Formula, {line.wspm:,} Wafers a Month ===")
    print("The formula runs optimistic. fab_line_sim.py gives the turnaround to expect.")
    print(f"'Start' needs tools ready {good['availability']:.0%} of the time and {good['repair_hours']}-hour repairs. 'Full' is the cautious case.")
    print(f"{'':<48}{'Now':>5}{'Start':>7}{'Full':>6}")
    for t in (t["tool"] for t in cfg["tools"]):
        print(f"{t:<48}{now_t[t]:>5}{start_t[t]:>7}{best_t[t]:>6}")
    print(f"{'Total':<48}{sum(now_t.values()):>5}{sum(start_t.values()):>7}{sum(best_t.values()):>6}")

    print("\n--- Cheapest Set for Each Formula Goal, second mask writer included ---")
    print(f"{'Days':>6}{'Tools':>7}{'To open, $M':>14}")
    for g in (55, 50, 47, 45, 43, 41, 39, 37):
        try:
            tools = by_tool(line, line.optimize(g))
        except ValueError as e:
            print(f"{g:>6}   {e}")
            continue
        print(f"{g:>6}{sum(tools.values()):>7}{r(*opening(cfg, tools, line.grows, writer)):>14}")

    print("\n--- What 1.8 V Costs ---")
    for label, f in (("With 1.8 V", flow), ("Without", without_low_voltage(flow))):
        x = Line(opt, cfg, f)
        new = plates(f["steps"]) - opt["goal"]["plates_kept_between_runs"]
        tools = by_tool(x, x.optimize(goal))
        print(f"{label:<12}{plates(f['steps'])} plates, {exposures(f['steps'])} exposures, {sum(tools.values())} tools, "
              f"{runs_a_year(opt, new):.0f} runs a year from one mask writer")
    unshared = exposures(flow["steps"]) - opt["goal"]["plates_kept_between_runs"]
    print(f"Without reusing the three threshold plates: {runs_a_year(opt, unshared):.0f} runs a year")
    print(f"The plan needs {cfg['wspm'] * 12 / opt['wafers_per_run']:.0f} runs a year, so it needs a second mask writer")
    print()
    for name, tools, ready, hours in (("Start", start_t, good["availability"], good["repair_hours"]), ("Full", best_t, line.availability, line.repair)):
        down = sum(tools.values()) * (1 - ready)
        print(f"{name}: about {down:.0f} tools down at a time, and {down * 24 / hours:.0f} new breakdowns a day")

    print("\n--- Donations: expected gifts among the full set ---")
    for name, scale in opt["donation"]["scenarios"].items():
        gifts, saved = donations(line, best_t, scale)
        print(f"{name:<10}{gifts:>5.0f} tools, saving ${r(*saved)}M")
    share = [sum(n * line.by_tool[t]["price_usd"][i] for t, n in best_t.items()) / sum(n * line.unit_usd(t, i) for t, n in best_t.items()) for i in (0, 1)]
    print(f"A free tool saves only {min(share):.0%}-{max(share):.0%} of its installed cost")
    chance = opt["donation"]["chance"]
    worth = {t: n * chance[t] * sum(line.by_tool[t]["price_usd"]) / 2 for t, n in best_t.items()}
    print(f"{'Expected saving, before contingency':<48}{'Tools':>6}{'Chance':>8}{'$k':>7}")
    for t in sorted(worth, key=worth.__getitem__, reverse=True):
        print(f"{t:<48}{best_t[t]:>6}{chance[t]:>8.0%}{worth[t] / 1e3:>7.0f}")

    print("\n--- Money to Open, $M ---")
    ai = ai_speedup(cfg)
    print(f"{'':<40}{'Today':>10}{'With AI':>10}")
    for label, tools, extra in (("Now", now_t, (0, 0)), ("Start, one writer", start_t, (0, 0)), ("Start", start_t, writer), ("Full", best_t, writer)):
        for case, site in CASES.items():
            print(f"{label + ', ' + site.lower():<40}{r(*opening(cfg, tools, line.grows, extra, case=case)):>10}{r(*opening(cfg, tools, line.grows, extra, case=case, speedup=ai)):>10}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

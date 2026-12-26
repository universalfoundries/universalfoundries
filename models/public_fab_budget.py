#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
"""One budget for the open fab, by location and demand, and what the support buys.

The fab is treated as a public good: support is a yearly cost to be funded, not a gap that must
close. Demand and repeat orders follow the evidence case in reorder_ramp.py (4.5% of designs
reach production, orders last several years). Low and high are planning ranges, not quotes;
several inputs are placeholders and are marked as such in public_fab_assumptions.json.
"""

from __future__ import annotations

import argparse
import json
from dataclasses import asdict, dataclass
from pathlib import Path
from typing import Any

from chip_offers import with_offer
from mpw_model import DEFAULT_MPW_ASSUMPTIONS_PATH, evaluate_scale
from reorder_ramp import CAPACITY_WAFERS, DEMAND, SCENARIOS, run

DEFAULT_PATH = Path(__file__).with_name("public_fab_assumptions.json")
EVIDENCE = SCENARIOS[2]
ENDS = ("low", "high")
US = "United States"
FAB_ITEM = "Buy a running 200 mm fab"


@dataclass(frozen=True)
class Support:
    region: str
    demand: float
    end: str
    build_usd: float  # capital plus running costs before the first shuttle
    yearly_usd: list[float]  # support in operating years 1-5
    designs: list[int]
    open_tiles: list[int]

    @property
    def operating_usd(self) -> float:
        return sum(self.yearly_usd)

    @property
    def total_usd(self) -> float:
        return self.build_usd + self.operating_usd

    @property
    def operating_per_design_usd(self) -> float:
        return self.operating_usd / sum(self.designs)


def base_plan(path: Path = DEFAULT_PATH) -> dict[str, Any]:
    """The earlier plan: buy a running fab of 5,000 wafers a month."""
    return json.loads(path.read_text(encoding="utf-8"))


def main_plan(path: Path = DEFAULT_PATH, speedup: Any = 1, case: str | None = None, ai: bool = False) -> dict[str, Any]:
    """The current plan: 85 used tools in an existing cleanroom, running up to 360 ten-wafer runs a year."""
    import used_tool_fab  # imported here because it builds on this module

    tools = json.loads(used_tool_fab.DEFAULT_PATH.read_text(encoding="utf-8"))
    return used_tool_fab.plan_85(tools, base_plan(path), case=case, speedup=used_tool_fab.ai_speedup(tools) if ai else speedup)


def capacity_wafers(cfg: dict[str, Any]) -> int:
    return cfg.get("capacity_wspm", CAPACITY_WAFERS // 12) * 12


def run_limit(cfg: dict[str, Any], mpw: dict[str, Any]) -> int:
    """Runs a year the fab can make: the tighter of wafers and, if the plan sets mask writers, plates."""
    wafers = capacity_wafers(cfg) // cfg["offers"]["wafers_per_run"]
    if "mask_writers" not in cfg:
        return wafers
    s = with_offer(mpw, cfg["offers"])["mask_strategies"]["inhouse_mask_writer"]
    masks = cfg["mask_writers"] * s["max_24x7_plate_capacity"] // s["custom_plates_per_shuttle"]
    return min(masks, wafers)


def capital(cfg: dict[str, Any], end: str) -> float:
    return sum(c[f"{end}_usd"] for c in cfg["capital"]) * (1 + cfg["contingency"][end])


def placeholder_share(cfg: dict[str, Any], end: str) -> float:
    """Share of capital, before contingency, that rests on guesses."""
    key = f"{end}_usd"
    guesses = sum(c[key] for c in cfg["capital"] if c["basis"] == "placeholder")
    return guesses / sum(c[key] for c in cfg["capital"])


def base_fixed(cfg: dict[str, Any], region: str, end: str = "low") -> float:
    r = cfg["running"].get("by_end", {}).get(end, cfg["running"])
    if region == US:
        return r["us_fixed_usd"]
    return r["non_staff_fixed_usd"] + r["staff"] * r["regions_loaded_salary_usd"][region]


def running_cost(cfg: dict[str, Any], region: str, end: str) -> float:
    r = cfg["running"].get("by_end", {}).get(end, cfg["running"])  # the AI case has a different crew at each end
    extra = r.get("non_staff_extra_usd", {}).get(end, 0)
    return base_fixed(cfg, region, end) + extra + r["tool_replacement_usd"][end] + r["open_team_usd"][end]


def opening_cost(cfg: dict[str, Any], region: str, end: str) -> float:
    """Capital plus running costs before the first customer run."""
    b = cfg["build_phase"]
    build_cfg = {**cfg, "running": b["running"]} if "running" in b else cfg
    return capital(cfg, end) + running_cost(build_cfg, region, end) * b["years"][end] * b["share_of_running_cost"][end]


def regions(cfg: dict[str, Any]) -> list[str]:
    return [*cfg["running"]["regions_loaded_salary_usd"], US]


def support(cfg: dict[str, Any], mpw: dict[str, Any], region: str, demand: float, end: str) -> Support:
    mpw = with_offer(mpw, cfg["offers"])
    cost = running_cost(cfg, region, end)
    ramp = mpw["early_loading"]
    most = run_limit(cfg, mpw)
    runs_by_year = [min(round(n * demand), most) for n in ramp["ramp_shuttles_per_year"]]
    mpw = {**mpw, "early_loading": {**ramp, "ramp_shuttles_per_year": runs_by_year}}
    # No wafers for production orders means none are made
    years = run(mpw, EVIDENCE, 1.0, capacity_wafers(cfg) if cfg.get("production_orders", True) else 0)
    monitors = mpw["reticle_and_tile"]["reserved_pcm_tiles_per_reticle"]
    tiles = []
    for runs, fill in zip(runs_by_year, ramp["ramp_organic_paid_fill_rate"], strict=True):
        sc = evaluate_scale(mpw, runs, paid_fill_rate_override=fill)
        tiles.append(sc.experiment_tiles_per_year - runs * monitors)
    return Support(
        region=region,
        demand=demand,
        end=end,
        build_usd=opening_cost(cfg, region, end),
        yearly_usd=[max(0.0, cost - y.contribution_usd) for y in years],
        designs=[y.tapeouts for y in years],
        open_tiles=tiles,
    )


def tries_per_year(cfg: dict[str, Any], close_to_chip_days: float, wait_days: float) -> float:
    return 365 / (cfg["iteration"]["redesign_days"] + wait_days + close_to_chip_days)


def users_needed(cfg: dict[str, Any], s: Support, value: str, with_opening: bool = False) -> float:
    """Yearly users of the open data needed to cover what access to chips does not."""
    v = cfg["public_value"]
    cost = s.operating_usd / len(s.yearly_usd)
    if with_opening:
        cost += s.build_usd / v["opening_cost_spread_years"]
    access = v["access_value_per_design_usd"] * sum(s.designs) / len(s.designs)
    return max(0.0, cost - access) / v["value_per_user_usd"][value]


def m(x: float) -> str:
    return f"{x / 1e6:,.0f}"


def rng(cfg: dict[str, Any], mpw: dict[str, Any], region: str, demand: float, get: Any) -> str:
    lo, hi = (m(get(support(cfg, mpw, region, demand, e))) for e in ENDS)
    return lo if lo == hi else f"{lo}-{hi}"


def print_report(cfg: dict[str, Any], mpw: dict[str, Any]) -> None:
    print("=== Open Fab as a Public Good: Budget and What It Buys ($M) ===")
    wafers = cfg["offers"]["wafers_per_run"]
    if wafers < 50:
        print(f"Up to {run_limit(cfg, mpw)} runs of {wafers} wafers a year ({capacity_wafers(cfg) // 12:,} customer wafers a month)")
    else:
        print(f"{capacity_wafers(cfg) // 12:,} wafers a month")
    print("\n--- 1. Capital to Open (* = our guess, no source yet) ---")
    for c in cfg["capital"]:
        mark = "*" if c["basis"] == "placeholder" else " "
        print(f"{c['item'] + mark:<42}{m(c['low_usd']):>6}{m(c['high_usd']):>8}")
    print(f"{'Contingency*':<42}" + "".join(f"{cfg['contingency'][e]:>{w}.0%}" for e, w in zip(ENDS, (6, 8), strict=True)))
    print(f"{'Total capital':<42}{m(capital(cfg, 'low')):>6}{m(capital(cfg, 'high')):>8}")
    print(f"Guesses are {placeholder_share(cfg, 'low'):.0%}-{placeholder_share(cfg, 'high'):.0%} of capital before contingency.")
    cold = cfg["cold_fab_restart_usd"]
    if "capacity_wspm" not in cfg:
        print(f"A closed fab would add ${m(cold['low'])}-{m(cold['high'])}M to restart, less any discount on the price.")

    print("\n--- 2. Running Cost a Year, by Location ---")
    print(f"{'Location':<18}{'Base':>8}{'With tools and open team':>27}")
    for r in regions(cfg):
        lo, hi = (m(running_cost(cfg, r, e)) for e in ENDS)
        print(f"{r:<18}{m(base_fixed(cfg, r)):>8}{f'{lo}-{hi}':>27}")

    print("\n--- 3. Money Needed Before the First Customer Run (capital + build-phase running) ---")
    for r in regions(cfg):
        print(f"{r:<18}{rng(cfg, mpw, r, 1.0, lambda s: s.build_usd):>12}")

    print("\n--- 4. Yearly Support, Southeast Asia, Operating Years 1-5 ---")
    print(f"{'Demand vs plan':<16}" + "".join(f"{'Y' + str(i):>9}" for i in range(1, 6)) + f"{'Five years':>13}")
    for d in DEMAND:
        cells = [rng(cfg, mpw, "Southeast Asia", d, lambda s, i=i: s.yearly_usd[i]) for i in range(5)]
        print(f"{d:<16.0%}" + "".join(f"{c:>9}" for c in cells) + f"{rng(cfg, mpw, 'Southeast Asia', d, lambda s: s.operating_usd):>13}")

    print("\n--- 5. Whole Ask: Opening Plus Five Operating Years ---")
    print(f"{'Location':<18}" + "".join(f"{f'{d:.0%} demand':>15}" for d in DEMAND))
    for r in regions(cfg):
        print(f"{r:<18}" + "".join(f"{rng(cfg, mpw, r, d, lambda s: s.total_usd):>15}" for d in DEMAND))

    print("\n--- 6. What It Buys in Five Operating Years, Southeast Asia ---")
    print(f"{'Demand':<10}{'Paid designs':>14}{'Open tiles':>12}{'Yearly support per design':>28}{'With opening cost':>20}")
    for d in DEMAND:
        lo, hi = (support(cfg, mpw, "Southeast Asia", d, e) for e in ENDS)
        n = sum(lo.designs)
        ops = f"${lo.operating_per_design_usd:,.0f}-{hi.operating_per_design_usd:,.0f}"
        full = f"${lo.total_usd / n:,.0f}-{hi.total_usd / n:,.0f}"
        print(f"{d:<10.0%}{n:>14,}{sum(lo.open_tiles):>12,}{ops:>28}{full:>20}")

    it = cfg["iteration"]
    print("\n--- 7. Design Tries a Year for One Team ---")
    fast, slow = it["today_close_to_chip_days"]
    w = it["today_wait_for_run_days"]
    print(f"Today, 6-13 months, quarterly runs: {tries_per_year(cfg, slow, w):.1f}-{tries_per_year(cfg, fast, w):.1f}")
    for days in (60, 30):
        print(f"{days} days, weekly runs, no queue: {tries_per_year(cfg, days, 3.5):.1f}")

    v = cfg["public_value"]
    print("\n--- 8. Users of Open Data Needed Each Year to Justify the Support, Southeast Asia ---")
    print(f"Counts each paid design at ${v['access_value_per_design_usd']:,} and each data user at "
          f"${v['value_per_user_usd']['low']:,}-{v['value_per_user_usd']['high']:,} a year.")
    print(f"{'Demand':<10}{'Yearly support only':>22}{'With opening cost':>20}")
    for d in DEMAND:
        lo, hi = (support(cfg, mpw, "Southeast Asia", d, e) for e in ENDS)
        cells = [f"{users_needed(cfg, lo, 'high', o):,.0f}-{users_needed(cfg, hi, 'low', o):,.0f}" for o in (False, True)]
        print(f"{d:<10.0%}{cells[0]:>22}{cells[1]:>20}")


def main() -> int:
    parser = argparse.ArgumentParser(description="Consolidated budget for the open fab and what the support buys.")
    parser.add_argument("--assumptions", type=Path, default=DEFAULT_PATH)
    parser.add_argument("--buy-5000", action="store_true", help="the earlier plan: buy a running 5,000-wafer fab")
    parser.add_argument("--ai", action="store_true", help="AI does most desk work and robots load the tools: 61 to 91 staff")
    parser.add_argument("--speedup", type=float, default=1, help="divide staff and build time by this instead")
    parser.add_argument("--json", action="store_true", dest="as_json")
    args = parser.parse_args()
    if args.speedup < 1 or (args.ai and args.speedup != 1) or (args.buy_5000 and (args.ai or args.speedup != 1)):
        parser.error("--speedup must be at least 1; use only one of --ai, --speedup and --buy-5000")
    cfg = base_plan(args.assumptions) if args.buy_5000 else main_plan(args.assumptions, args.speedup, ai=args.ai)
    mpw = json.loads(DEFAULT_MPW_ASSUMPTIONS_PATH.read_text(encoding="utf-8"))
    if args.as_json:
        rows = [support(cfg, mpw, r, d, e) for r in regions(cfg) for d in DEMAND for e in ENDS]
        print(json.dumps([{**asdict(s), "total_usd": s.total_usd} for s in rows], indent=2))
        return 0
    print_report(cfg, mpw)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

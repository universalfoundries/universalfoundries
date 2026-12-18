#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
"""Parameterized operating and business models for an agent-native open foundry.

Compares three capacity archetypes grounded in public 200 mm foundry filings
(SkyWater, X-FAB, Tower, VIS, Hua Hong, Polar):
1. Hosted / partner-lab shared process-variation runs
2. US / Western acquired 200 mm mature-node fab (20k WSPM, warm carve-out + ATS/NRE)
3. Overseas / sovereign government-backed public R&D 200 mm fab (30k WSPM)

Includes an optional AI instrumentation & control-plane impact model reflecting
documented Phase 1 utility/PdM savings and Phase 2 yield/throughput uplift.
"""

from __future__ import annotations

import argparse
import json
from dataclasses import asdict, dataclass
from pathlib import Path
from typing import Any

DEFAULT_ASSUMPTIONS_PATH = Path(__file__).with_name("assumptions.json")


@dataclass(frozen=True)
class ArchetypeSummary:
    key: str
    label: str
    short_label: str
    total_upfront_capital_usd: float
    non_public_upfront_capital_usd: float
    annual_fixed_opex_usd: float
    annual_variable_opex_usd: float
    annual_sustaining_capex_usd: float
    annual_total_cost_usd: float
    annual_commercial_wafers: float
    annual_open_wafers: float
    annual_open_lots: float
    annual_commercial_revenue_usd: float
    annual_ats_nre_revenue_usd: float
    annual_open_user_revenue_usd: float
    annual_public_and_grant_funding_usd: float
    annual_net_surplus_usd: float
    cash_cogs_per_total_wafer_usd: float
    full_cost_per_open_lot_usd: float
    public_subsidy_per_open_lot_usd: float
    commercial_breakeven_utilization: float | None
    cost_recovery_ratio: float


def evaluate_hosted_shuttle(cfg: dict[str, Any], wafers_per_lot: int) -> ArchetypeSummary:
    total_upfront = float(cfg["upfront_non_fab_capex_usd"] + cfg["upfront_working_capital_usd"])
    non_public_upfront = total_upfront * (1.0 - cfg["government_capex_grant_share"])

    runs = cfg["runs_per_year"]
    wafers_per_run = cfg["wafers_per_run"]
    annual_open_wafers = float(runs * wafers_per_run)
    annual_open_lots = annual_open_wafers / wafers_per_lot if wafers_per_lot > 0 else 0.0

    direct_cost_per_run = (
        cfg["mask_set_cost_per_run_usd"]
        + wafers_per_run * cfg["wafer_processing_cost_per_wafer_usd"]
        + cfg["metrology_and_test_cost_per_run_usd"]
        + cfg["replication_grant_per_run_usd"]
    )
    annual_fixed = float(cfg["annual_org_overhead_usd"])
    annual_variable = float(runs * direct_cost_per_run)
    annual_sustaining = 0.0
    annual_total_cost = annual_fixed + annual_variable + annual_sustaining

    annual_open_user_rev = float(runs * cfg["teams_per_run"] * cfg["participant_fee_per_team_usd"])
    annual_grants = float(cfg["annual_philanthropic_or_gov_grants_usd"])
    annual_net = annual_open_user_rev + annual_grants - annual_total_cost

    cash_per_wafer = annual_total_cost / annual_open_wafers if annual_open_wafers > 0 else 0.0
    cost_per_lot = annual_total_cost / annual_open_lots if annual_open_lots > 0 else 0.0
    subsidy_needed = max(0.0, annual_total_cost - annual_open_user_rev)
    subsidy_per_lot = subsidy_needed / annual_open_lots if annual_open_lots > 0 else 0.0
    cost_recovery = annual_open_user_rev / annual_total_cost if annual_total_cost > 0 else 0.0

    return ArchetypeSummary(
        key="hosted_shuttle",
        label=cfg["label"],
        short_label=cfg.get("short_label", cfg["label"]),
        total_upfront_capital_usd=total_upfront,
        non_public_upfront_capital_usd=non_public_upfront,
        annual_fixed_opex_usd=annual_fixed,
        annual_variable_opex_usd=annual_variable,
        annual_sustaining_capex_usd=annual_sustaining,
        annual_total_cost_usd=annual_total_cost,
        annual_commercial_wafers=0.0,
        annual_open_wafers=annual_open_wafers,
        annual_open_lots=annual_open_lots,
        annual_commercial_revenue_usd=0.0,
        annual_ats_nre_revenue_usd=0.0,
        annual_open_user_revenue_usd=annual_open_user_rev,
        annual_public_and_grant_funding_usd=annual_grants,
        annual_net_surplus_usd=annual_net,
        cash_cogs_per_total_wafer_usd=cash_per_wafer,
        full_cost_per_open_lot_usd=cost_per_lot,
        public_subsidy_per_open_lot_usd=subsidy_per_lot,
        commercial_breakeven_utilization=None,
        cost_recovery_ratio=cost_recovery,
    )


def evaluate_200mm_fab(
    key: str,
    cfg: dict[str, Any],
    wafers_per_lot: int,
    apply_ai_uplift: bool = False,
) -> ArchetypeSummary:
    total_upfront = float(
        cfg["acquisition_price_usd"]
        + cfg["working_capital_usd"]
        + cfg["agent_control_and_upgrade_capex_usd"]
        + cfg["environmental_reserve_usd"]
    )
    non_public_upfront = total_upfront * (1.0 - cfg["government_capex_grant_share"])

    max_annual_wafers = float(cfg["max_wspm"] * 12)
    util = cfg["utilization_rate"]
    used_wafers = max_annual_wafers * util
    open_share = cfg["open_research_share_of_used_capacity"]
    open_wafers = used_wafers * open_share
    commercial_wafers = used_wafers - open_wafers
    open_lots = open_wafers / wafers_per_lot if wafers_per_lot > 0 else 0.0

    util_savings = cfg.get("ai_retrofit_phase1_utility_savings_pct", 0.0) if apply_ai_uplift else 0.0
    maint_savings = cfg.get("ai_retrofit_phase1_maint_savings_pct", 0.0) if apply_ai_uplift else 0.0
    yield_uplift = cfg.get("ai_retrofit_phase2_effective_yield_uplift_pct", 0.0) if apply_ai_uplift else 0.0

    annual_staff = cfg["staff_headcount"] * cfg["avg_loaded_salary_usd"]
    fixed_utilities = cfg["annual_fixed_utilities_usd"] * (1.0 - util_savings)
    fixed_maint = cfg["annual_fixed_maintenance_usd"] * (1.0 - maint_savings)
    annual_fixed = float(
        annual_staff
        + fixed_utilities
        + fixed_maint
        + cfg["annual_facilities_ehs_tax_usd"]
        + cfg["annual_debt_or_capital_service_usd"]
    )

    var_comm = cfg["variable_cost_per_wafer_usd"]
    var_open = var_comm + cfg["extra_variable_cost_per_open_wafer_usd"]
    ats_rev = float(cfg.get("annual_ats_nre_revenue_usd", 0.0))
    ats_direct_cost = ats_rev * cfg.get("ats_direct_cost_ratio", 0.55)
    annual_variable = commercial_wafers * var_comm + open_wafers * var_open + ats_direct_cost

    # Phase 2 AI yield/effective-throughput uplift expands saleable commercial wafer output without extra fixed opex
    effective_comm_asp = cfg["commercial_wafer_asp_usd"] * (1.0 + yield_uplift)
    commercial_rev = commercial_wafers * effective_comm_asp
    open_user_rev = open_wafers * cfg["open_wafer_user_fee_usd"]
    earned_rev = commercial_rev + ats_rev + open_user_rev

    sustaining_pct = cfg.get("sustaining_capex_pct_revenue", 0.07)
    annual_sustaining = earned_rev * sustaining_pct
    annual_total_cost = annual_fixed + annual_variable + annual_sustaining

    public_and_grants = float(
        cfg["annual_government_opex_subsidy_usd"] + cfg["annual_philanthropic_grants_usd"]
    )
    annual_net = earned_rev + public_and_grants - annual_total_cost

    # Cash wafer COGS (excluding ATS direct cost and sustaining capex)
    wafer_cash_cost = annual_fixed + commercial_wafers * var_comm + open_wafers * var_open
    cash_cogs_per_wafer = wafer_cash_cost / used_wafers if used_wafers > 0 else 0.0

    fixed_per_used_wafer = annual_fixed / used_wafers if used_wafers > 0 else 0.0
    full_cost_per_open_lot = (fixed_per_used_wafer + var_open) * wafers_per_lot

    operating_gap_before_grants = max(0.0, annual_total_cost - earned_rev)
    subsidy_per_open_lot = operating_gap_before_grants / open_lots if open_lots > 0 else 0.0

    # Breakeven utilization solving earned_rev*(1 - sustaining_pct) + grants - annual_fixed - var(util) - ats_cost = 0
    comm_net_margin = effective_comm_asp * (1.0 - sustaining_pct) - var_comm
    open_net_margin = cfg["open_wafer_user_fee_usd"] * (1.0 - sustaining_pct) - var_open
    blended_margin_per_wafer = (1.0 - open_share) * comm_net_margin + open_share * open_net_margin
    ats_net_contrib = ats_rev * (1.0 - sustaining_pct) - ats_direct_cost
    net_fixed_to_cover = max(0.0, annual_fixed - public_and_grants - ats_net_contrib)
    if blended_margin_per_wafer > 0 and max_annual_wafers > 0:
        breakeven_util: float | None = net_fixed_to_cover / (blended_margin_per_wafer * max_annual_wafers)
    else:
        breakeven_util = None

    cost_recovery = earned_rev / annual_total_cost if annual_total_cost > 0 else 0.0

    return ArchetypeSummary(
        key=key,
        label=cfg["label"],
        short_label=cfg.get("short_label", cfg["label"]),
        total_upfront_capital_usd=total_upfront,
        non_public_upfront_capital_usd=non_public_upfront,
        annual_fixed_opex_usd=annual_fixed,
        annual_variable_opex_usd=annual_variable,
        annual_sustaining_capex_usd=annual_sustaining,
        annual_total_cost_usd=annual_total_cost,
        annual_commercial_wafers=commercial_wafers,
        annual_open_wafers=open_wafers,
        annual_open_lots=open_lots,
        annual_commercial_revenue_usd=commercial_rev,
        annual_ats_nre_revenue_usd=ats_rev,
        annual_open_user_revenue_usd=open_user_rev,
        annual_public_and_grant_funding_usd=public_and_grants,
        annual_net_surplus_usd=annual_net,
        cash_cogs_per_total_wafer_usd=cash_cogs_per_wafer,
        full_cost_per_open_lot_usd=full_cost_per_open_lot,
        public_subsidy_per_open_lot_usd=subsidy_per_open_lot,
        commercial_breakeven_utilization=breakeven_util,
        cost_recovery_ratio=cost_recovery,
    )


def evaluate_all(data: dict[str, Any], apply_ai_uplift: bool = False) -> list[ArchetypeSummary]:
    wafers_per_lot = int(data["_meta"]["wafers_per_experiment_lot"])
    return [
        evaluate_hosted_shuttle(data["hosted_shuttle"], wafers_per_lot),
        evaluate_200mm_fab("acquired_200mm_fab", data["acquired_200mm_fab"], wafers_per_lot, apply_ai_uplift),
        evaluate_200mm_fab("sovereign_public_fab", data["sovereign_public_fab"], wafers_per_lot, apply_ai_uplift),
    ]


def fmt_usd(amount: float) -> str:
    sign = "-" if amount < 0 else ""
    val = abs(amount)
    if val >= 1_000_000:
        return f"{sign}${val / 1_000_000:,.2f}M"
    if val >= 1_000:
        return f"{sign}${val:,.0f}"
    return f"{sign}${val:,.2f}"


def fmt_pct(ratio: float | None) -> str:
    if ratio is None:
        return "n/a"
    return f"{ratio * 100:.1f}%"


def print_comparison(summaries: list[ArchetypeSummary], wafers_per_lot: int, ai_enabled: bool) -> None:
    mode = "WITH Phase 1-2 AI Retrofit Uplift" if ai_enabled else "Baseline (Pre-AI Retrofit)"
    print(f"Universal Foundries — Operating Model Comparison ({mode})")
    print(f"Standard experiment lot size: {wafers_per_lot} wafers\n")

    col_w = 22
    label_w = 34
    headers = [s.short_label for s in summaries]
    print(f"{'Metric':<{label_w}}" + "".join(f"{h:>{col_w}}" for h in headers))
    print("-" * (label_w + col_w * len(summaries)))

    rows: list[tuple[str, list[str]]] = [
        ("Total upfront capital", [fmt_usd(s.total_upfront_capital_usd) for s in summaries]),
        ("Private/non-gov upfront capital", [fmt_usd(s.non_public_upfront_capital_usd) for s in summaries]),
        ("Annual fixed opex", [fmt_usd(s.annual_fixed_opex_usd) for s in summaries]),
        ("Annual variable opex (+ATS)", [fmt_usd(s.annual_variable_opex_usd) for s in summaries]),
        ("Annual sustaining CapEx", [fmt_usd(s.annual_sustaining_capex_usd) for s in summaries]),
        ("Annual total cost", [fmt_usd(s.annual_total_cost_usd) for s in summaries]),
        ("Commercial wafers / yr", [f"{s.annual_commercial_wafers:,.0f}" for s in summaries]),
        ("Open-research wafers / yr", [f"{s.annual_open_wafers:,.0f}" for s in summaries]),
        (f"Open-research lots / yr ({wafers_per_lot}w)", [f"{s.annual_open_lots:,.1f}" for s in summaries]),
        ("Commercial wafer revenue / yr", [fmt_usd(s.annual_commercial_revenue_usd) for s in summaries]),
        ("ATS / NRE revenue / yr", [fmt_usd(s.annual_ats_nre_revenue_usd) for s in summaries]),
        ("Open-track user fees / yr", [fmt_usd(s.annual_open_user_revenue_usd) for s in summaries]),
        ("Gov subsidies + grants / yr", [fmt_usd(s.annual_public_and_grant_funding_usd) for s in summaries]),
        ("Net annual surplus / (deficit)", [fmt_usd(s.annual_net_surplus_usd) for s in summaries]),
        ("Cash fab COGS / wafer", [fmt_usd(s.cash_cogs_per_total_wafer_usd) for s in summaries]),
        ("Earned cost-recovery ratio", [fmt_pct(s.cost_recovery_ratio) for s in summaries]),
        ("Allocated full cost / open lot", [fmt_usd(s.full_cost_per_open_lot_usd) for s in summaries]),
        ("Implied subsidy / open lot", [fmt_usd(s.public_subsidy_per_open_lot_usd) for s in summaries]),
        ("Breakeven utilization", [fmt_pct(s.commercial_breakeven_utilization) for s in summaries]),
    ]

    for metric, vals in rows:
        print(f"{metric:<{label_w}}" + "".join(f"{v:>{col_w}}" for v in vals))


def print_sensitivity(data: dict[str, Any]) -> None:
    wafers_per_lot = int(data["_meta"]["wafers_per_experiment_lot"])

    print("\n--- Sensitivity 1: US Acquired 200 mm (20k WSPM) — Net Annual Surplus ($M) ---")
    print("Rows = total utilization | Columns = commercial wafer ASP ($/wafer)")
    asps = [850, 950, 1050, 1250, 1450]
    utils = [0.45, 0.55, 0.65, 0.75, 0.85]
    print(f"{'Util':>8s}" + "".join(f"{f'${a}/w':>12s}" for a in asps))
    for u in utils:
        cells = []
        for asp in asps:
            cfg = dict(data["acquired_200mm_fab"], utilization_rate=u, commercial_wafer_asp_usd=asp)
            res = evaluate_200mm_fab("acquired_200mm_fab", cfg, wafers_per_lot)
            cells.append(f"{res.annual_net_surplus_usd / 1_000_000:>+11.1f}M")
        print(f"{u * 100:>7.0f}%" + "".join(cells))

    print("\n--- Sensitivity 2: Sovereign Public Fab (30k WSPM) — Regional Labor vs. Gov OpEx Subsidy ($M) ---")
    print("Rows = region (loaded $/FTE) | Columns = annual gov opex subsidy ($M)")
    subs = [0, 10, 18, 25, 35]
    regions = [
        ("SE Asia ($40k)", 40_000),
        ("Taiwan ($68k)", 68_000),
        ("Japan ($85k)", 85_000),
        ("W. EU ($120k)", 120_000),
    ]
    print(f"{'Region':>16s}" + "".join(f"{f'${s}M':>12s}" for s in subs))
    for label, salary in regions:
        cells = []
        for s_m in subs:
            cfg = dict(
                data["sovereign_public_fab"],
                avg_loaded_salary_usd=salary,
                annual_government_opex_subsidy_usd=s_m * 1_000_000,
            )
            res = evaluate_200mm_fab("sovereign_public_fab", cfg, wafers_per_lot)
            cells.append(f"{res.annual_net_surplus_usd / 1_000_000:>+11.1f}M")
        print(f"{label:>16s}" + "".join(cells))

    print("\n--- Sensitivity 3: AI Instrumentation & Control-Plane Impact (Phase 1-2 Retrofit) ---")
    print(f"{'Archetype':<24s}{'Baseline Net':>16s}{'With AI Net':>16s}{'Annual Uplift':>16s}{'BE Util Shift':>16s}")
    for key in ("acquired_200mm_fab", "sovereign_public_fab"):
        base = evaluate_200mm_fab(key, data[key], wafers_per_lot, apply_ai_uplift=False)
        ai = evaluate_200mm_fab(key, data[key], wafers_per_lot, apply_ai_uplift=True)
        delta = ai.annual_net_surplus_usd - base.annual_net_surplus_usd
        be_shift = (
            f"{(ai.commercial_breakeven_utilization - base.commercial_breakeven_utilization) * 100:+.1f} pp"
            if base.commercial_breakeven_utilization is not None and ai.commercial_breakeven_utilization is not None
            else "n/a"
        )
        print(
            f"{base.short_label:<24s}"
            f"{fmt_usd(base.annual_net_surplus_usd):>16s}"
            f"{fmt_usd(ai.annual_net_surplus_usd):>16s}"
            f"{'+' + fmt_usd(delta):>16s}"
            f"{be_shift:>16s}"
        )

    print("\n--- Sensitivity 4: Hosted Shuttle — Direct & Full Cost per Team ---")
    cfg_h = data["hosted_shuttle"]
    direct_per_run = (
        cfg_h["mask_set_cost_per_run_usd"]
        + cfg_h["wafers_per_run"] * cfg_h["wafer_processing_cost_per_wafer_usd"]
        + cfg_h["metrology_and_test_cost_per_run_usd"]
        + cfg_h["replication_grant_per_run_usd"]
    )
    overhead_per_run = cfg_h["annual_org_overhead_usd"] / cfg_h["runs_per_year"]
    print(f"{'Teams/run':>10s}{'Direct/team':>16s}{'Full/team':>16s}")
    for teams in [4, 6, 8, 10, 15, 20]:
        print(
            f"{teams:>10d}"
            f"{fmt_usd(direct_per_run / teams):>16s}"
            f"{fmt_usd((direct_per_run + overhead_per_run) / teams):>16s}"
        )


def main() -> int:
    parser = argparse.ArgumentParser(description="Universal Foundries operating model comparison.")
    parser.add_argument(
        "--assumptions",
        type=Path,
        default=DEFAULT_ASSUMPTIONS_PATH,
        help="Path to JSON assumptions file (default: models/assumptions.json)",
    )
    parser.add_argument(
        "--ai-uplift",
        action="store_true",
        help="Apply Phase 1-2 AI instrumentation savings (utility/PdM) and yield uplift",
    )
    parser.add_argument(
        "--sensitivity",
        action="store_true",
        help="Print sensitivity tables for utilization, ASP, regional labor, AI impact, and shuttle pooling",
    )
    parser.add_argument(
        "--json",
        action="store_true",
        dest="as_json",
        help="Output machine-readable JSON instead of formatted tables",
    )
    args = parser.parse_args()

    data = json.loads(args.assumptions.read_text(encoding="utf-8"))
    summaries = evaluate_all(data, apply_ai_uplift=args.ai_uplift)

    if args.as_json:
        payload = {
            "meta": data["_meta"],
            "ai_uplift_applied": args.ai_uplift,
            "archetypes": [asdict(s) for s in summaries],
        }
        print(json.dumps(payload, indent=2))
        return 0

    print_comparison(summaries, int(data["_meta"]["wafers_per_experiment_lot"]), args.ai_uplift)
    if args.sensitivity:
        print_sensitivity(data)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
"""Early-loading model: how big is the cash gap while the long tail ramps, and
what minimum-purchase commitments would cover it?

Unsold reticle slots filled with foundry experiments keep the *shuttle* busy,
but they earn no cash. This model separates the two questions:

1. Ramp gap — year by year, MPW + graduation contribution (from mpw_model.py)
   against three fab fixed-cost floors. The shortfall is cash that has to come
   from somewhere: grants, an anchor wafer supply agreement, or members.
2. Member commitments — if founding members pre-commit to minimum annual wafer
   purchases (the "Kodak film" structure), how large must the commitments be,
   how do they split across 5/10/20 members, and how much of the fab do they
   occupy?

Every ramp and commitment input lives in mpw_assumptions.json["early_loading"]
and is an illustrative assumption, not a forecast.
"""

from __future__ import annotations

import argparse
import json
from dataclasses import asdict, dataclass
from pathlib import Path
from typing import Any

from mpw_model import DEFAULT_MPW_ASSUMPTIONS_PATH, evaluate_scale, fmt_usd

FLOOR_LABELS = {
    "overseas_dedicated_mpw_fab_5k_wspm_annual_fixed_usd": "Overseas 5k WSPM",
    "us_dedicated_mpw_fab_5k_wspm_annual_fixed_usd": "US 5k WSPM",
    "us_hybrid_anchor_fab_20k_wspm_wsa_gap_target_usd": "US hybrid 20k (WSA gap)",
}


@dataclass(frozen=True)
class RampYear:
    year: int
    shuttles_per_year: int
    organic_paid_fill_rate: float
    paid_tapeouts: int
    experiment_tiles: int
    revenue_usd: float
    contribution_usd: float
    contribution_at_full_fill_usd: float
    gap_by_floor_usd: dict[str, float]


@dataclass(frozen=True)
class CommitmentPlan:
    floor_key: str
    floor_label: str
    annual_fixed_usd: float
    cumulative_gap_usd: float
    peak_gap_usd: float
    breakeven_year: int | None
    commitment_by_year_usd: list[float]
    committed_wafers_by_year: list[float]
    peak_capacity_share: float
    per_member_peak_usd: dict[str, float]


def member_contribution_ratio(cfg: dict[str, Any]) -> float:
    """Share of each committed dollar left after the marginal cost of the wafers it buys."""
    asp = float(cfg["member_wafer_asp_usd"])
    marginal = float(cfg["member_marginal_wafer_cost_usd"]) + float(cfg["member_backend_and_test_per_wafer_usd"])
    return (asp - marginal) / asp


def evaluate_ramp(data: dict[str, Any]) -> list[RampYear]:
    cfg = data["early_loading"]
    floors = data["fab_fixed_cost_benchmarks"]
    years: list[RampYear] = []
    for i, (shuttles, fill) in enumerate(
        zip(cfg["ramp_shuttles_per_year"], cfg["ramp_organic_paid_fill_rate"], strict=True), start=1
    ):
        sc = evaluate_scale(data, int(shuttles), paid_fill_rate_override=float(fill))
        full = evaluate_scale(data, int(shuttles), paid_fill_rate_override=1.0)
        contrib = sc.total_contribution_before_fab_fixed_usd
        years.append(
            RampYear(
                year=i,
                shuttles_per_year=int(shuttles),
                organic_paid_fill_rate=float(fill),
                paid_tapeouts=sc.paid_tapeouts_per_year,
                experiment_tiles=sc.experiment_tiles_per_year,
                revenue_usd=sc.total_revenue_usd,
                contribution_usd=contrib,
                contribution_at_full_fill_usd=full.total_contribution_before_fab_fixed_usd,
                gap_by_floor_usd={k: max(0.0, float(floors[k]) - contrib) for k in FLOOR_LABELS},
            )
        )
    return years


def evaluate_commitments(data: dict[str, Any], ramp: list[RampYear] | None = None) -> list[CommitmentPlan]:
    cfg = data["early_loading"]
    floors = data["fab_fixed_cost_benchmarks"]
    ramp = ramp if ramp is not None else evaluate_ramp(data)
    ratio = member_contribution_ratio(cfg)
    asp = float(cfg["member_wafer_asp_usd"])
    plans: list[CommitmentPlan] = []
    for key, label in FLOOR_LABELS.items():
        gaps = [y.gap_by_floor_usd[key] for y in ramp]
        # Commitments are gross purchases: each dollar must also pay for the wafers it buys.
        commitments = [g / ratio for g in gaps]
        wafers = [c / asp for c in commitments]
        capacity_wafers = float(cfg["fab_capacity_wspm"][key]) * 12.0
        peak = max(commitments)
        breakeven = next((y.year for y, g in zip(ramp, gaps) if g == 0.0), None)
        plans.append(
            CommitmentPlan(
                floor_key=key,
                floor_label=label,
                annual_fixed_usd=float(floors[key]),
                cumulative_gap_usd=sum(gaps),
                peak_gap_usd=max(gaps),
                breakeven_year=breakeven,
                commitment_by_year_usd=commitments,
                committed_wafers_by_year=wafers,
                peak_capacity_share=max(wafers) / capacity_wafers,
                per_member_peak_usd={str(n): peak / n for n in cfg["member_counts"]},
            )
        )
    return plans


def print_report(data: dict[str, Any]) -> None:
    cfg = data["early_loading"]
    ramp = evaluate_ramp(data)
    plans = evaluate_commitments(data, ramp)

    print("Universal Foundries — Early-Loading Gap & Member Minimum-Purchase Commitments")
    print("Illustrative 5-year ramp (assumptions in mpw_assumptions.json → early_loading)\n")

    print("--- 1. Ramp: MPW + graduation contribution vs. fab fixed-cost floors ---")
    hdr = (
        f"{'Year':>4s}{'Shuttles':>9s}{'Fill':>6s}{'Tapeouts':>9s}{'ExpTiles':>9s}"
        f"{'Revenue':>11s}{'Contrib':>11s}{'@100% fill':>12s}"
        f"{'Gap OS 5k':>11s}{'Gap US 5k':>11s}{'Gap Hybrid':>11s}"
    )
    print(hdr)
    print("-" * len(hdr))
    keys = list(FLOOR_LABELS)
    for y in ramp:
        print(
            f"{y.year:>4d}{y.shuttles_per_year:>9d}{y.organic_paid_fill_rate:>6.0%}"
            f"{y.paid_tapeouts:>9,d}{y.experiment_tiles:>9,d}"
            f"{fmt_usd(y.revenue_usd):>11s}{fmt_usd(y.contribution_usd):>11s}"
            f"{fmt_usd(y.contribution_at_full_fill_usd):>12s}"
            + "".join(f"{fmt_usd(y.gap_by_floor_usd[k]):>11s}" for k in keys)
        )
    print(
        "\n'@100% fill' is the contribution if every customer slot sold. Where it is still below the\n"
        "floor, no tile-level purchase commitment can close the gap: the shortfall is fab fixed cost,\n"
        "not empty slots."
    )

    ratio = member_contribution_ratio(cfg)
    print("\n--- 2. Member minimum-purchase commitments that cover the gap ---")
    print(
        f"Members pre-commit to production wafers at ${cfg['member_wafer_asp_usd']:,}/wafer; "
        f"{ratio:.0%} of each committed dollar is left after marginal wafer + back-end cost.\n"
    )
    hdr = f"{'Floor':<26s}{'Fixed/yr':>10s}{'5-yr gap':>11s}{'Breakeven':>10s}" + "".join(
        f"{'Y' + str(y.year) + ' commit':>12s}" for y in ramp
    )
    print(hdr)
    print("-" * len(hdr))
    for p in plans:
        be = f"Year {p.breakeven_year}" if p.breakeven_year else ">Year 5"
        print(
            f"{p.floor_label:<26s}{fmt_usd(p.annual_fixed_usd):>10s}{fmt_usd(p.cumulative_gap_usd):>11s}{be:>10s}"
            + "".join(f"{fmt_usd(c):>12s}" for c in p.commitment_by_year_usd)
        )

    print("\n--- 3. Peak-year commitment per member, and the fab capacity it occupies ---")
    counts = [str(n) for n in cfg["member_counts"]]
    hdr = f"{'Floor':<26s}{'Peak commit':>12s}{'Wafers/yr':>11s}{'% of fab':>10s}" + "".join(
        f"{n + ' members':>13s}" for n in counts
    )
    print(hdr)
    print("-" * len(hdr))
    for p in plans:
        print(
            f"{p.floor_label:<26s}{fmt_usd(max(p.commitment_by_year_usd)):>12s}"
            f"{max(p.committed_wafers_by_year):>11,.0f}{p.peak_capacity_share:>10.0%}"
            + "".join(f"{fmt_usd(p.per_member_peak_usd[n]):>13s}" for n in counts)
        )


def main() -> int:
    parser = argparse.ArgumentParser(description="Early-loading gap & member minimum-purchase commitment model.")
    parser.add_argument("--assumptions", type=Path, default=DEFAULT_MPW_ASSUMPTIONS_PATH)
    parser.add_argument("--json", action="store_true", dest="as_json", help="Output machine-readable JSON")
    args = parser.parse_args()

    data = json.loads(args.assumptions.read_text(encoding="utf-8"))
    if args.as_json:
        ramp = evaluate_ramp(data)
        print(
            json.dumps(
                {
                    "member_contribution_ratio": member_contribution_ratio(data["early_loading"]),
                    "ramp": [asdict(y) for y in ramp],
                    "commitment_plans": [asdict(p) for p in evaluate_commitments(data, ramp)],
                },
                indent=2,
            )
        )
        return 0
    print_report(data)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

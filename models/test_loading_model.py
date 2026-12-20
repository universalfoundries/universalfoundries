# SPDX-License-Identifier: Apache-2.0
"""Unit tests for the early-loading gap & member-commitment model."""

from __future__ import annotations

import json
import subprocess
import sys
import unittest
from pathlib import Path

from loading_model import evaluate_commitments, evaluate_ramp, member_contribution_ratio
from mpw_model import DEFAULT_MPW_ASSUMPTIONS_PATH

OS = "overseas_dedicated_mpw_fab_5k_wspm_annual_fixed_usd"
US = "us_dedicated_mpw_fab_5k_wspm_annual_fixed_usd"


class LoadingModelTests(unittest.TestCase):
    def setUp(self) -> None:
        self.data = json.loads(DEFAULT_MPW_ASSUMPTIONS_PATH.read_text(encoding="utf-8"))

    def test_gap_shrinks_as_the_long_tail_ramps(self) -> None:
        ramp = evaluate_ramp(self.data)
        self.assertEqual(len(ramp), 5)
        gaps = [y.gap_by_floor_usd[OS] for y in ramp]
        self.assertEqual(gaps, sorted(gaps, reverse=True))
        self.assertGreater(gaps[0], 20_000_000)

    def test_full_fill_alone_cannot_cover_the_floor_early(self) -> None:
        floor = self.data["fab_fixed_cost_benchmarks"][OS]
        for y in evaluate_ramp(self.data)[:2]:
            self.assertGreaterEqual(y.contribution_at_full_fill_usd, y.contribution_usd)
            self.assertLess(y.contribution_at_full_fill_usd, floor)

    def test_commitments_cover_the_gap_net_of_marginal_cost(self) -> None:
        ratio = member_contribution_ratio(self.data["early_loading"])
        self.assertTrue(0.5 < ratio < 0.8)
        ramp = evaluate_ramp(self.data)
        for plan in evaluate_commitments(self.data, ramp):
            for year, commit in zip(ramp, plan.commitment_by_year_usd):
                self.assertAlmostEqual(commit * ratio, year.gap_by_floor_usd[plan.floor_key], places=2)

    def test_overseas_fab_breaks_even_a_year_before_the_us_fab(self) -> None:
        plans = {p.floor_key: p for p in evaluate_commitments(self.data)}
        self.assertEqual(plans[OS].breakeven_year, 4)
        self.assertEqual(plans[US].breakeven_year, 5)
        self.assertLess(plans[OS].peak_capacity_share, 1.0)
        self.assertAlmostEqual(
            plans[OS].per_member_peak_usd["10"] * 10, max(plans[OS].commitment_by_year_usd), places=2
        )

    def test_cli_runs_cleanly(self) -> None:
        script = Path(__file__).with_name("loading_model.py")
        for extra in ([], ["--json"]):
            proc = subprocess.run([sys.executable, str(script), *extra], capture_output=True, text=True, check=True)
            if extra:
                self.assertEqual(len(json.loads(proc.stdout)["commitment_plans"]), 3)


if __name__ == "__main__":
    unittest.main()

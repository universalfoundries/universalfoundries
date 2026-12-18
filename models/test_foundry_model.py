# SPDX-License-Identifier: Apache-2.0
"""Unit tests for Universal Foundries operating models."""

from __future__ import annotations

import json
import subprocess
import sys
import unittest
from pathlib import Path

from foundry_model import (
    DEFAULT_ASSUMPTIONS_PATH,
    evaluate_200mm_fab,
    evaluate_all,
    evaluate_hosted_shuttle,
)


class FoundryModelTests(unittest.TestCase):
    def setUp(self) -> None:
        self.data = json.loads(DEFAULT_ASSUMPTIONS_PATH.read_text(encoding="utf-8"))
        self.wafers_per_lot = int(self.data["_meta"]["wafers_per_experiment_lot"])

    def test_evaluate_all_returns_three_archetypes(self) -> None:
        summaries = evaluate_all(self.data)
        self.assertEqual([s.key for s in summaries], [
            "hosted_shuttle",
            "acquired_200mm_fab",
            "sovereign_public_fab",
        ])
        for s in summaries:
            self.assertGreater(s.annual_total_cost_usd, 0)
            self.assertGreater(s.annual_open_wafers, 0)
            self.assertGreater(s.annual_open_lots, 0)

    def test_cashflow_identity(self) -> None:
        for ai_flag in (False, True):
            for s in evaluate_all(self.data, apply_ai_uplift=ai_flag):
                expected_net = (
                    s.annual_commercial_revenue_usd
                    + s.annual_ats_nre_revenue_usd
                    + s.annual_open_user_revenue_usd
                    + s.annual_public_and_grant_funding_usd
                    - s.annual_total_cost_usd
                )
                self.assertAlmostEqual(s.annual_net_surplus_usd, expected_net, places=6)

    def test_higher_utilization_improves_200mm_economics(self) -> None:
        low_cfg = dict(self.data["acquired_200mm_fab"], utilization_rate=0.45)
        high_cfg = dict(self.data["acquired_200mm_fab"], utilization_rate=0.80)
        low = evaluate_200mm_fab("acquired_200mm_fab", low_cfg, self.wafers_per_lot)
        high = evaluate_200mm_fab("acquired_200mm_fab", high_cfg, self.wafers_per_lot)

        self.assertGreater(high.annual_net_surplus_usd, low.annual_net_surplus_usd)
        self.assertLess(high.cash_cogs_per_total_wafer_usd, low.cash_cogs_per_total_wafer_usd)

    def test_breakeven_utilization_yields_zero_surplus(self) -> None:
        for key in ("acquired_200mm_fab", "sovereign_public_fab"):
            cfg = dict(self.data[key])
            baseline = evaluate_200mm_fab(key, cfg, self.wafers_per_lot)
            self.assertIsNotNone(baseline.commercial_breakeven_utilization)
            assert baseline.commercial_breakeven_utilization is not None

            at_be = evaluate_200mm_fab(
                key,
                dict(cfg, utilization_rate=baseline.commercial_breakeven_utilization),
                self.wafers_per_lot,
            )
            self.assertAlmostEqual(at_be.annual_net_surplus_usd, 0.0, places=2)

    def test_ai_uplift_improves_net_and_lowers_breakeven(self) -> None:
        for key in ("acquired_200mm_fab", "sovereign_public_fab"):
            base = evaluate_200mm_fab(key, self.data[key], self.wafers_per_lot, apply_ai_uplift=False)
            ai = evaluate_200mm_fab(key, self.data[key], self.wafers_per_lot, apply_ai_uplift=True)
            self.assertGreater(ai.annual_net_surplus_usd, base.annual_net_surplus_usd)
            self.assertLess(ai.annual_fixed_opex_usd, base.annual_fixed_opex_usd)
            assert base.commercial_breakeven_utilization is not None
            assert ai.commercial_breakeven_utilization is not None
            self.assertLess(ai.commercial_breakeven_utilization, base.commercial_breakeven_utilization)

    def test_sovereign_capex_grant_reduces_non_public_capital(self) -> None:
        sov = evaluate_200mm_fab("sovereign_public_fab", self.data["sovereign_public_fab"], self.wafers_per_lot)
        self.assertLess(sov.non_public_upfront_capital_usd, sov.total_upfront_capital_usd)
        self.assertAlmostEqual(
            sov.non_public_upfront_capital_usd,
            sov.total_upfront_capital_usd * (1.0 - self.data["sovereign_public_fab"]["government_capex_grant_share"]),
            places=6,
        )

    def test_hosted_shuttle_scales_with_runs(self) -> None:
        cfg_4 = dict(self.data["hosted_shuttle"], runs_per_year=4)
        cfg_8 = dict(self.data["hosted_shuttle"], runs_per_year=8)
        r4 = evaluate_hosted_shuttle(cfg_4, self.wafers_per_lot)
        r8 = evaluate_hosted_shuttle(cfg_8, self.wafers_per_lot)
        self.assertEqual(r8.annual_open_wafers, 2 * r4.annual_open_wafers)
        self.assertLess(r8.full_cost_per_open_lot_usd, r4.full_cost_per_open_lot_usd)

    def test_cli_runs_cleanly(self) -> None:
        script = Path(__file__).with_name("foundry_model.py")
        for extra in ([], ["--ai-uplift"], ["--sensitivity"], ["--json"]):
            proc = subprocess.run(
                [sys.executable, str(script), *extra],
                capture_output=True,
                text=True,
                check=True,
            )
            if extra == ["--json"]:
                parsed = json.loads(proc.stdout)
                self.assertEqual(len(parsed["archetypes"]), 3)


if __name__ == "__main__":
    unittest.main()

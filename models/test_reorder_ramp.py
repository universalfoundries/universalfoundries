# SPDX-License-Identifier: Apache-2.0
"""Unit tests for the multi-year reorder ramp."""

from __future__ import annotations

import json
import unittest
from dataclasses import replace

from loading_model import evaluate_ramp
from mpw_model import DEFAULT_MPW_ASSUMPTIONS_PATH
from reorder_ramp import CAPACITY_WAFERS, FLOORS, SCENARIOS, run


class ReorderRampTests(unittest.TestCase):
    def setUp(self) -> None:
        self.data = json.loads(DEFAULT_MPW_ASSUMPTIONS_PATH.read_text(encoding="utf-8"))

    def test_v1_scenario_reproduces_loading_model(self) -> None:
        for ours, base in zip(run(self.data, SCENARIOS[0]), evaluate_ramp(self.data), strict=True):
            self.assertEqual(ours.tapeouts, base.paid_tapeouts)
            self.assertAlmostEqual(ours.contribution_usd, base.contribution_usd, places=2)
            for k in FLOORS:
                self.assertAlmostEqual(ours.gap_by_floor_usd[k], base.gap_by_floor_usd[k], places=2)

    def test_cohorts_accumulate(self) -> None:
        s = replace(SCENARIOS[2], conversion=0.1, retention=0.5, lag_years=1)
        ys = run(self.data, s)
        t = [y.tapeouts for y in ys]
        self.assertEqual(ys[0].products_ordering, 0)
        self.assertAlmostEqual(ys[1].products_ordering, 0.1 * t[0])
        self.assertAlmostEqual(ys[2].products_ordering, 0.1 * (t[1] + 0.5 * t[0]))
        self.assertAlmostEqual(ys[3].products_ordering, 0.1 * (t[2] + 0.5 * t[1] + 0.25 * t[0]))

    def test_production_never_exceeds_capacity(self) -> None:
        ys = run(self.data, replace(SCENARIOS[4], wafers_per_year=1000))
        self.assertTrue(ys[-1].capped)
        self.assertLess(ys[-1].production_wafers, CAPACITY_WAFERS)


if __name__ == "__main__":
    unittest.main()

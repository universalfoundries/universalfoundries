# SPDX-License-Identifier: Apache-2.0
"""Unit tests for the customer-mix break-even model."""

from __future__ import annotations

import copy
import json
import unittest

from customer_mix_model import (
    DEFAULT_ASSUMPTIONS, FLOORS, STRATEGY, breakeven_slot_price, customer_contribution, net_wafer_price,
)
from mpw_model import evaluate_scale


class CustomerMixTests(unittest.TestCase):
    def setUp(self) -> None:
        self.data = json.loads(DEFAULT_ASSUMPTIONS.read_text(encoding="utf-8"))

    def test_price_line_hits_both_ends_and_falls(self) -> None:
        for case, volume in self.data["customer_mix"]["volume_wafer_price_usd"].items():
            self.assertAlmostEqual(net_wafer_price(self.data, 15, case), 2050)
            self.assertAlmostEqual(net_wafer_price(self.data, 1000, case), volume)
            prices = [net_wafer_price(self.data, w, case) for w in (15, 50, 100, 300, 1000)]
            self.assertEqual(prices, sorted(prices, reverse=True))

    def test_breakeven_price_closes_the_gap_in_mpw_model(self) -> None:
        # Feed the solved price back through mpw_model: contribution must equal the floor.
        for key in FLOORS:
            b = breakeven_slot_price(self.data, 250, key, 10, 1000, "Western")
            data = copy.deepcopy(self.data)
            data["shuttle_economics"]["tile_price_usd"] = b.slot_price_usd
            total = evaluate_scale(data, 250, STRATEGY).total_contribution_before_fab_fixed_usd
            total += 10 * customer_contribution(data, 1000, "Western")
            self.assertAlmostEqual(total, data["fab_fixed_cost_benchmarks"][key], places=2)

    def test_capacity_flag(self) -> None:
        key = "overseas_dedicated_mpw_fab_5k_wspm_annual_fixed_usd"
        self.assertTrue(breakeven_slot_price(self.data, 52, key, 10, 1000, "Western").fits)
        self.assertFalse(breakeven_slot_price(self.data, 52, key, 60, 1000, "Western").fits)


if __name__ == "__main__":
    unittest.main()

# SPDX-License-Identifier: Apache-2.0
"""Unit tests for the merchant-foundry demand test model."""

from __future__ import annotations

import json
import unittest

import demand_test as dt
from mpw_model import DEFAULT_MPW_ASSUMPTIONS_PATH

OS = next(iter(dt.FLOORS))


class DemandTestTests(unittest.TestCase):
    def setUp(self) -> None:
        self.data = json.loads(DEFAULT_MPW_ASSUMPTIONS_PATH.read_text(encoding="utf-8"))

    def test_run_cost_adds_up(self) -> None:
        self.assertAlmostEqual(dt.run_cost(self.data, 30, "external_full_std", 1500), 40000 + 37500 + 1500 + 30 * 540)

    def test_owning_and_buying_cost_the_same_at_the_crossover(self) -> None:
        # Independent total-cost check: masks + wafers bought, against fixed + own marginal cost.
        n = dt.designs_to_own(self.data, OS, "external_full", 1500)
        shuttles, production = n / 42, n * dt.WAFERS_PER_DESIGN
        buy = shuttles * (75000 + 25 * 1500) + production * 1500
        own = 28e6 + 3.37e6 + shuttles * (9200 + 25 * 450) + production * 450
        self.assertAlmostEqual(buy, own, places=2)

    def test_no_contracted_wafers_needed_at_the_crossover(self) -> None:
        n = dt.designs_to_own(self.data, OS, "external_full_std", 1500)
        self.assertAlmostEqual(dt.contracted_wafers(self.data, OS, "external_full_std", 1500, n), 0, places=4)

    def test_binomial(self) -> None:
        self.assertAlmostEqual(dt.prob_at_least(1, 2, 0.5), 0.75)


if __name__ == "__main__":
    unittest.main()

# SPDX-License-Identifier: Apache-2.0
"""Unit tests for the own-mask-shop, rented-line model."""

from __future__ import annotations

import json
import unittest

import mask_shop_model as ms
from mpw_model import DEFAULT_MPW_ASSUMPTIONS_PATH


class MaskShopModelTests(unittest.TestCase):
    def setUp(self) -> None:
        self.data = json.loads(DEFAULT_MPW_ASSUMPTIONS_PATH.read_text(encoding="utf-8"))

    def test_break_even_by_hand(self) -> None:
        # New SLX, one shift, against $2,400 plates: 2.7M / (2400 - 510) = 1428.6
        self.assertEqual(ms.break_even_plates(self.data, "new_slx_cell", 2400), 1429)

    def test_shop_wins_at_and_above_break_even(self) -> None:
        for price in (1600, 2400, 3000):
            n = ms.break_even_plates(self.data, "new_slx_cell", price)
            for plates in (n, n + 1, 7500):
                self.assertLessEqual(ms.shop_cost(self.data, "new_slx_cell", plates), plates * price)
            self.assertGreater(ms.shop_cost(self.data, "new_slx_cell", n - 1), (n - 1) * price)

    def test_options_b_and_c_meet_where_wafer_saving_covers_the_fab(self) -> None:
        runs = 28e6 / (1500 - 450) / 25
        self.assertAlmostEqual(
            ms.yearly_cost(self.data, "B", 100, 0) + 28e6 - 100 * 25 * 1050,
            ms.yearly_cost(self.data, "C", 100, 0),
        )
        self.assertGreater(runs, 375)  # beyond one mask shop's 7,500 plates, so not on shuttles alone

    def test_capacity_limit(self) -> None:
        self.assertEqual(ms.shop_cost(self.data, "used_alta_cell", 2901), ms.inf)


if __name__ == "__main__":
    unittest.main()

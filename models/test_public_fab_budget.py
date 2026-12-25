# SPDX-License-Identifier: Apache-2.0
"""Unit tests for the consolidated open-fab budget."""

from __future__ import annotations

import json
import unittest

from chip_offers import with_offer
from mpw_model import DEFAULT_MPW_ASSUMPTIONS_PATH
from public_fab_budget import (
    DEFAULT_PATH, ENDS, EVIDENCE, US, base_fixed, capital, main_plan, regions, running_cost, support, tries_per_year, users_needed,
)
from reorder_ramp import DEMAND, run

OPENING_M, FIRST_YEAR_M = [213, 671], [29, 49]


class PublicFabBudgetTests(unittest.TestCase):
    def setUp(self) -> None:
        self.cfg = json.loads(DEFAULT_PATH.read_text(encoding="utf-8"))
        self.mpw = json.loads(DEFAULT_MPW_ASSUMPTIONS_PATH.read_text(encoding="utf-8"))

    def test_base_costs_match_existing_benchmarks(self) -> None:
        floors = self.mpw["fab_fixed_cost_benchmarks"]
        self.assertEqual(base_fixed(self.cfg, "Southeast Asia"), floors["overseas_dedicated_mpw_fab_5k_wspm_annual_fixed_usd"])
        self.assertEqual(base_fixed(self.cfg, US), floors["us_dedicated_mpw_fab_5k_wspm_annual_fixed_usd"])

    def test_capital_total(self) -> None:
        self.assertAlmostEqual(capital(self.cfg, "low"), 114e6 * 1.15)
        self.assertAlmostEqual(capital(self.cfg, "high"), 198e6 * 1.25)

    def test_every_input_is_labelled(self) -> None:
        for c in self.cfg["capital"]:
            self.assertIn(c["basis"], ("sourced", "placeholder"))
            self.assertLessEqual(c["low_usd"], c["high_usd"])

    def test_support_covers_exactly_the_shortfall(self) -> None:
        s = support(self.cfg, self.mpw, "Japan", 0.5, "low")
        for got, y in zip(s.yearly_usd, run(with_offer(self.mpw, self.cfg["offers"]), EVIDENCE, 0.5), strict=True):
            self.assertAlmostEqual(got, max(0.0, running_cost(self.cfg, "Japan", "low") - y.contribution_usd))

    def test_lower_demand_never_needs_less_support(self) -> None:
        for cfg in (self.cfg, main_plan()):
            for r in regions(cfg):
                for e in ENDS:
                    totals = [support(cfg, self.mpw, r, d, e).total_usd for d in DEMAND]
                    self.assertEqual(totals, sorted(totals))

    def test_main_plan_support_never_rises_as_demand_does(self) -> None:
        for e in ENDS:
            by_demand = [support(main_plan(), self.mpw, "Southeast Asia", d, e).yearly_usd for d in DEMAND]
            for year in zip(*by_demand, strict=True):
                self.assertEqual(list(year), sorted(year))

    def test_one_page_numbers(self) -> None:
        """The figures quoted to funders. If this fails, update the page and docs too."""
        first = [round(support(main_plan(), self.mpw, "Southeast Asia", 1.0, e).yearly_usd[0] / 1e6) for e in ENDS]
        opening = [round(support(main_plan(), self.mpw, "Southeast Asia", 1.0, e).build_usd / 1e6) for e in ENDS]
        self.assertEqual((opening, first), (OPENING_M, FIRST_YEAR_M))

    def test_open_tiles_exclude_process_monitors(self) -> None:
        s = support(self.cfg, self.mpw, "Southeast Asia", 1.0, "low")
        # Year 3: 150 runs, 60 customer slots, 42 sold.
        self.assertEqual(s.open_tiles[2], 150 * 18)

    def test_faster_turnaround_means_more_tries(self) -> None:
        self.assertGreater(tries_per_year(self.cfg, 30, 3.5), tries_per_year(self.cfg, 60, 3.5))

    def test_main_plan_never_makes_more_than_its_wafers_allow(self) -> None:
        small = support(main_plan(), self.mpw, "Southeast Asia", 1.0, "low")
        self.assertEqual(small.designs[-1], 360 * 42)  # 85-tool wafer line is sized for 360 five-wafer runs a year
        large = support(self.cfg, self.mpw, "Southeast Asia", 1.0, "low")
        self.assertEqual(large.designs[-1], 500 * 42)
        self.assertEqual(small.designs[:4], large.designs[:4])

    def test_users_needed_closes_the_gap(self) -> None:
        s = support(self.cfg, self.mpw, "Southeast Asia", 0.1, "low")
        v = self.cfg["public_value"]
        value = users_needed(self.cfg, s, "low") * v["value_per_user_usd"]["low"]
        value += v["access_value_per_design_usd"] * sum(s.designs) / 5
        self.assertAlmostEqual(value, s.operating_usd / 5)
        self.assertGreater(users_needed(self.cfg, s, "low", True), users_needed(self.cfg, s, "low"))
        self.assertEqual(users_needed(self.cfg, support(self.cfg, self.mpw, "Southeast Asia", 1.0, "low"), "low"), 0.0)


if __name__ == "__main__":
    unittest.main()

# SPDX-License-Identifier: Apache-2.0
import json
import unittest

from chip_offers import full, quarter, small
from maker_demand import DEFAULT_PATH, growth_cases, market, pool, simulate, tweak
from mpw_model import DEFAULT_MPW_ASSUMPTIONS_PATH
from public_fab_budget import main_plan, run_limit, running_cost


class MakerDemandTests(unittest.TestCase):
    def setUp(self) -> None:
        self.cfg, self.mpw = (json.loads(p.read_text(encoding="utf-8")) for p in (DEFAULT_PATH, DEFAULT_MPW_ASSUMPTIONS_PATH))
        self.budget = main_plan()

    def sim(self, growth: float, cfg=None):
        return simulate(cfg or self.cfg, self.mpw, self.budget, growth)

    def test_growth_cases_come_from_the_record(self) -> None:
        g = list(growth_cases(self.cfg).values())
        self.assertEqual(g, sorted(g))
        self.assertAlmostEqual(g[-1], 2684 / 1233)

    def test_market_starts_at_the_record_and_never_passes_its_ceiling(self) -> None:
        self.assertEqual(market(self.cfg, 2.0, 2026), 2684)
        ceiling = pool(self.cfg) * 0.01
        self.assertLess(market(self.cfg, 2.18, 2060), ceiling * 1.0001)
        self.assertGreater(market(self.cfg, 2.18, 2060), ceiling * 0.99)

    def test_fab_limit(self) -> None:
        self.assertEqual(run_limit(self.budget, self.mpw), 360)  # 85-tool wafer line: 360 runs of 10 wafers
        self.assertEqual(run_limit({**self.budget, "capacity_wspm": 500}, self.mpw), 416)  # masks: 7,500 plates at 18 a run
        for y in self.sim(2.18):
            self.assertLessEqual(y.runs_made, 360)
            self.assertAlmostEqual(y.served, min(1.0, 360 / y.runs_needed))

    def test_no_growth_needs_more_than_the_running_cost(self) -> None:
        # Weekly runs go out nearly empty, so support exceeds the fixed cost.
        self.assertGreater(self.sim(1.0)[0].support_usd, running_cost(self.budget, "Southeast Asia", "low"))

    def test_support_by_hand(self) -> None:
        # One year at the runs limit, so there are no empty runs.
        y = self.sim(2.18)[-1]
        cost = running_cost(self.budget, "Southeast Asia", "low")
        o = self.budget["offers"]
        sold = y.full * full(o).margin_usd + y.quarter * quarter(o).margin_usd + y.small * small(o, 158).margin_usd
        income = sold * y.served - 3_370_000
        self.assertAlmostEqual(y.support_usd, max(0.0, cost - income), delta=1)

    def test_faster_growth_never_needs_more_support(self) -> None:
        last = [self.sim(g)[-1].support_usd for g in growth_cases(self.cfg).values()]
        self.assertEqual(last, sorted(last, reverse=True))

    def test_tweak_does_not_change_the_original(self) -> None:
        tweak(self.cfg, ("our_share", "value"), 0.9)
        self.assertEqual(self.cfg["our_share"]["value"], 0.5)


if __name__ == "__main__":
    unittest.main()

# SPDX-License-Identifier: Apache-2.0
import unittest
from collections import Counter

from fab_line_sim import results, route, simulate
from fab_optimizer import Line, load


class FabLineSimTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        opt, cfg, flow = load()
        cls.opt, cls.line = opt, Line(opt, cfg, flow)
        cls.best = cls.line.optimize(opt["goal"]["formula_days"])

    def test_route_makes_every_visit(self) -> None:
        self.assertEqual(Counter(route(self.line)), Counter(self.line.visits))
        self.assertEqual(len(route(self.line)), 301)

    def test_with_no_queues_or_breakdowns_only_the_work_is_left(self) -> None:
        change = {"availability": 0.999999, "wspm": 15}
        quiet = Line(*load(), **change)
        work = sum(n * (quiet.lot_hours(p) + self.opt["handling_hours"]["value"]) for p, n in quiet.visits.items())
        expected = self.opt["goal"]["days_outside_line"] + work * self.opt["hold_factor"]["value"] / 24
        days = simulate({p: 4 for p in quiet.visits}, change, seed=1, years=5)
        average = sum(days) / len(days)
        self.assertGreater(average, expected)  # halves still wait for each other a little
        self.assertLess(average, expected * 1.08)

    def test_plan_keeps_its_promise(self) -> None:
        goal = self.opt["goal"]
        got = results({"best": (self.best, {})})["best"]
        self.assertGreaterEqual(got["in_60"], goal["promise_share"])
        self.assertAlmostEqual(got["mean"], 51, delta=1)


if __name__ == "__main__":
    unittest.main()

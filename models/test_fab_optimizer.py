# SPDX-License-Identifier: Apache-2.0
import unittest
from collections import Counter

from fab_optimizer import Line, by_tool, current, donations, load, opening
from process_flow import tool_visits


class FabOptimizerTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.opt, cls.cfg, cls.flow = load()
        cls.line = Line(cls.opt, cls.cfg, cls.flow)
        cls.goal = cls.opt["goal"]["days_from_run_close"]
        cls.best = cls.line.optimize(cls.goal)

    def test_pools_cover_every_visit_once(self) -> None:
        got: Counter[str] = Counter()
        for p in self.opt["pools"]:
            if "visits" not in p:
                got[p["tool"]] += self.line.visits[p["pool"]]
        want = tool_visits(self.flow)
        want["High-energy implanter"] += want.pop("High-current implanter")  # one combined type
        self.assertEqual(got, want)

    def test_best_set_meets_the_goal_and_no_tool_is_wasted(self) -> None:
        self.assertLessEqual(self.line.days(self.best), self.goal)
        for p, n in self.best.items():
            self.assertGreaterEqual(n, self.opt["fewest_per_group"]["value"])
            if n > self.line.fewest(p):
                self.assertGreater(self.line.days({**self.best, p: n - 1}), self.goal, msg=p)

    def test_more_tools_and_split_runs_are_faster(self) -> None:
        for p, n in self.best.items():
            self.assertLess(self.line.pool_days(p, n + 1), self.line.pool_days(p, n))
        whole = Line(self.opt, self.cfg, self.flow, lots_per_run=1)
        self.assertGreater(whole.days(self.best), self.line.days(self.best))

    def test_goal_below_the_floor_is_refused(self) -> None:
        with self.assertRaises(ValueError):
            self.line.optimize(30)

    def test_numbers_quoted_in_the_doc(self) -> None:
        now = current(Line(self.opt, self.cfg, self.flow, fewest_per_group=1))
        self.assertEqual((sum(by_tool(self.line, now).values()), sum(by_tool(self.line, self.best).values())), (83, 99))
        self.assertAlmostEqual(self.line.days(now), 81, delta=0.5)
        cost = opening(self.cfg, by_tool(self.line, self.best), self.line.grows)
        self.assertEqual([round(x / 1e6) for x in cost], [315, 951])
        gifts, saved = donations(self.line, by_tool(self.line, self.best), 1)
        self.assertEqual((round(gifts), round(saved[0] / 1e6), round(saved[1] / 1e6)), (28, 3, 12))


if __name__ == "__main__":
    unittest.main()

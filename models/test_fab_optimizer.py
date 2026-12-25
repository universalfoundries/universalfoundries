# SPDX-License-Identifier: Apache-2.0
import unittest
from collections import Counter

from fab_optimizer import Line, by_tool, current, donations, load, opening, two_sets
from process_flow import tool_visits


class FabOptimizerTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.opt, cls.cfg, cls.flow = load()
        cls.line = Line(cls.opt, cls.cfg, cls.flow)
        cls.goal = cls.opt["goal"]["formula_days"]
        cls.start, cls.best = two_sets(cls.opt, cls.cfg, cls.flow)

    def test_pools_cover_every_visit_once(self) -> None:
        got: Counter[str] = Counter()
        for p in self.opt["pools"]:
            if "visits" not in p:
                got[p["tool"]] += self.line.visits[p["pool"]]
        want = tool_visits(self.flow)
        self.assertEqual(got, want)

    def test_best_set_meets_the_goal_and_no_tool_is_wasted(self) -> None:
        self.assertLessEqual(self.line.days(self.best), self.goal)
        for p, n in self.best.items():
            self.assertGreaterEqual(n, self.opt["fewest_per_group"]["value"])
            if n > self.line.fewest(p):
                self.assertGreater(self.line.days({**self.best, p: n - 1}), self.goal, msg=p)

    def test_more_tools_are_faster(self) -> None:
        for p, n in self.best.items():
            self.assertLess(self.line.pool_days(p, n + 1), self.line.pool_days(p, n))

    def test_start_set_grows_into_the_full_set(self) -> None:
        for p, n in self.start.items():
            self.assertLessEqual(n, self.best[p], msg=p)

    def test_every_implant_names_its_element(self) -> None:
        for s in self.flow["steps"]:
            self.assertEqual("source" in s, any("implanter" in t for t in s["tools"]), msg=s["id"])

    def test_goal_below_the_floor_is_refused(self) -> None:
        with self.assertRaises(ValueError):
            self.line.optimize(30)

    def test_numbers_quoted_in_the_doc(self) -> None:
        now = current(Line(self.opt, self.cfg, self.flow, fewest_per_group=1))
        self.assertEqual([sum(by_tool(self.line, x).values()) for x in (now, self.start, self.best)], [84, 90, 111])
        cost = opening(self.cfg, by_tool(self.line, self.best), self.line.grows, self.opt["second_mask_writer_usd"]["value"])
        self.assertEqual([round(x / 1e6) for x in cost], [336, 1020])
        gifts, saved = donations(self.line, by_tool(self.line, self.best), 1)
        self.assertEqual((round(gifts), round(saved[0] / 1e6), round(saved[1] / 1e6)), (31, 4, 14))


if __name__ == "__main__":
    unittest.main()

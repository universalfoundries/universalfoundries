# SPDX-License-Identifier: Apache-2.0
import unittest
from collections import Counter

from fab_line_sim import results, route, simulate
from fab_optimizer import Line, load, two_sets


class FabLineSimTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        opt, cfg, flow = load()
        cls.opt, cls.line = opt, Line(opt, cfg, flow)
        cls.start, cls.best = two_sets(opt, cfg, flow)

    def test_route_makes_every_visit(self) -> None:
        self.assertEqual(Counter(p for p, *_ in route(self.line)), Counter(self.line.visits))
        self.assertEqual(len(route(self.line)), 301)

    def test_with_no_queues_or_breakdowns_only_the_work_is_left(self) -> None:
        change = {"availability": 0.999999, "wspm": 15, "changeover_hours": 0}
        quiet = Line(*load(), **change)
        work = sum(n * (quiet.lot_hours(p) + self.opt["handling_hours"]["value"]) for p, n in quiet.visits.items())
        expected = self.opt["goal"]["days_outside_line"] + work * self.opt["hold_factor"]["value"] / 24
        days = simulate({p: 4 for p in quiet.visits}, change, seed=1, years=5)
        average = sum(days) / len(days)
        self.assertGreater(average, expected)  # halves still wait for each other a little
        self.assertLess(average, expected * 1.08)

    def test_changeovers_slow_the_line(self) -> None:
        got = results({h: (self.best, {"changeover_hours": h}) for h in (0, 4)}, reps=2, years=1)
        self.assertGreater(got[4]["mean"], got[0]["mean"] + 1)

    def test_long_outages_and_weak_groups_slow_the_line(self) -> None:
        good = {k: self.opt["good_upkeep"][k] for k in ("availability", "repair_hours")}
        weak = {p: 0.6 for p in self.best if "implanter" in p}
        got = results({"good": (self.best, good), "outages": (self.best, {**good, "outages": (2, 21)}),
                       "weak": (self.best, {**good, "ready": weak})}, reps=3, years=1)
        self.assertGreater(got["outages"]["p90"], got["good"]["p90"] + 1)
        self.assertGreater(got["weak"]["mean"], got["good"]["mean"] + 0.5)

    def test_plan_keeps_its_promise(self) -> None:
        goal = self.opt["goal"]
        good = {k: self.opt["good_upkeep"][k] for k in ("availability", "repair_hours")}
        got = results({"start": (self.start, good), "full": (self.best, {})})
        for name, days in (("start", 55), ("full", 52)):
            self.assertGreaterEqual(got[name]["in_60"], goal["promise_share"], msg=name)
            self.assertAlmostEqual(got[name]["mean"], days, delta=1, msg=name)


if __name__ == "__main__":
    unittest.main()

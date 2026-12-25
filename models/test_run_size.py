# SPDX-License-Identifier: Apache-2.0
import unittest

from fab_line_sim import simulate
from fab_optimizer import Line, load, two_sets
from run_size import SETUP_HOURS, case


class RunSizeTests(unittest.TestCase):
    def setUp(self) -> None:
        self.opt, self.cfg, self.flow = load()

    def test_setup_time_is_added_to_each_lot_but_not_to_furnaces(self) -> None:
        plain, slow = Line(self.opt, self.cfg, self.flow), Line(self.opt, self.cfg, self.flow, setup_hours=SETUP_HOURS)
        for pool, tool in plain.tool_of.items():
            extra = 0 if tool in self.opt["whole_run_hours"] else SETUP_HOURS
            self.assertAlmostEqual(slow.lot_hours(pool) - plain.lot_hours(pool), extra)

    def test_wafers_follow_run_size(self) -> None:
        c = case(self.opt, 10, 360, 0, set())
        self.assertEqual((c["wspm"], c["lots_per_run"]), (300, 1))

    def test_small_runs_are_faster(self) -> None:
        start, _ = two_sets(self.opt, self.cfg, self.flow)
        days = [simulate(start, case(self.opt, n, 360, SETUP_HOURS, set()), 0, 0.3) for n in (10, 25)]
        self.assertLess(*(sum(d) / len(d) for d in days))


if __name__ == "__main__":
    unittest.main()

# SPDX-License-Identifier: Apache-2.0
import unittest

from fab_line_sim import route, simulate
from fab_optimizer import load
from fast_fab import (CHIPS, FILLS, GOAL_DAYS, HABITS, QUICK, QUICK_EXPOSURES, SPARE, candidates, change, days_to_first_mask, line_for, slot_cost,
                      test_wafer_usd, tester_hours, tools_in)
from process_flow import plates
from voltage_menu import kept, options


class FastFabTests(unittest.TestCase):
    def setUp(self) -> None:
        self.flow = load()[2]
        self.menu = options(self.flow)
        self.change = change(5, 360, True, True)
        self.line = line_for(self.change)
        self.fewest = candidates(self.line, 0)[0]
        self.chosen = {**self.fewest, SPARE: self.fewest[SPARE] + 1}

    def p90(self, counts: dict, option: str, **values: float) -> float:
        c = {**change(5, 360, True, True, **values), "menu": [(1, tuple(self.menu[option]))]}
        days = sorted(d for seed in range(4) for d in simulate(counts, c, seed, 1.5))  # one short run is too noisy
        return days[int(0.9 * len(days))]

    def test_suggested_set_has_83_tools_and_no_single_ones(self) -> None:
        self.assertEqual((tools_in(self.line, self.fewest), tools_in(self.line, self.chosen)), (82, 83))
        self.assertGreaterEqual(min(self.chosen.values()), 2)

    def test_suggested_set_meets_the_goal(self) -> None:
        self.assertLessEqual(self.p90(self.chosen, QUICK), GOAL_DAYS)

    def test_the_extra_furnace_tube_is_what_absorbs_more_wafers(self) -> None:
        self.assertLessEqual(self.p90(self.chosen, QUICK, extra_load=2), GOAL_DAYS)
        self.assertGreater(self.p90(self.fewest, QUICK, extra_load=2), GOAL_DAYS * 2)

    def test_quick_chips_still_need_every_group(self) -> None:
        used = set(line_for({**self.change, "skip": set(self.menu[QUICK])}).visits)
        self.assertEqual(used, set(self.line.visits))

    def test_five_wafers_give_fifty_chips_even_after_losing_one(self) -> None:
        new = plates(kept(self.flow, self.menu[QUICK])) - 1
        slots, chips, direct = slot_cost(5, new, FILLS[0])
        self.assertEqual((new, slots), (18, 42))
        self.assertGreaterEqual(chips * 4 / 5, CHIPS)
        self.assertGreater(slot_cost(5, new, FILLS[1])[2], direct)

    def test_candidates_grow_one_tool_at_a_time(self) -> None:
        sizes = [sum(c.values()) for c in candidates(self.line, 3)]
        self.assertEqual([s - sizes[0] for s in sizes], [0, 1, 2, 3])

    def test_first_plate_is_needed_within_a_day(self) -> None:
        self.assertTrue(0 < days_to_first_mask(self.change) < 1)

    def test_five_days_outside_the_line_reach_the_simulation(self) -> None:
        self.assertEqual(HABITS["days_outside_line"], 5)
        self.assertEqual(self.line.opt["goal"]["days_outside_line"], 5)

    def test_quick_chips_need_twenty_exposures(self) -> None:
        quick = line_for({**self.change, "skip": set(self.menu[QUICK])})
        self.assertEqual(sum(v[0] == "Coat and develop track" for v in route(quick)), QUICK_EXPOSURES)

    def test_test_wafers(self) -> None:
        low, high, daily = test_wafer_usd(360, 5, 83)
        self.assertEqual((round(low), round(high), round(daily)), (57_600, 540_000, 1_211_800))
        self.assertEqual(daily, test_wafer_usd(52, 5, 83)[2])  # tools need checking however few customers there are

    def test_one_tester_cannot_keep_up_at_ten_seconds(self) -> None:
        self.assertLess(tester_hours(7800, 5), 24 * 0.8)
        self.assertGreater(tester_hours(7800, 10), 24 * 0.95)


if __name__ == "__main__":
    unittest.main()

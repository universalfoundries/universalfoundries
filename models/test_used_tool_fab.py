# SPDX-License-Identifier: Apache-2.0
import json
import unittest

from public_fab_budget import US, base_plan, capital, main_plan, opening_cost, running_cost
from used_tool_fab import DEFAULT_PATH, REGION, SITE, fab_parts, levers, levers_85, plan, plan_85, sized_85, tool_count, tools_for_speed_alone, total_tools


class UsedToolFabTests(unittest.TestCase):
    def setUp(self) -> None:
        self.cfg = json.loads(DEFAULT_PATH.read_text(encoding="utf-8"))

    def test_tool_count_by_hand(self) -> None:
        etch = next(t for t in self.cfg["tools"] if t["tool"] == "Dry etcher")
        self.assertEqual(tool_count(self.cfg, etch), 7)  # capacity needs 4.0; separation needs 7
        # 5,000 x 16 steps / (15 an hour x 730 x 0.55) = 13.3
        self.assertEqual(tool_count({**self.cfg, "wspm": 5000}, etch), 14)
        self.assertEqual(total_tools(self.cfg), 82)
        self.assertEqual(sum(self.cfg["plan_85"]["tools"].values()), 85)

    def test_capital_by_hand(self) -> None:
        sc = sized_85(self.cfg)
        for i, (end, rest) in enumerate((("low", 30e6), ("high", 56e6))):
            # rest = working capital, reserve, software, and test line, unchanged from the base plan
            fab = sum(p[i] for p in fab_parts(sc, "existing_cleanroom").values())
            other = sum(v[i] for v in self.cfg["other_capital_usd"].values())
            self.assertAlmostEqual(capital(main_plan(), end), (fab + other + rest) * (1 + self.cfg["contingency"][i]), places=0)

    def test_running_cost_by_hand(self) -> None:
        staff_85 = self.cfg["plan_85"]["operating_staff"]
        k = 1 + 0.5 * (85 / 82 - 1)
        self.assertAlmostEqual(running_cost(main_plan(), REGION, "low"), staff_85 * 40e3 + 15e6 * k + 4e6)
        self.assertAlmostEqual(running_cost(main_plan(), REGION, "high"), staff_85 * 40e3 + 30e6 * k + 9e6)

    def test_headline_85_tool_numbers_match_safer_fab(self) -> None:
        from fab_staffing import load_staffing, staff
        from fast_fab import change, line_for

        line = line_for(change(5, 360, True, True))
        people = sum(staff(load_staffing(), line, 85, 1).values())
        self.assertAlmostEqual(self.cfg["plan_85"]["operating_staff"], people, places=6)
        self.assertEqual([round(opening_cost(main_plan(), REGION, e) / 1e6) for e in ("low", "high")], [213, 671])
        self.assertEqual([round(opening_cost(main_plan(speedup=10), REGION, e) / 1e6) for e in ("low", "high")], [170, 519])
        self.assertEqual([round(opening_cost(main_plan(case="new_site"), REGION, e) / 1e6) for e in ("low", "high")], [297, 895])
        self.assertEqual([round(running_cost(main_plan(), REGION, e) / 1e6) for e in ("low", "high")], [27, 47])
        self.assertEqual([round(running_cost(main_plan(speedup=10), REGION, e) / 1e6) for e in ("low", "high")], [20, 40])

    def test_existing_cleanroom_costs_less_but_is_not_free(self) -> None:
        for end in ("low", "high"):
            old, new = (opening_cost(plan_85(self.cfg, base_plan(), c), REGION, end) for c in ("existing_cleanroom", "new_site"))
            self.assertLess(old, new)
        full, cut = fab_parts(self.cfg), fab_parts(self.cfg, "existing_cleanroom")
        for k in full:
            self.assertEqual(cut[k][0], full[k][0] * (0.25 if k in SITE else 1))

    def test_ai_cuts_people_and_time_only(self) -> None:
        fast = main_plan(speedup=10)
        for end in ("low", "high"):
            self.assertEqual(capital(fast, end), capital(main_plan(), end))
        years, base = (b["build_phase"]["years"]["low"] for b in (fast, main_plan()))
        self.assertAlmostEqual(years * 10, base)
        legacy_fast = plan(self.cfg, base_plan(), speedup=10)
        self.assertAlmostEqual(running_cost(legacy_fast, REGION, "low"), 27 * 40e3 + 15e6 + 2e6 + 0.2e6)
        self.assertAlmostEqual(running_cost(legacy_fast, US, "low"), 60e6 - 270 * 135e3 * 0.9 + 2e6 + 0.2e6)

    def test_levers_in_the_doc(self) -> None:
        got = {name: tuple(round(x / 1e6) for x in change) for name, change in levers_85(self.cfg, base_plan())}
        self.assertEqual(got["Build a new cleanroom instead"], (84, 224))
        self.assertEqual(got["A tenth of the staff and build time"], (-43, -152))
        self.assertLess(got["All tools donated, still refurbished"][0], 0)
        legacy = {name: tuple(round(x / 1e6) for x in change) for name, change in levers(self.cfg, base_plan())}
        self.assertEqual(legacy["Existing cleanroom"], (-83, -221))
        self.assertEqual(tools_for_speed_alone(self.cfg), 40)


if __name__ == "__main__":
    unittest.main()

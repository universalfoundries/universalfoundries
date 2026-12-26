# SPDX-License-Identifier: Apache-2.0
import unittest
from pathlib import Path

from fab_optimizer import load
from public_fab_budget import main_plan, opening_cost, running_cost
import repair_crew
from robot_ready import DESK, HANDS_ON, PRICE, REPAIR, SAFETY, ai_crew, fleet, roles, robots, visits_a_day, yearly_cost
from used_tool_fab import ai_speedup

DOC_DIR = Path(__file__).resolve().parent.parent / "docs"
DOC = (DOC_DIR / "robot-ready-fab.md").read_text(encoding="utf-8")


class RobotReadyTest(unittest.TestCase):
    def test_robots_by_hand(self) -> None:
        self.assertAlmostEqual(robots()[0], visits_a_day() * 8 / 1440 / 0.8)
        self.assertAlmostEqual(robots()[1], visits_a_day() * 18 * 2 / 1440 / 0.5)

    def test_doc_matches(self) -> None:
        n, r = fleet(), roles()
        total, hands = sum(r.values()), sum(r[k] for k in HANDS_ON)
        load, fix = r["Operators"], r["Maintenance technicians"]
        self.assertIn(f"about {n[0]} to {n[1]}, including a spare", DOC)
        self.assertIn(f"${n[0] * PRICE[0] / 1e6:.1f}–{n[1] * PRICE[1] / 1e6:.1f}M to buy and up to ${yearly_cost(n)[1] / 1e6:.1f}M a year", DOC)
        self.assertIn(f"about {load:.0f} of {total:.0f} staff. Repairs take about {fix:.0f}, and desk work about {total - hands:.0f}", DOC)
        for row in (f"wafers | {load:.0f} |", f"tools | {fix:.0f} |", f"packaging | {hands - load - fix:.0f} |", f"leaders, safety | {total - hands:.0f} |", f"| **{total:.0f}** |"):
            self.assertIn(row, DOC)

    def test_budget_uses_the_crew_counted_by_role(self) -> None:
        ai = load()[1]["ai"]
        self.assertEqual([round(sum(c.values())) for c in ai_crew()], ai["crew"])
        self.assertEqual([round(c[REPAIR] / 4.8) for c in ai_crew()], ai["repair_people_on_shift"])
        staffing = (DOC_DIR / "fab-staffing.md").read_text(encoding="utf-8")
        small, large = ai_crew()
        now = roles()
        desk = sum(v for k, v in now.items() if k not in HANDS_ON and k != SAFETY)
        for row in (f"| Repairing tools | {now[REPAIR]:.0f} | {small[REPAIR]:.0f} | {large[REPAIR]:.0f} |", f"| Safety | {now[SAFETY]:.0f} | 9 | 9 |",
                    f"shift leaders | {desk:.0f} | {desk * DESK:.0f} | {desk * DESK:.0f} |"):
            self.assertIn(row, staffing)

    def test_repair_crew_table(self) -> None:
        staffing = (DOC_DIR / "fab-staffing.md").read_text(encoding="utf-8")
        for n in repair_crew.estimates().values():
            cells = f"{n:.0f} | {n / repair_crew.cover():.0f} | {repair_crew.total_staff(n):.0f}"
            self.assertTrue(f"| {cells} |" in staffing or "| " + " | ".join(f"**{c}**" for c in cells.split(" | ")) + " |" in staffing, cells)
        self.assertEqual(set(repair_crew.PER_TOOL), {g["tool"] for g in repair_crew.saved()["groups"]})
        self.assertIn(f"{repair_crew.hours_per_tool():.0f} hours of hands-on repair a week", staffing)
        top = sorted(repair_crew.busy().values(), reverse=True)
        self.assertEqual(round(top[0], 2), 0.16)
        self.assertLess(top[1], 0.1)

    def test_ai_case_pairs_the_small_crew_with_low_costs(self) -> None:
        plan = main_plan(ai=True)
        small, large = (main_plan(speedup=s) for s in ai_speedup(load()[1]))
        self.assertAlmostEqual(opening_cost(plan, "Southeast Asia", "low"), opening_cost(small, "Southeast Asia", "low"))
        self.assertAlmostEqual(opening_cost(plan, "Southeast Asia", "high"), opening_cost(large, "Southeast Asia", "high"))
        self.assertAlmostEqual(running_cost(plan, "Southeast Asia", "high"), running_cost(large, "Southeast Asia", "high"))


if __name__ == "__main__":
    unittest.main()

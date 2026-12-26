# SPDX-License-Identifier: Apache-2.0
import unittest
from pathlib import Path

from robot_ready import HANDS_ON, PRICE, fleet, roles, robots, visits_a_day, yearly_cost

DOC = (Path(__file__).resolve().parent.parent / "docs" / "robot-ready-fab.md").read_text(encoding="utf-8")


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
        for row in (f"wafers | {load:.0f} |", f"tools | {fix:.0f} |", f"packaging | {hands - load - fix:.0f} |", f"leaders | {total - hands:.0f} |", f"| **{total:.0f}** |"):
            self.assertIn(row, DOC)


if __name__ == "__main__":
    unittest.main()

import re
import unittest
from pathlib import Path

from first_experiment import (HOURS_PER_VISIT, LIMIT_V, SIMULATED_V, SPREAD, STAGE_1, STAGE_2, VISITS_1, VISITS_2, budget, goal_33,
                              smallest_difference, turn_on, window)

DOC = (Path(__file__).parents[1] / "docs" / "first-experiment.md").read_text(encoding="utf-8")


class FirstExperimentTests(unittest.TestCase):
    def test_straight_line_matches_the_simulator(self) -> None:
        for got in SIMULATED_V.values():
            for nm, volts in got.items():
                self.assertAlmostEqual(turn_on(got[8], 8, nm), volts, delta=0.02)

    def test_targets_for_5_to_10_volts_barely_agree(self) -> None:
        self.assertEqual([round(x, 2) for x in window("PMOS")], [0.92, 0.93])
        self.assertEqual([round(x, 2) for x in window("NMOS")], [0.74, 0.80])

    def test_voltages_in_the_doc(self) -> None:
        for kind, aim, sign in (("NMOS", 0.77, ""), ("PMOS", 0.92, "−")):
            row = f"| {kind}, long gate | {sign}{aim:.2f} V | {sign}{turn_on(aim, 15, 8):.2f} V | {sign}{turn_on(aim, 15, 4):.2f} V |"
            self.assertIn(row, DOC)
            self.assertAlmostEqual(goal_33(kind) - turn_on(aim, 15, 8), 0.27, delta=0.015)

    def test_two_wafers_are_enough(self) -> None:
        for s in SPREAD.values():
            self.assertAlmostEqual(smallest_difference(s), 0.022, delta=0.002)
            self.assertLess(smallest_difference(s, 3), LIMIT_V)

    def test_wafers_and_costs_in_the_doc(self) -> None:
        self.assertEqual([sum(n for n, _ in s) for s in (STAGE_1, STAGE_2)], [24, 24])
        for visits in (VISITS_1, VISITS_2):
            self.assertIn(f"| 24 | {sum(visits.values())} |", DOC)
        shown = [tuple(int(x.replace(",", "")) for x in m) for m in re.findall(r"^\| Stage .*\$([\d,]+)–([\d,]+) \|$", DOC, re.M)]
        self.assertEqual(len(shown), 3)
        for (low, high), real in zip(shown, budget().values()):
            self.assertAlmostEqual(low, real[0], delta=2500)
            self.assertAlmostEqual(high, real[1], delta=2500)
        total = [sum(x) for x in zip(*budget().values())]
        self.assertAlmostEqual(total[0], 120_000, delta=5000)
        self.assertAlmostEqual(total[1], 720_000, delta=5000)
        self.assertEqual(HOURS_PER_VISIT, (2, 4))


if __name__ == "__main__":
    unittest.main()

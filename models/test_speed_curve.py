# SPDX-License-Identifier: Apache-2.0
import unittest

from fab_line_sim import results
from fab_tour_plan import chosen
from speed_curve import case, cost, mix, standard_cases

SIM = {"reps": 8, "years": 1}


class SpeedCurveTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.pools = p = chosen()
        cls.got = results({
            5: (p, case(5, 360, p)), 10: (p, case(10, 360, p)), 20: (p, case(20, 360, p)),
            "sizes": (p, case(10, 360, p, sizes=[5])),
            "express": (p, mix(0.25, True, 1, p)), "not first": (p, mix(0.25, False, 1, p)), "standard": (p, mix(0.25, True, 0, p)),
            "every voltage": standard_cases(p)["Everything", True], "fallbacks": standard_cases(p)["Everything", "fallbacks"],
            "no spares": standard_cases(p)["no spares"],
        }, **SIM)

    def test_days_in_the_doc(self) -> None:
        for name, days in ((5, 26.4), (10, 29.6), (20, 38.1), ("express", 25.0), ("standard", 29.8), ("every voltage", 37.5), ("fallbacks", 42.7)):
            self.assertAlmostEqual(self.got[name]["mean"], days, delta=1, msg=name)

    def test_late_runs_in_the_doc(self) -> None:
        for name, days in ((10, 33), ("express", 28), ("every voltage", 43), ("fallbacks", 48)):
            self.assertAlmostEqual(self.got[name]["p90"], days, delta=2.5, msg=name)
        self.assertGreater(self.got["no spares"]["p90"], self.got[10]["p90"] + 1)  # rare outages make this one noisy

    def test_size_for_an_option_matches_a_plan_of_that_size(self) -> None:
        """A 10-wafer plan whose only option is 5 wafers is the 5-wafer plan."""
        self.assertAlmostEqual(self.got["sizes"]["mean"], self.got[5]["mean"], places=6)

    def test_express_runs_need_to_go_first(self) -> None:
        self.assertLess(self.got["express"]["mean"], self.got["not first"]["mean"] - 1)

    def test_costs_in_the_doc(self) -> None:
        small, big = cost(5, 360, self.pools), cost(10, 360, self.pools)
        self.assertEqual((small["chips"], big["chips"]), (73, 149))
        self.assertEqual([round(x, -2) for x in small["design"]], [2500, 3800])
        self.assertEqual([round(x) for x in big["chip"]], [17, 26])
        self.assertEqual(round(big["direct"] - small["direct"], 0), 74)
        self.assertAlmostEqual(cost(25, 360, self.pools)["direct"] / 377, 2.63, places=2)


if __name__ == "__main__":
    unittest.main()

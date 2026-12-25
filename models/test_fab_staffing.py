# SPDX-License-Identifier: Apache-2.0
import unittest

from fab_line_sim import results
from fab_optimizer import Line, load, load_case, two_sets
from fab_staffing import load_staffing, staff
from process_flow import exposures
from turnaround_levers import cases, time_split


class FabStaffingTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.opt, cls.tools, cls.flow = load()
        cls.cfg = load_staffing()
        good = {k: cls.opt["good_upkeep"][k] for k in ("availability", "repair_hours")}
        cls.start = Line(cls.opt, cls.tools, cls.flow, **good)
        cls.full = Line(cls.opt, cls.tools, cls.flow)

    def total(self, line: Line, tools: int, i: int) -> float:
        return sum(staff(self.cfg, line, tools, i).values())

    def test_numbers_quoted_in_the_doc(self) -> None:
        self.assertEqual([round(self.total(self.start, 90, i)) for i in range(3)], [122, 207, 362])
        self.assertEqual([round(self.total(self.full, 111, i)) for i in range(3)], [131, 242, 431])

    def test_budget_is_inside_the_range(self) -> None:
        budget = self.tools["running"]["staff"]
        self.assertTrue(self.total(self.full, 111, 0) < budget < self.total(self.full, 111, 2))

    def test_reliable_tools_need_fewer_technicians_down_to_a_floor(self) -> None:
        def techs(ready: float) -> float:
            line = Line(self.opt, self.tools, self.flow, availability=ready)
            return staff(self.cfg, line, 90, 1)["Maintenance technicians"]
        self.assertLess(techs(0.85), techs(0.75))
        self.assertEqual(techs(0.99), self.cfg["technician_areas"]["value"] * self.cfg["people_per_post"]["value"][1])


class TurnaroundLeverTests(unittest.TestCase):
    def test_changed_settings_do_not_leak(self) -> None:
        opt, _, _, rest = load_case({"set": {"hold_factor": 1.1, "days_outside_line": 4}, "availability": 0.9})
        self.assertEqual((opt["hold_factor"]["value"], opt["goal"]["days_outside_line"], rest), (1.1, 4, {"availability": 0.9}))
        self.assertEqual(load()[0]["hold_factor"]["value"], 1.25)

    def test_skipping_steps_drops_their_measurements(self) -> None:
        opt, _, flow, _ = load_case({"skip": ("M5DEP", "M5", "M5E")})
        self.assertEqual(exposures(flow["steps"]), 29)
        self.assertEqual({p["visits"] for p in opt["pools"] if p["pool"] in ("Line-width microscope", "Overlay metrology")}, {29})

    def test_unknown_setting_is_refused(self) -> None:
        with self.assertRaises(KeyError):
            load_case({"set": {"no_such_setting": 1}})

    def test_main_findings(self) -> None:
        alone, stacked = cases()
        names = ["Starting set, good upkeep", "Express: one run in ten goes first", "  the other nine", "Wafers finished up to the wiring in advance"]
        got = results({**{n: alone[n] for n in names}, "stacked": stacked["+ tools ready 85%"]}, reps=2, years=1)
        base, fast, rest, early = (got[n]["mean"] for n in names)
        self.assertLess(fast, base - 7)
        self.assertLess(rest, base + 3)
        self.assertLess(early, base - 20)
        self.assertLess(got["stacked"]["mean"], 33)
        opt, tools, flow = load()
        self.assertAlmostEqual(sum(time_split(Line(opt, tools, flow), base).values()), base)


if __name__ == "__main__":
    unittest.main()

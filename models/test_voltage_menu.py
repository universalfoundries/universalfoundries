# SPDX-License-Identifier: Apache-2.0
import unittest

from fab_line_sim import shorten
from fab_optimizer import load
from process_flow import exposures, plates
from voltage_menu import MIX, kept, options


class VoltageMenuTests(unittest.TestCase):
    def setUp(self) -> None:
        self.flow = load()[2]
        self.menu = options(self.flow)

    def test_only_real_steps_are_left_out(self) -> None:
        ids = {s["id"] for s in self.flow["steps"]}
        for name, skip in self.menu.items():
            self.assertLessEqual(skip, ids, msg=name)

    def test_exposures_and_plates(self) -> None:
        got = {n: (exposures(kept(self.flow, s)), plates(kept(self.flow, s))) for n, s in self.menu.items()}
        self.assertEqual(got, {"1.8 V only": (20, 20), "3.3 V only": (20, 19), "1.8 and 3.3 V": (25, 23), "3.3 to 10 V": (25, 23), "Everything": (30, 27)})

    def test_every_option_makes_a_gate_oxide_and_both_transistors(self) -> None:
        for name, skip in self.menu.items():
            left = {s["id"] for s in kept(self.flow, skip)}
            self.assertTrue(left & {"LVGOX", "TNOX"}, msg=name)
            self.assertTrue(left & {"LVNXI", "NLDDI"} and left & {"LVPXI", "PLDDI"}, msg=name)

    def test_mix_adds_up(self) -> None:
        self.assertAlmostEqual(sum(MIX.values()), 1)
        self.assertEqual(set(MIX), set(self.menu))

    def test_measurements_shrink_with_the_route(self) -> None:
        seq = [("a", "", "S1"), ("m", "", ""), ("b", "", "S2"), ("m", "", "")]
        self.assertEqual(shorten(seq, ()), seq)
        self.assertEqual(shorten(seq, ("S2",)), [seq[0], seq[3]])


if __name__ == "__main__":
    unittest.main()

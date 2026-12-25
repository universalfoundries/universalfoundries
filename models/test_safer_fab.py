# SPDX-License-Identifier: Apache-2.0
import unittest

from fab_line_sim import results
from fab_optimizer import load
from fast_fab import GOAL_DAYS, QUICK, SPARE, change, line_for, tools_in
from process_flow import plates
from safer_fab import OUTAGES, READY_OTHERS, SHARED, SPARES, ready, safer
from voltage_menu import kept, options


class SaferFabTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        line = line_for(change(5, 360, True, True))
        cls.first = {p: line.fewest(p) for p in line.visits}
        cls.first[SPARE] = 3
        cls.line, cls.skip = line, tuple(options(load()[2])[QUICK])

    def test_ready_time_by_type(self) -> None:
        share = ready(self.first)
        self.assertEqual(share["High-current implanter"], 0.725)
        self.assertEqual(share["Etch: metal"], 0.775)
        self.assertEqual(share["KrF scanner"], READY_OTHERS)

    def test_85_tools_and_spares_meet_the_goal_and_spares_matter(self) -> None:
        # The 85 tools in docs/small-fab-evidence.md
        tools = {**self.start(), "Tungsten deposition": 3, "Overlay metrology": 3}
        self.assertEqual(tools_in(self.line, tools), 85)
        got = results({k: (tools, safer(360, tools, o, self.skip)) for k, o in (("spares", SPARES), ("none", OUTAGES))}, reps=8, years=1.5)
        self.assertLessEqual(got["spares"]["p90"], GOAL_DAYS)
        self.assertGreater(got["none"]["p90"], got["spares"]["p90"] + 1)

    def test_shared_masks_save_what_the_document_says(self) -> None:
        left = kept(load()[2], SHARED)
        self.assertEqual((len(left), sum(bool(s.get("mask")) for s in left), plates(left)), (134, 25, 24))

    def start(self) -> dict[str, int]:
        from fast_fab import cheapest
        small = cheapest({"plan": (change(5, 360, True, True), QUICK)})["plan"][0]
        return {**small, SPARE: small[SPARE] + 1}


if __name__ == "__main__":
    unittest.main()

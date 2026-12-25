# SPDX-License-Identifier: Apache-2.0
import json
import unittest
from collections import Counter

from process_flow import DOC_PATH, STATUSES, load, mask_count, tool_visits, with_tables
from test_fab_tour_sync import load_tour_json
from used_tool_fab import DEFAULT_PATH

SAMPLED = {"Line-width microscope", "Overlay metrology", "Film thickness metrology", "Defect inspection"}


class ProcessFlowTests(unittest.TestCase):
    def setUp(self) -> None:
        self.flow = load()
        self.tools = {t["tool"]: t for t in json.loads(DEFAULT_PATH.read_text(encoding="utf-8"))["tools"]}

    def test_every_sky130_step_is_used_or_left_out_once(self) -> None:
        used = [n for s in self.flow["steps"] for n in s["sky130"]]
        used += [n for x in self.flow["left_out"] for n in x["sky130"]]
        self.assertEqual(Counter(used), Counter(range(1, 172)))

    def test_steps_are_well_formed(self) -> None:
        ids = [s["id"] for s in self.flow["steps"]]
        self.assertEqual(len(ids), len(set(ids)))
        for s in self.flow["steps"]:
            self.assertIn(s["status"], STATUSES)
            self.assertEqual(s["status"] == "new", not s["sky130"], msg=s["id"])
            if s["status"] == "changed":
                self.assertTrue(s.get("note"), msg=f"{s['id']} changed without saying how")

    def test_masks_match_scanner_visits_and_the_tour(self) -> None:
        visits, masks = tool_visits(self.flow), mask_count(self.flow)
        self.assertEqual(masks, visits["KrF scanner"] + visits["i-line scanner, full field"])
        self.assertEqual(masks, visits["Coat and develop track"])
        self.assertEqual(masks, visits["Resist strip"])
        self.assertEqual(masks, load_tour_json()["summary"]["mask_layers"])

    def test_cost_model_uses_the_same_visits(self) -> None:
        visits = tool_visits(self.flow)
        self.assertLessEqual(set(visits), set(self.tools))
        for name, t in self.tools.items():
            if name not in SAMPLED:
                self.assertEqual(t["steps"], visits[name], msg=name)

    def test_doc_tables_are_current(self) -> None:
        doc = DOC_PATH.read_text(encoding="utf-8")
        self.assertEqual(doc, with_tables(doc, self.flow), msg="Run: python3 models/process_flow.py --write")


if __name__ == "__main__":
    unittest.main()

# SPDX-License-Identifier: Apache-2.0
import json
import unittest
from collections import Counter

from process_flow import DOC_PATH, FIRST_PATH, STATUSES, exposures, load, plates, tool_visits, with_fallbacks, with_tables
from test_fab_tour_sync import load_tour_json
from used_tool_fab import DEFAULT_PATH, tool_count

SAMPLED = {"Line-width microscope", "Overlay metrology", "Film thickness metrology", "Defect inspection"}


class ProcessFlowTests(unittest.TestCase):
    def setUp(self) -> None:
        self.flow, self.first = load(), load(FIRST_PATH)
        self.tools = {t["tool"]: t for t in json.loads(DEFAULT_PATH.read_text(encoding="utf-8"))["tools"]}
        self.options = [s for o in self.flow["optional"] for s in o["steps"]]

    def test_every_sky130_step_is_used_or_left_out_once(self) -> None:
        used = [n for s in self.flow["steps"] + self.options for n in s["sky130"]]
        used += [n for x in self.flow["left_out"] for n in x["sky130"]]
        self.assertEqual(Counter(used), Counter(range(1, 172)))

    def test_steps_are_well_formed(self) -> None:
        ids = [s["id"] for s in self.flow["steps"] + self.options]
        self.assertEqual(len(ids), len(set(ids)))
        for s in self.flow["steps"] + self.options:
            self.assertIn(s["status"], STATUSES)
            self.assertEqual(s["status"] == "new", not s["sky130"], msg=s["id"])
            if s["status"] == "changed":
                self.assertTrue(s.get("note"), msg=f"{s['id']} changed without saying how")

    def test_every_gf180_mask_is_used_or_left_out_once(self) -> None:
        used = [s["gf180"] for s in self.flow["steps"] + self.options if "gf180" in s]
        self.assertEqual(Counter(used + list(self.flow["gf180_not_used"])), Counter(list(self.flow["gf180_masks"])))

    def test_exposures_and_plates(self) -> None:
        visits, steps = tool_visits(self.flow), self.flow["steps"]
        for tools in (("KrF scanner", "i-line scanner, full field"), ("Coat and develop track",), ("Resist strip",)):
            self.assertEqual(exposures(steps), sum(visits[t] for t in tools))
        self.assertEqual((len(steps), exposures(steps), plates(steps)), (130, 25, 24))  # the P+ plate is used twice
        first = self.first["steps"]
        self.assertEqual((len(first), exposures(first), plates(first)), (146, 30, 27))
        self.assertEqual(plates(first), load_tour_json()["summary"]["mask_layers"])

    def test_reference_implants_point_at_implant_steps(self) -> None:
        steps = {s["id"]: s for s in self.flow["steps"]}
        for i in self.flow["berkeley_implants"]:
            self.assertTrue(any("implanter" in t for t in steps[i["step"]]["tools"]), msg=i["step"])

    def test_all_options_need_one_more_stripper(self) -> None:
        cfg = json.loads(DEFAULT_PATH.read_text(encoding="utf-8"))
        full = tool_visits(self.first, with_options=True)
        extra = {n: tool_count(cfg, {**t, "steps": full[n]}) - tool_count(cfg, t) for n, t in self.tools.items() if n in full}
        self.assertEqual({n: x for n, x in extra.items() if x}, {"Resist strip": 1})

    def test_cost_model_uses_the_same_visits(self) -> None:
        visits = tool_visits(self.first)
        new = tool_visits(self.flow)
        self.assertTrue(all(new[t] <= visits[t] for t in visits) and set(new) == set(visits))  # so the budgets stay cautious
        self.assertLessEqual(set(visits), set(self.tools))
        for name, t in self.tools.items():
            if name not in SAMPLED:
                self.assertEqual(t["steps"], visits[name], msg=name)

    def test_every_kind_of_transistor_gets_its_implants(self) -> None:
        ids = {s["id"] for s in self.flow["steps"]}
        self.assertLessEqual({"NLDDI", "NLDDH", "HNLDDI", "LVNXI", "LVNXH", "PLDDI", "PLDDH"}, ids)

    def test_fallbacks_cost_what_the_document_says(self) -> None:
        steps = with_fallbacks(self.flow)["steps"]
        self.assertEqual((len(steps), exposures(steps), plates(steps)), (139, 28, 28))
        ids = [s["id"] for s in steps]
        self.assertLess(ids.index("TPS"), ids.index("WELLRTA"))
        self.assertLess(ids.index("HPLDDI"), ids.index("TIPRTA"))
        self.assertEqual(plates(self.flow["steps"]), 24)  # the main flow is unchanged

    def test_doc_tables_are_current(self) -> None:
        doc = DOC_PATH.read_text(encoding="utf-8")
        self.assertEqual(doc, with_tables(doc, self.flow), msg="Run: python3 models/process_flow.py --write")


if __name__ == "__main__":
    unittest.main()

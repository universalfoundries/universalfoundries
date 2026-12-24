# SPDX-License-Identifier: Apache-2.0
"""Verify 1-to-1 parity between site/js/fab-tour-data.js and models/used_tool_fab.py,
and verify complete agent-native open-control coverage across every stage and instrument."""

from __future__ import annotations

import json
import re
import unittest
from pathlib import Path

from used_tool_fab import DEFAULT_PATH, fab_parts, tool_count, total_tools

ROOT = Path(__file__).resolve().parent.parent
TOUR_DATA_JS = ROOT / "site" / "js" / "fab-tour-data.js"


def load_tour_json() -> dict:
    raw = TOUR_DATA_JS.read_text(encoding="utf-8")
    match = re.search(
        r"/\*\s*BEGIN_FAB_TOUR_DATA_JSON\s*\*/\s*(\{.*?\})\s*/\*\s*END_FAB_TOUR_DATA_JSON\s*\*/",
        raw,
        flags=re.S,
    )
    if not match:
        raise AssertionError("Missing BEGIN_FAB_TOUR_DATA_JSON / END_FAB_TOUR_DATA_JSON markers in fab-tour-data.js")
    return json.loads(match.group(1))


class FabTourSyncTests(unittest.TestCase):
    def setUp(self) -> None:
        self.cfg = json.loads(DEFAULT_PATH.read_text(encoding="utf-8"))
        self.tour = load_tour_json()

    def test_summary_matches_assumptions(self) -> None:
        s = self.tour["summary"]
        self.assertEqual(s["wspm"], self.cfg["wspm"])
        self.assertAlmostEqual(s["useful_hours_share"], self.cfg["useful_hours_share"]["value"])
        self.assertEqual(s["total_process_tools"], total_tools(self.cfg))
        self.assertEqual(s["total_process_tools"], 82)
        self.assertEqual(s["cleanroom_sqft"], self.cfg["cleanroom"]["square_feet"])
        self.assertEqual(s["cleanroom_usd_per_sqft"], self.cfg["cleanroom"]["usd_per_square_foot"])
        self.assertGreaterEqual(s["modeled_floor_sqft"], self.cfg["cleanroom"]["square_feet"][0])
        self.assertLessEqual(s["modeled_floor_sqft"], self.cfg["cleanroom"]["square_feet"][1])
        self.assertEqual(s["staff_baseline"], self.cfg["running"]["staff"])
        self.assertEqual(s["ai_speedup"], self.cfg["ai"]["speedup"])
        self.assertEqual(s["staff_ai"], self.cfg["running"]["staff"] // self.cfg["ai"]["speedup"])

    def test_all_twenty_tool_groups_match_one_to_one(self) -> None:
        expected = {t["tool"]: t for t in self.cfg["tools"]}
        actual_list = self.tour["tool_groups"]
        self.assertEqual(len(actual_list), len(expected))

        actual = {t["tool"]: t for t in actual_list}
        self.assertEqual(set(actual.keys()), set(expected.keys()))

        bay_ids = {b["id"] for b in self.tour["bays"] if b["floor"] == "L1"}
        per_bay_counts: dict[str, int] = {b_id: 0 for b_id in bay_ids}

        for name, exp in expected.items():
            got = actual[name]
            exp_count = tool_count(self.cfg, exp)
            self.assertEqual(got["count"], exp_count, msg=f"Count mismatch for {name}")
            self.assertEqual(got["steps"], exp["steps"], msg=f"Steps mismatch for {name}")
            self.assertEqual(got["wafers_per_hour"], exp["wafers_per_hour"], msg=f"WPH mismatch for {name}")
            self.assertEqual(got["min"], exp["min"], msg=f"Min mismatch for {name}")
            self.assertEqual(got["price_usd"], exp["price_usd"], msg=f"Price mismatch for {name}")
            self.assertIn(got["bay_id"], bay_ids, msg=f"Invalid bay_id for {name}")
            self.assertTrue(got["archetype"], msg=f"Missing archetype for {name}")
            self.assertTrue(got["sensors"], msg=f"Missing sensors for {name}")
            per_bay_counts[got["bay_id"]] += got["count"]

        self.assertEqual(sum(t["count"] for t in actual_list), 82)
        for bay in self.tour["bays"]:
            self.assertEqual(
                bay["tool_count_in_82"],
                per_bay_counts[bay["id"]],
                msg=f"Bay {bay['id']} tool_count_in_82 does not match sum of assigned tools",
            )

    def test_capex_parts_match_used_tool_fab_model(self) -> None:
        parts = fab_parts(self.cfg)
        self.assertEqual(set(self.tour["capex_parts_usd"].keys()), set(parts.keys()))
        for key, (lo, hi) in parts.items():
            got_lo, got_hi = self.tour["capex_parts_usd"][key]
            self.assertAlmostEqual(got_lo, lo, places=2, msg=f"Low CapEx mismatch for {key}")
            self.assertAlmostEqual(got_hi, hi, places=2, msg=f"High CapEx mismatch for {key}")
        self.assertEqual(self.tour["other_capital_usd"], self.cfg["other_capital_usd"])

    def test_shuttle_storyboard_and_subfab_integrity(self) -> None:
        stops = self.tour["shuttle_stops"]
        self.assertEqual(len(stops), 10)
        self.assertEqual([s["step"] for s in stops], list(range(1, 11)))
        valid_zones = {b["id"] for b in self.tour["bays"]} | {z["id"] for z in self.tour["subfab_zones"]}
        for stop in stops:
            self.assertIn(stop["floor"], ("L1", "B1"))
            self.assertIn(stop["bay_id"], valid_zones)
            self.assertEqual(len(stop["cam"]["pos"]), 3)
            self.assertEqual(len(stop["cam"]["target"]), 3)

    def test_every_stage_and_instrument_has_agent_open_control_section(self) -> None:
        for stop in self.tour["shuttle_stops"]:
            ac = stop.get("agent_control")
            self.assertIsInstance(ac, dict, msg=f"Missing agent_control on shuttle stop {stop['step']}")
            for field in ("open_stack", "performance_gain", "safety_bound"):
                self.assertTrue(ac.get(field, "").strip(), msg=f"Empty {field} on shuttle stop {stop['step']}")

        for collection_name in ("tool_groups", "special_cells", "subfab_zones"):
            items = self.tour[collection_name]
            self.assertGreater(len(items), 0)
            for item in items:
                label = item.get("tool") or item.get("name")
                ac = item.get("agent_control")
                self.assertIsInstance(ac, dict, msg=f"Missing agent_control on {label}")
                for field in ("legacy_limit", "open_stack", "performance_gain", "safety_bound"):
                    self.assertTrue(ac.get(field, "").strip(), msg=f"Empty {field} on {label}")


if __name__ == "__main__":
    unittest.main()

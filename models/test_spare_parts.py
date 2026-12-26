# SPDX-License-Identifier: Apache-2.0
"""Tests for models/spare_parts.py and verbatim table synchronization with docs/spare-parts.md."""

from __future__ import annotations

import json
import subprocess
import sys
import unittest
from pathlib import Path

from fab_optimizer import by_tool
from fab_tour_plan import SIZES, chosen
from fast_fab import change, line_for
from spare_parts import (
    DEFAULT_PATH,
    SQFT_PER_M2,
    annual_replenishment_summary,
    build_report,
    chassis_summary,
    fmt_k,
    fmt_m,
    load_assumptions,
    pools_91,
    storage_summary,
    subassembly_summary,
)

ROOT = Path(__file__).resolve().parent.parent
DOC_PATH = ROOT / "docs" / "spare-parts.md"


def doc_rows() -> list[list[str]]:
    lines = [ln for ln in DOC_PATH.read_text(encoding="utf-8").splitlines() if ln.startswith("|")]
    return [[c.replace("**", "").strip() for c in ln.strip("|").split("|")] for ln in lines]


class SparePartsTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.cfg = load_assumptions()
        cls.report = build_report(cls.cfg)
        cls.doc = DOC_PATH.read_text(encoding="utf-8")
        cls.rows = doc_rows()

    def assert_row_in_doc(self, expected_cells: list[str]) -> None:
        self.assertTrue(
            any(all(cell in row for cell in expected_cells) for row in self.rows),
            f"Missing table row cells in docs/spare-parts.md: {expected_cells}",
        )

    def test_assumptions_schema_and_public_citations(self) -> None:
        self.assertGreaterEqual(len(self.cfg["precedents"]), 6)
        for p in self.cfg["precedents"]:
            for key in ("id", "fact", "source", "url", "date", "note"):
                self.assertTrue(p.get(key), f"Missing {key} in precedent {p}")
            self.assertTrue(p["url"].startswith("https://"), p["url"])
            self.assertNotIn("vertexaisearch.cloud.google.com", p["url"])
            if "also" in p:
                self.assertTrue(p["also"].startswith("https://"), p["also"])
                self.assertNotIn("vertexaisearch.cloud.google.com", p["also"])

        for pair_key in ("deinstall_crate_freight_per_donor_usd", "warehouse_packing_factor", "subassembly_shop_and_racks_sqft"):
            lo, hi = self.cfg[pair_key]
            self.assertGreater(lo, 0)
            self.assertLessEqual(lo, hi)

    def test_chassis_families_cover_exact_85_tool_roster(self) -> None:
        p85 = chosen()
        line = line_for(change(5, 360, True, True))
        live = by_tool(line, p85)
        self.assertEqual(sum(live.values()), 85)
        self.assertEqual(len(live), 23)

        ch = chassis_summary(self.cfg, live)
        self.assertEqual(ch["family_count"], 15)
        self.assertEqual(ch["tool_category_count"], 23)
        self.assertEqual(ch["live_tools"], 85)
        self.assertEqual(ch["donor_carcasses"], 18)
        self.assertEqual(ch["as_is_purchase_usd"], [940000, 3230000])
        self.assertEqual(ch["deinstall_crate_freight_usd"], [360000, 810000])
        self.assertEqual(ch["donors_landed_usd"], [1300000, 4040000])

        # Standardization halves donor count compared with 38 opportunistic models / 36 donors
        un = ch["unstandardized_comparison"]
        self.assertEqual(un["distinct_models"], 38)
        self.assertEqual(un["donors_needed"], 36)
        self.assertEqual(un["extra_donors_avoided"], 18)
        self.assertEqual(un["implied_landed_usd"], [2600000, 8080000])

        # Every donor size_tool exists in tool_sizes.json
        for fam in self.cfg["chassis_families"]:
            for d in fam["donors"]:
                self.assertIn(d["size_tool"], SIZES)
                self.assertLessEqual(d["as_is_usd"][0], d["as_is_usd"][1])

    def test_subassembly_pool_and_strategy_b_capital_by_hand(self) -> None:
        sub = subassembly_summary(self.cfg)
        self.assertEqual(sub["total_units"], 62)
        self.assertEqual(sub["total_usd"], [1154000, 2850000])

        b = self.report["strategies"]["B"]
        # Direct: $1.30M + $1.154M = $2.454M low; $4.04M + $2.85M = $6.89M high
        self.assertEqual(b["extra_capital_direct_usd"], [2454000, 6890000])
        # With 25% low / 40% high contingency
        self.assertAlmostEqual(b["extra_capital_with_contingency_usd"][0], 2454000 * 1.25)
        self.assertAlmostEqual(b["extra_capital_with_contingency_usd"][1], 6890000 * 1.40)

    def test_warehouse_storage_and_pocatello_fit(self) -> None:
        ch = self.report["chassis"]
        st = storage_summary(self.cfg, ch["donors_raw_footprint_m2"])
        raw_sqft = ch["donors_raw_footprint_m2"] * SQFT_PER_M2
        self.assertEqual(st["carcass_raw_sqft"], round(raw_sqft))
        self.assertEqual(st["total_dry_warehouse_sqft"], [4510, 5885])
        self.assertLess(st["pocatello_share_of_campus"][1], 0.015)
        self.assertLess(st["pocatello_share_of_expansion_shell"][1], 0.40)

    def test_annual_replenishment_by_hand(self) -> None:
        ann = annual_replenishment_summary(self.cfg, 85, [4510, 5885])
        self.assertAlmostEqual(ann["expected_major_swaps_per_year"], 42.5)
        self.assertEqual(ann["module_rebuilds_usd"], [340000.0, 935000.0])
        self.assertEqual(ann["krf_laser_service_usd"], [120000, 300000])
        self.assertEqual(ann["dry_warehouse_upkeep_usd"], [18040, 58850])
        self.assertEqual(ann["total_annual_usd"], [478040.0, 1293850.0])

    def test_three_strategies_turnaround_and_economics(self) -> None:
        s_a = self.report["strategies"]["A"]
        s_b = self.report["strategies"]["B"]
        s_c = self.report["strategies"]["C"]

        # Strategy C matches the 91-tool 'without spares' plan ($218-690M to open)
        p85 = chosen()
        p91 = pools_91(p85, self.cfg)
        line = line_for(change(5, 360, True, True))
        self.assertEqual(sum(by_tool(line, p91).values()), 91)
        self.assertEqual([round(x / 1e6) for x in s_a["open_usd"]], [213, 671])
        self.assertEqual([round(x / 1e6) for x in s_b["open_usd"]], [216, 681])
        self.assertEqual([round(x / 1e6) for x in s_c["open_usd"]], [218, 690])

        # Strategy B costs less to open than Strategy C at both ends, uses 0 extra cleanroom, and beats Strategy A & C on turnaround
        for i in (0, 1):
            self.assertLess(s_b["extra_capital_with_contingency_usd"][i], s_c["extra_capital_with_contingency_usd"][i])
        self.assertEqual(s_b["extra_cleanroom_sqft"], [0, 0])
        self.assertGreater(s_c["extra_cleanroom_sqft"][0], 800)
        self.assertEqual(s_c["extra_staff"], 4)

        # Turnaround checks: Strategy B meets <=30d p90 on 5-wafer runs (26/29); Strategy A slips well past 30d
        self.assertEqual(round(s_b["days_5_wafer"]["mean"]), 26)
        self.assertEqual(round(s_b["days_5_wafer"]["p90"]), 29)
        self.assertEqual(round(s_b["days_10_wafer"]["mean"]), 30)
        self.assertEqual(round(s_b["days_10_wafer"]["p90"]), 33)
        self.assertGreater(s_a["days_5_wafer"]["p90"], 33.0)
        self.assertLess(s_b["days_10_wafer"]["p90"], s_c["days_10_wafer"]["p90"] - 1.5)

        # Simultaneous long-outage exposure remains in 27 of 35 pools even at 91 tools (31 of 35 at 85 tools)
        self.assertEqual(s_a["two_tool_pools"], 31)
        self.assertEqual(s_c["two_tool_pools"], 27)
        self.assertEqual(s_b["overlap_downtime_reduction_factor"], 9.0)

    def test_per_design_and_per_chip_amortization(self) -> None:
        base = self.report["baseline_budget"]
        self.assertEqual((base["paid_slots_per_run"], base["good_chips_5_wafer"], base["good_chips_10_wafer"]), (42, 73, 149))

        b360 = next(r for r in self.report["per_design_impact"] if r["strategy"] == "B" and r["runs_per_year"] == 360)
        c360 = next(r for r in self.report["per_design_impact"] if r["strategy"] == "C" and r["runs_per_year"] == 360)
        self.assertEqual(b360["paid_designs_per_year"], 15120)
        self.assertEqual([round(x) for x in b360["capital_per_design_usd"]], [20, 64])
        self.assertEqual([round(x) for x in b360["total_added_per_design_usd"]], [52, 149])
        self.assertEqual(b360["per_chip_5_wafer_usd"], [0.71, 2.05])
        self.assertEqual(b360["per_chip_10_wafer_usd"], [0.35, 1.00])
        self.assertLess(b360["total_added_per_design_usd"][0], c360["total_added_per_design_usd"][0])
        self.assertLess(b360["total_added_per_design_usd"][1], c360["total_added_per_design_usd"][1])

    def test_doc_tables_and_headlines_match_model_verbatim(self) -> None:
        # Required headings in docs/spare-parts.md
        for heading in (
            "# What the Spare Parts Would Cost",
            "## What we found",
            "## Which parts break for weeks",
            "## Donor machines vs. more working tools",
            "## Limits",
            "## Run it",
        ):
            self.assertIn(heading, self.doc)

        # Strategy comparison table rows
        for key in ("A", "B", "C"):
            s = self.report["strategies"][key]
            ex_open = "$0" if key == "A" else f"+{fmt_m(s['extra_capital_with_contingency_usd'], 1)}"
            ex_yr = "$0" if key == "A" else f"+{fmt_m(s['extra_annual_usd'], 2)}"
            d5 = f"{round(s['days_5_wafer']['mean'])} / {round(s['days_5_wafer']['p90'])} d"
            d10 = f"{round(s['days_10_wafer']['mean'])} / {round(s['days_10_wafer']['p90'])} d"
            self.assert_row_in_doc([s["name"], str(s["live_tools"]), str(s["donor_carcasses"]), ex_open, fmt_m(s["open_usd"], 0), ex_yr, d5, d10])

        # Chassis family rows + total
        ch = self.report["chassis"]
        for fam in ch["families"]:
            asis = fmt_k(fam["as_is_usd"]) if fam["donor_carcasses"] else "$0"
            land = fmt_k(fam["landed_usd"]) if fam["donor_carcasses"] else "$0"
            self.assert_row_in_doc([fam["family"], str(fam["live_tools"]), str(fam["donor_carcasses"]), asis, land])
        self.assert_row_in_doc(["Total standardized fleet", "85", "18", "$0.94–3.23M", "$1.30–4.04M"])

        # Subassembly pool rows + subtotal
        sub = self.report["subassemblies"]
        for item in sub["items"]:
            self.assert_row_in_doc([item["item"], str(item["qty"]), fmt_k(item["unit_usd"]), fmt_k(item["total_usd"]), item["basis"]])
        self.assert_row_in_doc(["Subassembly pool subtotal", "62", "$1.15–2.85M"])

        # Per-design rows
        for row in self.report["per_design_impact"]:
            label = f"Strategy {row['strategy']}, {row['runs_per_year']} runs/yr"
            tot_s = f"${row['total_added_per_design_usd'][0]:,.0f}–${row['total_added_per_design_usd'][1]:,.0f}"
            c5_s = f"${row['per_chip_5_wafer_usd'][0]:.2f}–${row['per_chip_5_wafer_usd'][1]:.2f}"
            c10_s = f"${row['per_chip_10_wafer_usd'][0]:.2f}–${row['per_chip_10_wafer_usd'][1]:.2f}"
            self.assert_row_in_doc([label, f"{row['paid_designs_per_year']:,}", tot_s, c5_s, c10_s])

        # Warehouse storage and 2-tool pool exposure headlines
        self.assertIn("4,510–5,885 sq ft", self.doc)
        self.assertIn("27 of the 35 separated pools", self.doc)

    def test_cli_json_flag(self) -> None:
        proc = subprocess.run(
            [sys.executable, str(DEFAULT_PATH.with_name("spare_parts.py")), "--json", "--reps", "2"],
            capture_output=True,
            text=True,
            check=True,
        )
        payload = json.loads(proc.stdout)
        for key in ("baseline_budget", "chassis", "subassemblies", "storage", "annual_replenishment", "strategies", "per_design_impact"):
            self.assertIn(key, payload)
        self.assertEqual(payload["chassis"]["live_tools"], 85)
        self.assertEqual(payload["chassis"]["donor_carcasses"], 18)


if __name__ == "__main__":
    unittest.main()

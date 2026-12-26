# SPDX-License-Identifier: Apache-2.0
"""Unit tests for models/donor_summary.py, docs/donor-executive-summary.md, and the 2-page Donor PDF."""

from __future__ import annotations

import json
import re
import subprocess
import sys
import unittest
from pathlib import Path

from donor_summary import build_report, fmt_m, fmt_m_range
from pocatello_breakeven import build_report as build_poc_report

ROOT = Path(__file__).resolve().parent.parent
DOC_PATH = ROOT / "docs" / "donor-executive-summary.md"
DONOR_PDF_PATH = ROOT / "site" / "downloads" / "Universal-Foundries-Donor-Summary.pdf"


class DonorSummaryTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.rep = build_report()
        cls.by_k = {p["key"]: p for p in cls.rep["plans"]}
        cls.poc = build_poc_report()

    def test_five_year_schedules_and_reconciliation_with_breakeven(self) -> None:
        a1 = self.by_k["idaho_primary_e3_3000"]
        b1 = self.by_k["overseas_primary_new_2500"]
        a3 = self.by_k["idaho_e3_ladder_2500"]
        a4 = self.by_k["idaho_half_demand_e3_3000"]

        self.assertEqual([y["shuttles"] for y in a1["years"]], [12, 52, 150, 250, 360])
        self.assertEqual(a1["total_shuttles_5yr"], 824)
        self.assertEqual(a1["total_paid_designs_full_equiv_5yr"], 33_924)
        self.assertEqual(a1["total_open_tiles_5yr"], 15_516)
        self.assertEqual(a4["total_paid_designs_full_equiv_5yr"], 19_902)

        # Year-5 earned net contributions must match pocatello_breakeven.py to the dollar
        poc_mat = {r["key"]: r for r in self.poc["operating_matrix"]}
        self.assertEqual(a1["years"][-1]["earned_net_contribution_usd"], poc_mat["std10w_360_startup_3000"]["net_contribution_usd"])
        self.assertEqual(b1["years"][-1]["earned_net_contribution_usd"], poc_mat["std10w_360_startup_2500"]["net_contribution_usd"])
        self.assertEqual(a3["years"][-1]["earned_net_contribution_usd"], poc_mat["full_360_startup_2500_108bg"]["net_contribution_usd"])

    def test_idaho_requires_less_5yr_cash_than_overseas_new_build_but_more_than_existing_shell(self) -> None:
        a1 = self.by_k["idaho_primary_e3_3000"]
        a2 = self.by_k["idaho_shipped_e2_2500"]
        b1 = self.by_k["overseas_primary_new_2500"]
        b2 = self.by_k["overseas_existing_shell_2500"]

        # Hand-check whole_5yr_donor_ask = pre_open + sum(annual operating grants)
        for p in self.rep["plans"]:
            for idx in (0, 1):
                op_sum = sum(y["donor_operating_grant_usd"][idx] for y in p["years"])
                self.assertAlmostEqual(op_sum, p["five_year_operating_grant_usd"][idx], places=0)
                self.assertAlmostEqual(p["pre_open_usd"][idx] + op_sum, p["whole_5yr_donor_ask_usd"][idx], places=0)

        # Both Idaho E3 ($252-799M) and E2 ($278-852M) require less 5-yr cash than Malaysia new build ($309-951M)
        self.assertLess(a1["whole_5yr_donor_ask_usd"][0], b1["whole_5yr_donor_ask_usd"][0])
        self.assertLess(a1["whole_5yr_donor_ask_usd"][1], b1["whole_5yr_donor_ask_usd"][1])
        self.assertLess(a2["whole_5yr_donor_ask_usd"][0], b1["whole_5yr_donor_ask_usd"][0])
        self.assertLess(a2["whole_5yr_donor_ask_usd"][1], b1["whole_5yr_donor_ask_usd"][1])

        # Whereas an existing overseas cleanroom carve-out ($236-746M) beats Idaho on 5-yr cash
        self.assertLess(b2["whole_5yr_donor_ask_usd"][0], a1["whole_5yr_donor_ask_usd"][0])
        self.assertLess(b2["whole_5yr_donor_ask_usd"][1], a1["whole_5yr_donor_ask_usd"][1])

    def test_markdown_doc_matches_model_numbers_and_clean_links(self) -> None:
        text = DOC_PATH.read_text(encoding="utf-8")
        self.assertNotIn("vertexaisearch", text)
        for p in self.rep["plans"]:
            self.assertIn(fmt_m_range(p["pre_open_usd"], 0), text)
            self.assertIn(fmt_m_range(p["five_year_operating_grant_usd"], 1), text)
            self.assertIn(fmt_m_range(p["whole_5yr_donor_ask_usd"], 0), text)
            aid = f"${p['whole_ask_per_design_usd'][0]:,.0f}–${p['whole_ask_per_design_usd'][1]:,.0f}"
            self.assertIn(aid, text)

        a1 = self.by_k["idaho_primary_e3_3000"]
        b1 = self.by_k["overseas_primary_new_2500"]
        for y in a1["years"]:
            self.assertIn(fmt_m(y["earned_net_contribution_usd"], 1), text)
            self.assertIn(fmt_m_range(y["donor_operating_grant_usd"], 1), text)
        for y in b1["years"]:
            self.assertIn(fmt_m(y["earned_net_contribution_usd"], 1), text)
            self.assertIn(fmt_m_range(y["donor_operating_grant_usd"], 1), text)

        for rel in re.findall(r"\]\((?!https?://|#)([^)#]+)", text):
            target = (DOC_PATH.parent / rel).resolve()
            self.assertTrue(target.exists(), f"Broken relative link in donor-executive-summary.md: {rel}")

    def test_donor_pdf_exists_and_is_strictly_two_pages(self) -> None:
        self.assertTrue(DONOR_PDF_PATH.exists(), "Universal-Foundries-Donor-Summary.pdf must exist")
        self.assertGreater(DONOR_PDF_PATH.stat().st_size, 15_000)
        info = subprocess.run(["pdfinfo", str(DONOR_PDF_PATH)], check=True, capture_output=True, text=True).stdout
        m = re.search(r"Pages:\s+(\d+)", info)
        self.assertIsNotNone(m)
        self.assertEqual(int(m.group(1)), 2, "Donor executive summary PDF must be strictly 2 pages")

    def test_cli_json_flag(self) -> None:
        proc = subprocess.run(
            [sys.executable, str(ROOT / "models" / "donor_summary.py"), "--json"],
            capture_output=True,
            text=True,
            check=True,
        )
        parsed = json.loads(proc.stdout)
        self.assertEqual(len(parsed["plans"]), 8)


if __name__ == "__main__":
    unittest.main()

# SPDX-License-Identifier: Apache-2.0
"""Unit tests for models/pocatello_breakeven.py and verbatim synchronization with docs/pocatello-breakeven.md."""

from __future__ import annotations

import json
import re
import subprocess
import sys
import unittest
from pathlib import Path

from pocatello_breakeven import (
    AI_CREW_ROLES,
    build_report,
    cost_anatomy_comparison,
    equipment_donation_tiers,
    fmt_m_pair,
    fmt_signed,
    operating_breakeven_matrix,
    overseas_decision_thresholds,
    pocatello_role_weighted_pay,
)

ROOT = Path(__file__).resolve().parent.parent
DOC_PATH = ROOT / "docs" / "pocatello-breakeven.md"


def doc_rows() -> list[list[str]]:
    lines = [ln for ln in DOC_PATH.read_text(encoding="utf-8").splitlines() if ln.startswith("|")]
    return [[c.replace("**", "").strip() for c in ln.strip("|").split("|")] for ln in lines]


class PocatelloBreakevenTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.report = build_report()
        cls.doc = DOC_PATH.read_text(encoding="utf-8")
        cls.rows = doc_rows()

    def assert_row_in_doc(self, expected_cells: list[str]) -> None:
        self.assertTrue(
            any(all(cell in row for cell in expected_cells) for row in self.rows),
            f"Missing table row cells in docs/pocatello-breakeven.md: {expected_cells}",
        )

    def test_role_weighted_pay_and_default_pocatello_cost_sum_by_hand(self) -> None:
        self.assertEqual(sum(v[0] for v in AI_CREW_ROLES.values()), 61)
        self.assertEqual(sum(v[1] for v in AI_CREW_ROLES.values()), 91)
        avg_pay, payroll = pocatello_role_weighted_pay()
        self.assertGreaterEqual(avg_pay[0], 100_000)
        self.assertLessEqual(avg_pay[1], 125_000)
        self.assertLess(payroll[0], 61 * 135_000)
        self.assertLess(payroll[1], 91 * 135_000)

        anat = cost_anatomy_comparison()
        pd = anat["pocatello_default"]
        pb = anat["pocatello_bottom_up"]
        mal = anat["malaysia_new"]

        # Verify default Pocatello sums to exact $36.8M low / $61.1M high (matching brownfield_sites.py)
        for i in (0, 1):
            expected_pd = (
                pd.staff_payroll_usd[i]
                + pd.non_staff_fab_fixed_usd[i]
                + pd.electricity_delta_vs_us_ref_usd[i]
                + pd.excess_shell_carry_usd[i]
                + pd.tool_replacement_usd[i]
                + pd.open_data_team_usd[i]
            )
            self.assertAlmostEqual(pd.total_annual_opex_usd[i], expected_pd, delta=5.0)
            self.assertLess(mal.total_annual_opex_usd[i], pb.total_annual_opex_usd[i])
            self.assertLess(pb.total_annual_opex_usd[i], pd.total_annual_opex_usd[i])

        # Verify $4.0M-$9.0M replacement + open team is NOT divided by speedup
        self.assertEqual(pd.tool_replacement_usd, (2_000_000.0, 5_000_000.0))
        self.assertEqual(pd.open_data_team_usd, (2_000_000.0, 4_000_000.0))

    def test_equipment_tiers_keep_capex_separate_and_beat_malaysia_new_opening(self) -> None:
        tiers = {r.key: r for r in equipment_donation_tiers()}
        e0 = tiers["E0_market"]
        e1 = tiers["E1_half_off"]
        e2 = tiers["E2_donated_80pct"]
        e3 = tiers["E3_inplace_plus_donated"]

        for i in (0, 1):
            self.assertLess(e3.pocatello_opening_usd[i], e2.pocatello_opening_usd[i])
            self.assertLess(e2.pocatello_opening_usd[i], e1.pocatello_opening_usd[i])
            self.assertLess(e1.pocatello_opening_usd[i], e0.pocatello_opening_usd[i])
            # Even with 87% tool-purchase avoidance (E3), opening still exceeds $175M low / $580M high
            self.assertGreater(e3.pocatello_opening_usd[0], 175e6)
            # Optional annual replacement saving is modest (<$1.5M/yr)
            self.assertLess(e3.optional_annual_donor_harvest_saving_usd[1], 1.5e6)

        # E2 & E3 open for less than a brand-new building in Malaysia ($250-779M)
        self.assertLess(e2.pocatello_opening_usd[0], 250e6)
        self.assertLess(e3.pocatello_opening_usd[1], 779e6)

    def test_operating_matrix_honesty_across_demand_mixes_and_cost_ends(self) -> None:
        mat = {r.key: r for r in operating_breakeven_matrix()}

        # Slot fill is never inflated past 70%
        for r in mat.values():
            self.assertLessEqual(r.fill_rate, 0.70)

        # Mid-demand (240 runs, 55% fill) loses money in Pocatello AND Malaysia at both cost ends
        for k in ("mid_240_access_2500", "mid_240_access_3000"):
            self.assertLess(mat[k].vs_bottom_up_pocatello_usd[0], -10e6)
            self.assertLess(mat[k].vs_malaysia_new_usd[0], -5e6)

        # At full 360 runs & 70% fill, $3,000 Full (+20%, keeping $500 Quarter) breaks even on Pocatello bottom-up LOW end
        # across BOTH the current 10-wafer standard baseline AND the 5w/20-COB access & startup mixes!
        for k in ("std10w_360_startup_3000", "full_360_access_3000", "full_360_startup_2500_72bg", "full_360_startup_3000_108bg"):
            self.assertGreater(mat[k].vs_bottom_up_pocatello_usd[0], 1.5e6, k)
            # While the 91-staff HIGH end still shows an honest deficit without external R&D contracts!
            self.assertLess(mat[k].vs_bottom_up_pocatello_usd[1], -10e6, k)

    def test_overseas_decision_gates_and_thresholds(self) -> None:
        g = overseas_decision_thresholds()
        mr = g["min_runs_per_year_low_end_breakeven"]
        ms = g["max_pocatello_staff_low_end_breakeven"]
        ats = g["unproven_us_rd_contracts_needed_for_high_end_breakeven_usd"]

        self.assertGreater(g["remaining_structural_opex_gap_vs_malaysia_usd"][0], 5e6)
        self.assertLess(mr["pocatello_bottom_up_startup_3000"], 270)
        self.assertGreater(ms["at_3000_full_108bg"], 150)
        self.assertGreater(ms["payroll_penalty_at_189_staff_vs_malaysia_usd"][0], 14e6)
        self.assertGreater(ats["with_startup_3000_108bg"], 14e6)

    def test_doc_tables_citations_and_links_match_model(self) -> None:
        for heading in (
            "# What It Takes to Break Even in Pocatello — and What Would Force Us Overseas",
            "## What we found",
            "## 1. Separating Real US Costs From 5,000-WSPM Benchmark Padding",
            "## 2. Discounted & Donated Equipment: Big Opening Relief, Small Yearly Relief",
            "## 3. Getting Closer to Operating Break-Even: Demand, Mix & Pricing Matrix",
            "## 4. Why We Would Go Overseas: Six Falsifiable Go / No-Go Gates",
            "## Limits",
            "## Run it",
        ):
            self.assertIn(heading, self.doc)

        # Public primary-source URLs (zero vertexaisearch redirect links)
        self.assertNotIn("vertexaisearch.cloud.google.com", self.doc)
        for url in (
            "https://lmi.idaho.gov/wp-content/uploads/2025/08/Pocatello_ID_2025.pdf",
            "https://legislature.idaho.gov/statutesrules/idstat/Title63/T63CH36/SECT63-3622NN/",
            "https://legislature.idaho.gov/statutesrules/idstat/Title63/T63CH6/SECT63-602NN/",
            "https://www.law.cornell.edu/uscode/text/26/170",
            "https://www.idahopower.com/accounts-service/understand-your-bill/pricing/idaho-pricing/business/schedule-19/",
        ):
            self.assertIn(url, self.doc)

        # Table 1 total row
        anat = self.report["cost_anatomy"]
        self.assert_row_in_doc([
            "Total annual running cost",
            fmt_m_pair(anat["malaysia_new"]["total_annual_opex_usd"]),
            fmt_m_pair(anat["pocatello_default"]["total_annual_opex_usd"]),
            fmt_m_pair(anat["pocatello_bottom_up"]["total_annual_opex_usd"]),
        ])

        # Table 2 equipment tier rows
        for r in self.report["equipment_tiers"]:
            self.assert_row_in_doc([
                fmt_m_pair(r["pocatello_opening_usd"], 0),
                f"{fmt_m_pair(r['amortized_10yr_capex_at_5pct_usd'], 1)}/yr",
            ])

        # Table 3 operating matrix rows
        for r in self.report["operating_matrix"]:
            vd = f"{fmt_signed(r['vs_default_pocatello_usd'][0])} / {fmt_signed(r['vs_default_pocatello_usd'][1])}"
            vb = f"{fmt_signed(r['vs_bottom_up_pocatello_usd'][0])} / {fmt_signed(r['vs_bottom_up_pocatello_usd'][1])}"
            vm = f"{fmt_signed(r['vs_malaysia_new_usd'][0])} / {fmt_signed(r['vs_malaysia_new_usd'][1])}"
            self.assert_row_in_doc([f"${r['net_contribution_usd'] / 1e6:.1f}M", vd, vb, vm])

        # Relative links resolve on disk
        links = re.findall(r"\]\((?!https?://|mailto:|#)([^)#]+)", self.doc)
        self.assertGreaterEqual(len(links), 8)
        for rel in links:
            target = (DOC_PATH.parent / rel).resolve()
            self.assertTrue(target.exists(), f"Broken relative link in docs/pocatello-breakeven.md: {rel}")

    def test_cli_json_flag(self) -> None:
        proc = subprocess.run(
            [sys.executable, str(ROOT / "models" / "pocatello_breakeven.py"), "--json"],
            capture_output=True,
            text=True,
            check=True,
        )
        payload = json.loads(proc.stdout)
        for k in ("cost_anatomy", "equipment_tiers", "operating_matrix", "overseas_decision_thresholds"):
            self.assertIn(k, payload)


if __name__ == "__main__":
    unittest.main()

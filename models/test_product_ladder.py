# SPDX-License-Identifier: Apache-2.0
"""Tests for models/product_ladder.py and verbatim synchronization with docs/product-ladder.md."""

from __future__ import annotations

import json
import re
import subprocess
import sys
import unittest
from pathlib import Path

from product_ladder import (
    CUSTOMER_TILES,
    MIN_EXPERIMENT_SLOTS,
    SLX_MAX_PLATES_24X7,
    build_report,
    evaluate_fab_profitability,
    fab_cost_baselines,
    fmt_signed_m,
    infill_economics,
    new_plates_33v,
    production_cassette_economics,
    prototype_options,
    simulate_mixed_line,
)

ROOT = Path(__file__).resolve().parent.parent
DOC_PATH = ROOT / "docs" / "product-ladder.md"


def doc_rows() -> list[list[str]]:
    lines = [ln for ln in DOC_PATH.read_text(encoding="utf-8").splitlines() if ln.startswith("|")]
    return [[c.replace("**", "").strip() for c in ln.strip("|").split("|")] for ln in lines]


class ProductLadderTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.report = build_report(sim={"reps": 4, "years": 1.2})
        cls.doc = DOC_PATH.read_text(encoding="utf-8")
        cls.rows = doc_rows()

    def assert_row_in_doc(self, expected_cells: list[str]) -> None:
        self.assertTrue(
            any(all(cell in row for cell in expected_cells) for row in self.rows),
            f"Missing table row cells in docs/product-ladder.md: {expected_cells}",
        )

    def test_rung1_5w_20cob_beats_10w_on_prober_hours_and_margin(self) -> None:
        protos = {r.key: r for r in prototype_options()}
        p5_full = protos["5w_full_20cob"]
        p5_half = protos["5w_half_20cob"]
        p5_quad = protos["5w_quarter_20cob"]
        p10_bare = protos["10w_full_all_bare"]
        p10_cob = protos["10w_full_all_cob"]

        # 5 wafers provide >3.5x KGD headroom for 20 COB modules on Full and >5x on Quarter
        self.assertEqual(p5_full.delivered_units, 20)
        self.assertGreaterEqual(p5_full.available_kgd, 75)
        self.assertGreaterEqual(p5_quad.available_kgd, 110)

        # Smart KGD probing cuts prober hours/run >7x vs 10w full-wafer probing (2.5 h vs 18.2 h)
        self.assertLess(p5_full.prober_hours_per_run, 3.0)
        self.assertGreater(p10_bare.prober_hours_per_run, 17.5)
        self.assertLess(p5_full.prober_hours_per_run * 7, p10_bare.prober_hours_per_run)

        # Direct cost of 5w 20-COB ($761) is slightly below 10w 149-bare ($768) and $285 below 10w 146-COB ($1,046)
        self.assertEqual(round(p5_full.direct_cost_usd), 761)
        self.assertEqual(round(p5_half.direct_cost_usd), 531)
        self.assertEqual(round(p5_quad.direct_cost_usd), 416)
        self.assertLess(p5_full.direct_cost_usd, p10_bare.direct_cost_usd)
        self.assertGreater(p5_full.contribution_per_design_usd, p10_cob.contribution_per_design_usd + 250)

        # Quarter tile stays direct-cost-positive at $500, and Small 40x slice stays direct-cost-positive at $100
        self.assertGreater(p5_quad.contribution_per_design_usd, 75.0)
        self.assertGreater(protos["5w_small_40x_1cob"].contribution_per_design_usd, 0.0)

    def test_rung2_infill_covers_1000_chip_bridge_with_zero_nre(self) -> None:
        inf = {r.tier: r for r in infill_economics(5)}
        # Quarter & Half tiles fit 1,000 chips inside <=5 full-tile slots (1 single daily shuttle at 70% fill = 12 infill slots)
        self.assertLess(inf["quarter"].full_slots_for_1000_chips_mature, 2.5)
        self.assertLess(inf["half"].full_slots_for_1000_chips_mature, 5.0)
        self.assertLess(inf["full"].full_slots_for_1000_chips_mature, 10.0)

        # Sub-tile packing increases net contribution per unsold full-tile slot from Full -> Half -> Quarter
        self.assertLess(
            inf["full"].net_contribution_per_full_slot_mature_usd,
            inf["half"].net_contribution_per_full_slot_mature_usd,
        )
        self.assertLess(
            inf["half"].net_contribution_per_full_slot_mature_usd,
            inf["quarter"].net_contribution_per_full_slot_mature_usd,
        )
        for row in inf.values():
            self.assertLess(row.direct_per_chip_mature_usd, row.price_per_chip_usd)
            self.assertLess(row.elastic_10w_extra_cost_per_chip_mature_usd, 2.0)

    def test_rungs_3_and_4_cassettes_and_single_slx_plate_budget(self) -> None:
        n_plates, slx_usd = new_plates_33v()
        self.assertEqual(n_plates, 18)
        self.assertAlmostEqual(slx_usd, 8280.0, places=2)

        spare_plates = SLX_MAX_PLATES_24X7 - 360 * n_plates
        self.assertEqual(spare_plates, 1020)
        self.assertEqual(spare_plates // n_plates, 56)

        cassettes = production_cassette_economics(25)
        sh_full = next(r for r in cassettes if r.rung.startswith("Rung 3") and r.tier == "full")
        ded_first = next(r for r in cassettes if r.rung == "Rung 4: Dedicated 25w first run" and r.tier == "full")
        ded_reord = next(r for r in cassettes if r.rung == "Rung 4: Dedicated 25w re-order" and r.tier == "full")
        bare_q = next(r for r in cassettes if r.tier == "quarter_bare")

        self.assertEqual(sh_full.mask_nre_per_customer_usd, 2070.0)
        self.assertEqual(ded_reord.mask_nre_per_customer_usd, 0.0)
        self.assertLess(ded_reord.direct_per_chip_mature_usd, ded_first.direct_per_chip_mature_usd)
        self.assertLess(bare_q.direct_per_chip_mature_usd, 0.30)
        self.assertGreater(bare_q.delivered_chips_per_customer_mature, 140_000)

    def test_mixed_queue_keeps_priority_5w_prototypes_fast(self) -> None:
        q = {row["bg_25w_cassettes_per_year"]: row for row in self.report["mixed_queue_turnaround"]}
        # Priority 5w prototypes stay <= 30.8d bare at 48 bg cassettes/yr and lose < 3.5d even at 108 bg cassettes/yr
        self.assertLessEqual(q[0]["proto_5w_bare_days"]["p90"], 30.5)
        self.assertLessEqual(q[48]["proto_5w_bare_days"]["p90"], 31.2)
        self.assertLess(
            q[108]["proto_5w_bare_days"]["mean"] - q[0]["proto_5w_bare_days"]["mean"],
            3.0,
        )
        # Background 25w cassettes wait behind 5w priority runs
        self.assertGreater(
            q[48]["bg_25w_packaged_days"]["mean"],
            q[48]["proto_5w_20cob_smart_days"]["mean"] + 10.0,
        )
        self.assertTrue(q[108]["fits_one_slx_half_reorders"])
        self.assertFalse(q[144]["fits_one_slx_half_reorders"])

    def test_fab_profitability_stages_and_break_even(self) -> None:
        baselines, scenarios = evaluate_fab_profitability()
        by_key = {s.key: s for s in scenarios}

        # Every full-cadence 360-run scenario reserves 360 * 6 = 2,160 open experiment full-tile slots/yr
        for k in ("steady_360_proto_only", "steady_360_access_ladder", "steady_360_startup_ladder", "steady_360_max_single_slx"):
            s = by_key[k]
            self.assertEqual(s.open_experiment_full_slots_per_year, 360 * MIN_EXPERIMENT_SLOTS)
            self.assertAlmostEqual(s.paid_full_slot_equiv_per_year, 360 * CUSTOMER_TILES * 0.70)
            self.assertTrue(s.within_single_slx_writer, k)

        # Adding the production bridge lifts net contribution strictly above prototypes-only
        s3a = by_key["steady_360_proto_only"]
        s3b = by_key["steady_360_access_ladder"]
        s3c = by_key["steady_360_startup_ladder"]
        s3d = by_key["steady_360_max_single_slx"]
        self.assertEqual(s3a.production_contribution_usd, 0.0)
        self.assertGreater(s3b.total_net_contribution_usd - s3a.total_net_contribution_usd, 3_000_000)

        # Stage 3b breaks even on SE Asia with AI low end; Stage 3c breaks even on SE Asia today low end;
        # Pocatello with AI stays about $5M a year short even in Stage 3d.
        self.assertGreater(s3b.surplus_or_gap_vs_baselines_usd["sea_with_ai"][0], 2_000_000)
        self.assertGreater(s3c.surplus_or_gap_vs_baselines_usd["sea_today"][0], 2_000_000)
        self.assertLess(s3d.surplus_or_gap_vs_baselines_usd["pocatello_with_ai"][0], 0.0)

        # High-end fab costs still show honest deficits (no fake universal profit claim)
        self.assertLess(s3d.surplus_or_gap_vs_baselines_usd["pocatello_with_ai"][1], -15_000_000)
        self.assertEqual([round(x / 1e6, 1) for x in baselines["sea_with_ai"]], [21.7, 43.2])

    def test_doc_tables_and_links_match_model(self) -> None:
        for heading in (
            "# From Twenty Prototype Modules to Production: A Four-Rung Product Ladder",
            "## What we found",
            "## The four rungs at a glance",
            "## Rung 1: Why 5 wafers + 20 castellated COB modules is the right prototype unit",
            "## Rung 2: Daily 5-wafer shuttle infill (`100 – 2,500` chips, $0 NRE)",
            "## Rungs 3 & 4: Background 25-wafer production cassettes (`2,500 – 145,000` chips)",
            "## What the product ladder does to fab profitability and yearly support",
            "## Limits",
            "## Run it",
        ):
            self.assertIn(heading, self.doc)

        # Rung 1 rows
        for r in prototype_options():
            self.assert_row_in_doc([
                str(r.wafers),
                str(r.delivered_units),
                str(r.available_kgd),
                f"{r.prober_hours_per_run:.1f} h",
                f"${r.direct_cost_usd:,.0f}",
                f"${r.price_usd:,.0f}",
                f"+${r.contribution_per_full_slot_usd:,.0f}",
            ])

        # Rung 2 rows
        for r in infill_economics(5):
            self.assert_row_in_doc([
                f"`{r.copies_per_full_slot}×`",
                f"{r.chips_per_full_slot_early} → {r.chips_per_full_slot_mature}",
                f"${r.direct_per_chip_early_usd:.2f} → ${r.direct_per_chip_mature_usd:.2f}",
                f"${r.price_per_chip_usd:.2f}",
                f"+${r.net_contribution_per_full_slot_early_usd:,.0f} → +${r.net_contribution_per_full_slot_mature_usd:,.0f}",
            ])

        # Rungs 3 & 4 rows
        for r in production_cassette_economics(25):
            self.assert_row_in_doc([
                f"${r.direct_per_chip_mature_usd:.2f}",
                f"${r.price_per_chip_usd:.2f}",
                f"${r.customer_order_total_mature_usd:,.0f}",
                f"+${r.fab_contribution_per_cassette_mature_usd:,.0f}",
            ])

        # Profitability rows
        _, scenarios = evaluate_fab_profitability()
        for s in scenarios:
            sv = s.surplus_or_gap_vs_baselines_usd
            self.assert_row_in_doc([
                f"${s.total_revenue_usd / 1e6:.1f}M",
                f"${s.proto_contribution_usd / 1e6:.1f}M",
                f"${s.production_contribution_usd / 1e6:.1f}M",
                f"${s.total_net_contribution_usd / 1e6:.1f}M",
                f"{fmt_signed_m(sv['sea_with_ai'][0])} / {fmt_signed_m(sv['sea_with_ai'][1])}",
                f"{fmt_signed_m(sv['sea_today'][0])} / {fmt_signed_m(sv['sea_today'][1])}",
                f"{fmt_signed_m(sv['pocatello_with_ai'][0])} / {fmt_signed_m(sv['pocatello_with_ai'][1])}",
            ])

        # Relative links resolve on disk
        links = re.findall(r"\]\((?!https?://|mailto:|#)([^)#]+)", self.doc)
        self.assertGreaterEqual(len(links), 8)
        for rel in links:
            target = (DOC_PATH.parent / rel).resolve()
            self.assertTrue(target.exists(), f"Broken relative link in docs/product-ladder.md: {rel}")

    def test_cli_json_flag(self) -> None:
        proc = subprocess.run(
            [sys.executable, str(ROOT / "models" / "product_ladder.py"), "--json", "--reps", "2"],
            capture_output=True,
            text=True,
            check=True,
        )
        payload = json.loads(proc.stdout)
        for k in ("slx_budget", "rung1_prototypes", "rung2_daily_infill", "rung3_and_4_cassettes", "mixed_queue_turnaround", "fab_profitability_scenarios"):
            self.assertIn(k, payload)
        self.assertEqual(payload["slx_budget"]["max_new_prod_reticles_on_one_slx"], 56)


if __name__ == "__main__":
    unittest.main()

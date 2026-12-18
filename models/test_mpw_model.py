# SPDX-License-Identifier: Apache-2.0
"""Unit tests for the standardized-tile MPW model."""

from __future__ import annotations

import json
import subprocess
import sys
import unittest
from pathlib import Path

from mpw_model import (
    DEFAULT_MPW_ASSUMPTIONS_PATH,
    compute_geometry,
    evaluate_scale,
    evaluate_shuttle,
)


class MpwModelTests(unittest.TestCase):
    def setUp(self) -> None:
        self.data = json.loads(DEFAULT_MPW_ASSUMPTIONS_PATH.read_text(encoding="utf-8"))

    def test_geometry_packing_and_yield(self) -> None:
        g = compute_geometry(self.data["reticle_and_tile"])
        self.assertEqual(g.total_tiles_per_reticle, 30)
        self.assertEqual(g.allocatable_tiles, 28)
        self.assertEqual(g.gross_dies_per_tile_per_shuttle, 504)
        self.assertEqual(g.good_dies_per_tile_per_shuttle, 403)

    def test_inhouse_mask_writer_beats_external_mask_shops(self) -> None:
        ext_full = evaluate_shuttle(self.data, "external_full")
        ext_mlm = evaluate_shuttle(self.data, "external_mlm")
        inhouse = evaluate_shuttle(self.data, "inhouse_mask_writer")

        self.assertLess(ext_full.shuttle_contribution_usd, ext_mlm.shuttle_contribution_usd)
        self.assertLess(ext_mlm.shuttle_contribution_usd, inhouse.shuttle_contribution_usd)
        self.assertLess(inhouse.breakeven_paid_tiles, ext_mlm.breakeven_paid_tiles)

    def test_unsold_tiles_become_self_improvement_experiments(self) -> None:
        low_fill = evaluate_shuttle(self.data, "inhouse_mask_writer", paid_fill_rate_override=0.25)
        high_fill = evaluate_shuttle(self.data, "inhouse_mask_writer", paid_fill_rate_override=0.90)
        self.assertEqual(low_fill.paid_tiles + low_fill.experiment_tiles, 30)
        self.assertEqual(high_fill.paid_tiles + high_fill.experiment_tiles, 30)
        self.assertGreater(low_fill.experiment_tiles, high_fill.experiment_tiles)
        self.assertGreater(high_fill.shuttle_contribution_usd, low_fill.shuttle_contribution_usd)

    def test_scale_monotonic_and_wspm_conservation(self) -> None:
        s52 = evaluate_scale(self.data, 52)
        s250 = evaluate_scale(self.data, 250)
        self.assertGreater(s250.total_revenue_usd, s52.total_revenue_usd)
        self.assertGreater(
            s250.total_contribution_before_fab_fixed_usd,
            s52.total_contribution_before_fab_fixed_usd,
        )
        self.assertAlmostEqual(
            s250.total_wspm_consumed,
            (s250.mpw_wafers_per_year + s250.graduation_wafers_per_year) / 12.0,
            places=6,
        )

    def test_cli_runs_cleanly(self) -> None:
        script = Path(__file__).with_name("mpw_model.py")
        for extra in ([], ["--scale"], ["--json"]):
            proc = subprocess.run(
                [sys.executable, str(script), *extra],
                capture_output=True,
                text=True,
                check=True,
            )
            if extra == ["--json"]:
                parsed = json.loads(proc.stdout)
                self.assertEqual(len(parsed["shuttle_strategies"]), 3)
                self.assertEqual(len(parsed["scale_ramp"]), 6)


if __name__ == "__main__":
    unittest.main()

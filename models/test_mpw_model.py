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
    kgd_yield_sensitivity,
    mask_tco_per_plate,
)


class MpwModelTests(unittest.TestCase):
    def setUp(self) -> None:
        self.data = json.loads(DEFAULT_MPW_ASSUMPTIONS_PATH.read_text(encoding="utf-8"))

    def test_geometry_packing_and_yield(self) -> None:
        g = compute_geometry(self.data["reticle_and_tile"])
        self.assertEqual(g.total_tiles_per_reticle, 63)
        self.assertEqual(g.allocatable_tiles, 60)
        self.assertEqual(g.gross_dies_per_tile_per_shuttle, 650)
        self.assertEqual(g.good_dies_per_tile_per_shuttle, 325)

    def test_geometry_and_slot_cost_match_cost_per_die_model(self) -> None:
        """mpw_model, cost_per_die and gtm_ladder must describe the same 63-tile shuttle."""
        from cost_per_die import CostConfig, compute_cost_per_die
        from gtm_ladder import GtmConfig

        g = compute_geometry(self.data["reticle_and_tile"])
        cfg, gtm = CostConfig(), GtmConfig()
        self.assertEqual(g.total_tiles_per_reticle, cfg.total_tiles_per_reticle)
        self.assertEqual(g.total_tiles_per_reticle, gtm.tiles_per_reticle)
        self.assertEqual(g.reserved_pcm_tiles, cfg.pcm_tiles)
        self.assertEqual(g.reserved_pcm_tiles, gtm.pcm_tiles)
        shots = self.data["reticle_and_tile"]["reticle_shots_per_200mm_wafer"]
        self.assertEqual(shots, cfg.shots_per_200mm_wafer)
        self.assertEqual(shots, gtm.shots_per_wafer)

        shuttle = evaluate_shuttle(self.data, "inhouse_mask_writer")
        slot = compute_cost_per_die(order_qty_chips=100, raw_yield=0.50)
        self.assertEqual(shuttle.paid_tiles, slot.paid_tiles_per_shuttle)
        self.assertEqual(shuttle.experiment_tiles, slot.exp_tiles_per_shuttle)
        per_paid_tile = shuttle.total_direct_cost_usd / shuttle.paid_tiles
        self.assertAlmostEqual(per_paid_tile, slot.slot_direct_total_usd, delta=0.02 * slot.slot_direct_total_usd)

    def test_inhouse_mask_writer_beats_external_mask_shops(self) -> None:
        ext_full = evaluate_shuttle(self.data, "external_full")
        ext_mlm = evaluate_shuttle(self.data, "external_mlm")
        inhouse = evaluate_shuttle(self.data, "inhouse_mask_writer")

        for r in (ext_full, ext_mlm):
            self.assertLess(r.shuttle_contribution_usd, inhouse.shuttle_contribution_usd)
            self.assertLess(inhouse.mask_cost_usd / inhouse.paid_tiles, r.mask_cost_usd / r.paid_tiles)

    def test_shared_plate_gives_each_layer_a_quarter_of_the_field(self) -> None:
        full = compute_geometry(self.data["reticle_and_tile"])
        mlm = compute_geometry(self.data["reticle_and_tile"], layers_per_plate=4)
        self.assertEqual(mlm.total_tiles_per_reticle, 14)  # 4 strips of 7 x 2 beat 4 quadrants of 3 x 4
        self.assertLessEqual(mlm.total_tiles_per_reticle * 4, full.total_tiles_per_reticle)

    def test_unsold_tiles_become_self_improvement_experiments(self) -> None:
        low_fill = evaluate_shuttle(self.data, "inhouse_mask_writer", paid_fill_rate_override=0.25)
        high_fill = evaluate_shuttle(self.data, "inhouse_mask_writer", paid_fill_rate_override=0.90)
        self.assertEqual(low_fill.paid_tiles + low_fill.experiment_tiles, 63)
        self.assertEqual(high_fill.paid_tiles + high_fill.experiment_tiles, 63)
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

    def test_mask_tco_crossover_patterns(self) -> None:
        low = mask_tco_per_plate(self.data, 364)
        mid = mask_tco_per_plate(self.data, 1750)
        high = mask_tco_per_plate(self.data, 6250)
        # Merchant wins cleanly at low volume (<400 plates/yr)
        self.assertLess(low["merchant_180_rush"], low["used_alta_per_plate"])
        self.assertLess(low["merchant_180_rush"], low["new_slx_per_plate"])
        # 1-shift SLX ties/beats 24/7 ALTA by 1,750 plates/yr and beats merchant rush
        self.assertLess(mid["new_slx_per_plate"], mid["merchant_180_rush"])
        self.assertLessEqual(mid["new_slx_per_plate"], mid["used_alta_per_plate"])
        # High volume: single SLX beats multi-ALTA and standard merchant
        self.assertLess(high["new_slx_per_plate"], high["used_alta_per_plate"])
        self.assertLess(high["new_slx_per_plate"], high["merchant_180_std"])

    def test_kgd_yield_tolerance_fulfills_long_tail_orders(self) -> None:
        rows = kgd_yield_sensitivity(self.data["reticle_and_tile"], delivered_kgd_target=50)
        by_y = {r["yield_rate"]: r for r in rows}
        # At 10% yield, one full 25-wafer cassette still covers a 50-die KGD order
        self.assertGreaterEqual(by_y[0.10]["good_dies_one_cassette"], 50)
        # At 5% yield it takes a 2-cassette (50-wafer) batch
        self.assertLess(by_y[0.05]["good_dies_one_cassette"], 50)
        self.assertGreaterEqual(by_y[0.05]["good_dies_two_cassettes"], 50)
        self.assertGreater(by_y[0.80]["good_dies_one_cassette"], by_y[0.10]["good_dies_one_cassette"])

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

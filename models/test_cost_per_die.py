# SPDX-License-Identifier: Apache-2.0
"""Unit tests for the complete QFN-48 cost-per-die model."""

from __future__ import annotations

import json
import subprocess
import sys
import unittest
from pathlib import Path

from cost_per_die import CostConfig, STEPPER_22X22_OVERRIDES, all_good_chips, compute_cost_per_die


class CostPerDieTests(unittest.TestCase):
    def test_cost_bucket_sum_identity(self) -> None:
        b = compute_cost_per_die(50, 0.50, 250)
        total = (
            b.slot_masks_and_mdp_usd
            + b.slot_wafer_fab_usd
            + b.slot_exp_subsidy_usd
            + b.slot_probe_and_saw_usd
            + b.slot_qfn_packaging_and_ship_usd
        )
        self.assertAlmostEqual(b.slot_direct_total_usd, total, places=6)
        self.assertAlmostEqual(b.direct_cost_per_die_usd, total / 50.0, places=6)

    def test_higher_order_qty_reduces_cost_per_die(self) -> None:
        b25 = compute_cost_per_die(25, 0.50, 250)
        b100 = compute_cost_per_die(100, 0.50, 250)
        b250 = compute_cost_per_die(250, 0.50, 250)
        self.assertGreater(b25.direct_cost_per_die_usd, b100.direct_cost_per_die_usd)
        self.assertGreater(b100.direct_cost_per_die_usd, b250.direct_cost_per_die_usd)
        self.assertGreater(b25.loaded_per_die_hybrid_anchor_usd, b250.loaded_per_die_hybrid_anchor_usd)

    def test_very_low_yield_triggers_second_cassette(self) -> None:
        # 100 chips needs 106 KGD (95% pack yield); at 10% raw yield on 650 raw dies = 65 KGD -> 2 cassettes!
        low = compute_cost_per_die(100, 0.10, 250)
        mid = compute_cost_per_die(100, 0.35, 250)
        self.assertEqual(low.cassettes_needed, 2)
        self.assertEqual(mid.cassettes_needed, 1)
        self.assertGreater(low.direct_cost_per_die_usd, mid.direct_cost_per_die_usd)

    def test_stepper_fleet_yields_more_kgd_per_cassette(self) -> None:
        sc = compute_cost_per_die(100, 0.20, 250, CostConfig())
        st = compute_cost_per_die(100, 0.20, 250, CostConfig(**STEPPER_22X22_OVERRIDES))
        self.assertGreater(st.available_kgd_per_tile, sc.available_kgd_per_tile)

    def test_default_options_reproduce_v1_baseline(self) -> None:
        b = compute_cost_per_die(100, 0.50, 250)
        self.assertEqual((b.fulfillment, b.foundry_test, b.units_shipped), ("qfn48", True, 100))
        self.assertAlmostEqual(b.direct_cost_per_die_usd, 11.90, places=2)

    def test_untested_order_ships_extra_parts(self) -> None:
        b = compute_cost_per_die(1000, 0.50, 250, fulfillment="bare_die", foundry_test=False)
        self.assertEqual(b.units_shipped, 2000)
        with self.assertRaises(ValueError):
            compute_cost_per_die(1000, 0.50, 250, fulfillment="dip40")

    def test_skipping_test_only_pays_at_high_yield_for_qfn(self) -> None:
        # Packaging dead dies costs more than probing them out until yield is high.
        def direct(y: float, tested: bool) -> float:
            return compute_cost_per_die(1000, y, 250, foundry_test=tested).direct_cost_per_die_usd

        self.assertLess(direct(0.50, True), direct(0.50, False))
        self.assertGreater(direct(0.90, True), direct(0.90, False))

    def test_bare_die_and_wlcsp_undercut_qfn(self) -> None:
        qfn = compute_cost_per_die(1000, 0.90, 250).direct_cost_per_die_usd
        for option in ("bare_die", "wlcsp"):
            alt = compute_cost_per_die(1000, 0.90, 250, fulfillment=option).direct_cost_per_die_usd
            self.assertLess(alt, qfn)

    def test_quarter_tile_quadruples_slots_and_cuts_slot_cost(self) -> None:
        full = compute_cost_per_die(100, 0.90, 250, fulfillment="cob_module")
        quarter = compute_cost_per_die(100, 0.90, 250, fulfillment="cob_module", tile_fraction=0.25)
        self.assertEqual(quarter.paid_tiles_per_shuttle, 4 * full.paid_tiles_per_shuttle)
        self.assertAlmostEqual(quarter.slot_wafer_fab_usd, full.slot_wafer_fab_usd / 4, places=6)
        self.assertLess(quarter.direct_cost_per_die_usd, full.direct_cost_per_die_usd)
        with self.assertRaises(ValueError):
            compute_cost_per_die(100, 0.90, 250, tile_fraction=0.3)

    def test_shipping_every_good_chip_from_fifty_wafers(self) -> None:
        small, large = all_good_chips(0.80, 25), all_good_chips(0.80, 50)
        for b in (small, large):
            self.assertEqual(b.cassettes_needed, 1)
        self.assertEqual(large.wafers_run, 50)
        self.assertAlmostEqual(large.order_qty_chips / small.order_qty_chips, 2, places=1)
        self.assertLess(2500 / large.order_qty_chips, 2.50)
        self.assertLess(large.slot_direct_total_usd - small.slot_direct_total_usd, 400)

    def test_cli_runs_cleanly(self) -> None:
        script = Path(__file__).with_name("cost_per_die.py")
        for extra in ([], ["--fleet", "stepper"], ["--json"]):
            proc = subprocess.run(
                [sys.executable, str(script), *extra],
                capture_output=True,
                text=True,
                check=True,
            )
            if extra == ["--json"]:
                parsed = json.loads(proc.stdout)
                self.assertEqual(len(parsed), 6)


if __name__ == "__main__":
    unittest.main()

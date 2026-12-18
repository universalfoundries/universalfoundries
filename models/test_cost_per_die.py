# SPDX-License-Identifier: Apache-2.0
"""Unit tests for the complete QFN-48 cost-per-die model."""

from __future__ import annotations

import json
import subprocess
import sys
import unittest
from pathlib import Path

from cost_per_die import CostConfig, STEPPER_22X22_OVERRIDES, compute_cost_per_die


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

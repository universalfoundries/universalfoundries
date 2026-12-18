# SPDX-License-Identifier: Apache-2.0
"""Unit tests for the Go-To-Market small-volume production ladder model."""

from __future__ import annotations

import json
import subprocess
import sys
import unittest
from pathlib import Path

from gtm_ladder import evaluate_gtm_ladder, trickle_fill_foundry_impact


class GtmLadderTests(unittest.TestCase):
    def test_all_four_gtm_tiers_fit_100_dollar_bom(self) -> None:
        tiers = evaluate_gtm_ladder(target_chips=10_000, raw_yield=0.50, bom_usd=100.0)
        self.assertEqual(len(tiers), 4)
        for t in tiers:
            self.assertLess(t.direct_per_chip_usd, 4.50)
            self.assertLess(t.bom_share_pct_at_100_bom, 6.0)
            self.assertGreater(t.foundry_gross_profit_usd, 0)

    def test_trickle_fill_has_lowest_marginal_cost_and_zero_extra_cassettes(self) -> None:
        tiers = {t.tier_key: t for t in evaluate_gtm_ladder(10_000, 0.50)}
        t2 = tiers["trickle_fill"]
        t4a = tiers["dedicated_first_run"]
        t4b = tiers["dedicated_reorder_full_cassette"]
        self.assertEqual(t2.cassettes_used, 0)
        self.assertLess(t2.direct_per_chip_usd, 1.60)
        self.assertLess(t4b.direct_per_chip_usd, t4a.direct_per_chip_usd)

    def test_trickle_fill_preserves_rd_slots_and_adds_profit(self) -> None:
        imp = trickle_fill_foundry_impact(shuttles_per_year=250, trickle_slots_per_shuttle=10, raw_yield=0.50)
        self.assertGreaterEqual(imp["remaining_rd_slots_per_shuttle"], 10)
        self.assertGreater(imp["annual_packaged_chips"], 700_000)
        self.assertGreater(imp["annual_incremental_profit_usd"], 1_500_000)

    def test_cli_runs_cleanly(self) -> None:
        script = Path(__file__).with_name("gtm_ladder.py")
        for extra in ([], ["--json"], ["--yield", "0.35"]):
            proc = subprocess.run(
                [sys.executable, str(script), *extra],
                capture_output=True,
                text=True,
                check=True,
            )
            if extra == ["--json"]:
                parsed = json.loads(proc.stdout)
                self.assertEqual(len(parsed["tiers"]), 4)


if __name__ == "__main__":
    unittest.main()

# SPDX-License-Identifier: Apache-2.0
"""Unit tests for standardized MPW die-size trade study."""

from __future__ import annotations

import json
import subprocess
import sys
import unittest
from pathlib import Path

from die_size_trade import CANDIDATE_DIES_MM, evaluate_die_size, stapper_yield


class DieSizeTradeTests(unittest.TestCase):
    def test_3_48mm_beats_3_50mm_on_nikon_25x33_scanner(self) -> None:
        r348 = evaluate_die_size(3.48, street_mm=0.080)
        r350 = evaluate_die_size(3.50, street_mm=0.080)
        self.assertEqual(r348.tiles_25x33, 63)
        self.assertEqual(r350.tiles_25x33, 54)
        self.assertEqual(r348.tiles_22x22, 36)
        self.assertEqual(r348.tiles_26x33, 63)
        self.assertGreater(r348.min_cross_fleet_eff_pct, 88.0)

    def test_3_48mm_fits_qfn48_with_short_wirebond(self) -> None:
        r348 = evaluate_die_size(3.48)
        self.assertEqual(r348.best_qfn_package, "QFN-48 (7x7)")
        assert r348.best_qfn_wb_mm is not None
        self.assertLess(r348.best_qfn_wb_mm, 2.0)

    def test_yield_decreases_monotonically_with_area(self) -> None:
        yields = [stapper_yield(d * d, 5.0) for d in CANDIDATE_DIES_MM]
        for a, b in zip(yields, yields[1:]):
            self.assertGreater(a, b)

    def test_cli_runs_cleanly(self) -> None:
        script = Path(__file__).with_name("die_size_trade.py")
        for extra in ([], ["--json"]):
            proc = subprocess.run(
                [sys.executable, str(script), *extra],
                capture_output=True,
                text=True,
                check=True,
            )
            if extra == ["--json"]:
                parsed = json.loads(proc.stdout)
                self.assertEqual(len(parsed), len(CANDIDATE_DIES_MM))


if __name__ == "__main__":
    unittest.main()

# SPDX-License-Identifier: Apache-2.0
"""Unit tests for the custom-chip vs. off-the-shelf build comparison."""

from __future__ import annotations

import json
import subprocess
import sys
import unittest
from dataclasses import replace
from pathlib import Path

from bom_compare import block_priorities, compare, default_archetypes

BY_KEY = {a.key: a for a in default_archetypes()}


class BomCompareTests(unittest.TestCase):
    def test_totals_are_sums_of_their_parts(self) -> None:
        for a in default_archetypes():
            c = compare(a)
            self.assertAlmostEqual(c.custom_total_usd, c.chip_price_usd + c.custom_rest_usd + c.nre_per_unit_usd)
            self.assertAlmostEqual(c.saving_usd, c.cots_total_usd - c.custom_total_usd)
            # At the break-even chip price the two builds cost the same.
            self.assertAlmostEqual(c.breakeven_chip_price_usd + c.custom_rest_usd + c.nre_per_unit_usd, c.cots_total_usd)

    def test_custom_build_always_has_fewer_parts_and_joints(self) -> None:
        for a in default_archetypes():
            if a.prototype_only:
                continue
            c = compare(a)
            self.assertGreater(c.parts_removed, 0)
            self.assertGreater(c.joints_removed, 0)

    def test_startup_products_win_and_simple_toy_loses(self) -> None:
        self.assertTrue(compare(BY_KEY["sensor_instrument"]).wins_at_price)
        self.assertTrue(compare(BY_KEY["fpga_product"]).wins_at_price)
        toy = compare(BY_KEY["simple_toy"])
        self.assertFalse(toy.wins_at_price)
        self.assertFalse(toy.wins_at_direct_cost)

    def test_hobby_project_is_the_prototype_order(self) -> None:
        c = compare(BY_KEY["class_project"])
        self.assertAlmostEqual(c.custom_total_usd, 500.0 / 25)
        self.assertLess(c.saving_usd, 0)

    def test_engineering_cost_can_erase_a_win(self) -> None:
        base = BY_KEY["sensor_instrument"]
        self.assertTrue(compare(base).wins_at_price)
        self.assertFalse(compare(replace(base, engineering_usd=100_000.0)).wins_at_price)

    def test_block_priorities_cover_every_replaced_part(self) -> None:
        rows = block_priorities(default_archetypes())
        blocks = {p.block for a in default_archetypes() for p in a.cots_parts if p.block}
        self.assertEqual({r[0] for r in rows}, blocks)
        self.assertEqual(rows[0][1], max(r[1] for r in rows))

    def test_cli_runs_cleanly(self) -> None:
        script = Path(__file__).with_name("bom_compare.py")
        subprocess.run([sys.executable, str(script)], capture_output=True, text=True, check=True)
        proc = subprocess.run([sys.executable, str(script), "--json"], capture_output=True, text=True, check=True)
        self.assertEqual(len(json.loads(proc.stdout)), len(default_archetypes()))


if __name__ == "__main__":
    unittest.main()

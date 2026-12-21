# SPDX-License-Identifier: Apache-2.0
"""The reconstruction must match the source sheet's displayed values."""

from __future__ import annotations

import json
import unittest
from dataclasses import replace

from gf_fill_model import DEFAULT_ASSUMPTIONS, MPW_ASSUMPTIONS, fill_fab, funnels, reconstruct


class GfFillTests(unittest.TestCase):
    def setUp(self) -> None:
        self.data = json.loads(DEFAULT_ASSUMPTIONS.read_text(encoding="utf-8"))
        self.rows = reconstruct(self.data)
        self.funnels = funnels(self.data, json.loads(MPW_ASSUMPTIONS.read_text(encoding="utf-8")))

    def test_every_row_matches_sheet(self) -> None:
        # wafers/yr, revenue $M, customers, design starts, MPWs/yr, MPW wafers: columns G, I, N-P, R
        expected = [
            (420000, 1680, 420, 42000, 1050, 26250),
            (300000, 1200, 300, 30000, 750, 18750),
            (72000, 288, 72, 7200, 180, 4500),
            (672000, 672, 672, 67200, 1680, 42000),
            (648000, 1296, 648, 64800, 1620, 40500),
            (600000, 1800, 600, 60000, 1500, 37500),
            (720000, 5040, 720, 72000, 1800, 45000),
            (600000, 1800, 600, 60000, 1500, 37500),
        ]
        self.assertEqual(len(self.rows), len(expected))
        for r, want in zip(self.rows, expected):
            got = (r.wafers_per_year, r.revenue_usd / 1e6, r.customers, r.design_starts, r.mpws_per_year, r.mpw_wafers)
            for g, w in zip(got, want):
                self.assertAlmostEqual(g, w, places=6, msg=r.fab)
            self.assertAlmostEqual(r.mpw_share, 0.0625)

    def test_total_revenue_matches_sheet(self) -> None:
        self.assertAlmostEqual(sum(r.revenue_usd for r in self.rows) / 1e6, 13776)

    def test_fill_uses_exactly_the_capacity(self) -> None:
        for f in self.funnels.values():
            for years in (1, 5):
                g = replace(f, years_in_production=years)
                r = fill_fab(g, 5000)
                used = r.active_customers * g.wafers_per_customer_year + r.mpws_per_year * g.wafers_per_mpw
                self.assertAlmostEqual(used, 60000, places=6)

    def test_our_funnel_matches_mpw_model_inputs(self) -> None:
        ours = self.funnels["ours"]
        self.assertAlmostEqual(ours.paid_slots_per_mpw, 42)
        self.assertAlmostEqual(ours.production_wafers_per_start, 1.8)


if __name__ == "__main__":
    unittest.main()

# SPDX-License-Identifier: Apache-2.0
"""Unit tests for the sub-tile / carrier-module planning model."""

from __future__ import annotations

import json
import subprocess
import sys
import unittest
from dataclasses import replace
from pathlib import Path

from loading_model import evaluate_commitments
from subtile_plan import (
    FLOORS,
    PlanConfig,
    default_segments,
    evaluate_plan,
    neutral_demand_multiplier,
    products_to_carry,
    reticle_production_order,
    segment_economics,
    v1_baseline,
    with_segment,
)

DATA = json.loads(Path(__file__).with_name("mpw_assumptions.json").read_text(encoding="utf-8"))
OVERSEAS = "overseas_dedicated_mpw_fab_5k_wspm_annual_fixed_usd"


class SubtilePlanTests(unittest.TestCase):
    def test_segment_shares_and_tile_mixes_sum_to_one(self) -> None:
        segs = default_segments()
        self.assertAlmostEqual(sum(s.share_of_tapeouts for s in segs), 1.0)
        for s in segs:
            self.assertAlmostEqual(sum(s.tile_mix.values()), 1.0)
        self.assertAlmostEqual(sum(PlanConfig().tile_mix().values()), 1.0)

    def test_v1_baseline_matches_loading_model(self) -> None:
        base = v1_baseline(DATA)
        for plan in evaluate_commitments(DATA):
            self.assertAlmostEqual(base.five_year_gap_usd[plan.floor_key], plan.cumulative_gap_usd, places=2)

    def test_one_full_tile_segment_tracks_v1_shuttle_contribution(self) -> None:
        # One segment, full tiles at v1's price, nothing reaching production: the ramp arithmetic
        # here has to reproduce mpw_model's shuttle contribution (carrier modules cost about what
        # QFN does).
        from mpw_model import evaluate_scale

        only = replace(
            default_segments()[1],
            share_of_tapeouts=1.0,
            tile_mix={"full": 1.0, "half": 0.0, "quarter": 0.0},
            production_share_of_tapeouts=0.0,
        )
        ours = evaluate_plan(DATA, 1.0, PlanConfig(segments=(only,))).years[3]
        no_grad = json.loads(json.dumps(DATA))
        no_grad["graduation_ladder"]["conversion_rate"] = 0.0
        theirs = evaluate_scale(no_grad, 250, paid_fill_rate_override=0.7)
        self.assertEqual(ours.shuttles, 250)
        self.assertAlmostEqual(ours.mpw_revenue_usd, theirs.mpw_revenue_usd, places=2)
        self.assertLess(
            abs(ours.contribution_usd - theirs.total_contribution_before_fab_fixed_usd),
            0.03 * theirs.total_contribution_before_fab_fixed_usd,
        )

    def test_hobby_tier_is_priced_at_direct_cost(self) -> None:
        hobby = segment_economics()["hobby"]
        self.assertEqual(hobby.prototype_price_usd, 500.0)
        self.assertGreaterEqual(hobby.prototype_price_usd, hobby.prototype_direct_usd)
        self.assertLess(hobby.prototype_price_usd - hobby.prototype_direct_usd, 50.0)

    def test_volume_die_costs_well_under_a_dollar(self) -> None:
        plan = PlanConfig()
        direct, wafers = reticle_production_order(15000, "quarter", 0.87, "bare_die", plan)
        self.assertLess(direct / 15000, 0.50)
        self.assertLess(wafers, 25)
        bigger, _ = reticle_production_order(30000, "quarter", 0.87, "bare_die", plan)
        self.assertLess(bigger / 30000, direct / 15000)
        vol = segment_economics(plan)["volume"]
        self.assertGreater(vol.production_price_per_unit_usd, vol.production_direct_per_unit_usd)

    def test_segment_revenue_and_customers_add_up(self) -> None:
        y = evaluate_plan(DATA, 2.0).years[-1]
        self.assertAlmostEqual(sum(y.revenue_by_segment_usd.values()), y.mpw_revenue_usd + y.reorder_revenue_usd, places=2)
        segs = {s.key: s for s in default_segments()}
        tapeouts = sum(y.customers_by_segment[k] * segs[k].tapeouts_per_customer_per_year for k in segs)
        self.assertAlmostEqual(tapeouts, y.projects, places=6)

    def test_same_demand_widens_the_gap_and_more_demand_closes_it(self) -> None:
        base = v1_baseline(DATA).five_year_gap_usd[OVERSEAS]
        same = evaluate_plan(DATA, 1.0).five_year_gap_usd[OVERSEAS]
        more = evaluate_plan(DATA, 6.0).five_year_gap_usd[OVERSEAS]
        self.assertGreater(same, base)
        self.assertLess(more, base)
        total = neutral_demand_multiplier(DATA, OVERSEAS)
        per_tapeout = neutral_demand_multiplier(DATA, OVERSEAS, per_project=True)
        self.assertTrue(1.0 < per_tapeout < total < 10.0)
        self.assertLessEqual(evaluate_plan(DATA, total).five_year_gap_usd[OVERSEAS], base * 1.001)

    def test_cheaper_hobby_tier_needs_more_demand(self) -> None:
        base = PlanConfig()
        dear = with_segment(base, "hobby", prototype_price_usd={"full": 2500.0, "half": 1500.0, "quarter": 1000.0})
        self.assertGreater(neutral_demand_multiplier(DATA, OVERSEAS, base), neutral_demand_multiplier(DATA, OVERSEAS, dear))

    def test_larger_volume_products_are_what_close_the_gap(self) -> None:
        base = PlanConfig()
        big = with_segment(base, "volume", production_units_per_year=1_000_000)
        self.assertLess(neutral_demand_multiplier(DATA, OVERSEAS, big), 0.5 * neutral_demand_multiplier(DATA, OVERSEAS, base))

    def test_shuttles_are_added_once_reticles_fill(self) -> None:
        plan = PlanConfig()
        for year in evaluate_plan(DATA, 8.0, plan).years:
            self.assertLessEqual(year.paid_area_fill, plan.max_paid_fill + 1e-9)

    def test_products_to_carry_scales_with_floor(self) -> None:
        small, large = products_to_carry(28e6), products_to_carry(65e6)
        for key in small:
            self.assertAlmostEqual(large[key] / small[key], 65 / 28)
        self.assertLess(small["volume"], small["startup"])

    def test_cli_runs_cleanly(self) -> None:
        script = Path(__file__).with_name("subtile_plan.py")
        subprocess.run([sys.executable, str(script)], capture_output=True, text=True, check=True)
        proc = subprocess.run([sys.executable, str(script), "--json"], capture_output=True, text=True, check=True)
        parsed = json.loads(proc.stdout)
        self.assertEqual(len(parsed), 4)
        self.assertEqual(set(parsed[0]["five_year_gap_usd"]), set(FLOORS))


if __name__ == "__main__":
    unittest.main()

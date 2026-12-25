# SPDX-License-Identifier: Apache-2.0
import json
import unittest

from chip_offers import DEFAULT_PATH, full, quarter, quarter_all, small, with_offer
from mpw_model import DEFAULT_MPW_ASSUMPTIONS_PATH, evaluate_shuttle


class ChipOffersTests(unittest.TestCase):
    def setUp(self) -> None:
        self.o = json.loads(DEFAULT_PATH.read_text(encoding="utf-8"))["offers"]
        self.mpw = json.loads(DEFAULT_MPW_ASSUMPTIONS_PATH.read_text(encoding="utf-8"))

    def test_shuttle_model_and_offer_agree_on_a_full_tile(self) -> None:
        s = evaluate_shuttle(with_offer(self.mpw, self.o), "inhouse_mask_writer")
        self.assertEqual(s.wafer_cost_usd, 50 * 450)
        self.assertAlmostEqual(s.shuttle_contribution_usd / s.paid_tiles, full(self.o).margin_usd, places=6)

    def test_plates_match_the_process_flow_and_plan(self) -> None:
        import fab_optimizer
        import process_flow

        flow = json.loads(process_flow.FIRST_PATH.read_text(encoding="utf-8"))
        opt = json.loads(fab_optimizer.DEFAULT_PATH.read_text(encoding="utf-8"))
        self.assertEqual(self.o["new_plates_per_run"], process_flow.plates(flow["steps"]) - opt["goal"]["plates_kept_between_runs"])

    def test_applying_the_offer_twice_changes_nothing_and_leaves_the_original(self) -> None:
        once = with_offer(self.mpw, self.o)
        self.assertEqual(with_offer(once, self.o), once)
        self.assertEqual(self.mpw["reticle_and_tile"]["wafers_per_shuttle"], 25)

    def test_more_chips_cost_more(self) -> None:
        self.assertLess(quarter(self.o).direct_cost_usd, quarter_all(self.o).direct_cost_usd)
        with self.assertRaises(ValueError):
            quarter(self.o, chips=5000)

    def test_small_design_cost_falls_as_more_share(self) -> None:
        costs = [small(self.o, n).direct_cost_usd for n in (20, 80, 158)]
        self.assertEqual(costs, sorted(costs, reverse=True))
        self.assertAlmostEqual(small(self.o, 158).direct_cost_usd - small(self.o, 158, False).direct_cost_usd, 40)

    def test_current_5_wafer_offer_matches_small_fab_evidence(self) -> None:
        from public_fab_budget import main_plan

        o5 = main_plan()["offers"]
        self.assertEqual((o5["wafers_per_run"], o5["new_plates_per_run"]), (5, 18))
        self.assertEqual((full(o5).chips, round(full(o5).direct_cost_usd)), (73, 694))
        self.assertEqual((quarter_all(o5).chips, round(quarter_all(o5).direct_cost_usd)), (109, 352))


if __name__ == "__main__":
    unittest.main()

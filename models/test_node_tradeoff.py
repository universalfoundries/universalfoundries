# SPDX-License-Identifier: Apache-2.0
import json
import unittest

from node_tradeoff import BUDGET_PATH, DEFAULT_PATH, evaluate, new_fab_usd
from public_fab_budget import capital, running_cost


class NodeTradeoffTests(unittest.TestCase):
    def setUp(self) -> None:
        self.cfg, self.budget = (json.loads(p.read_text(encoding="utf-8")) for p in (DEFAULT_PATH, BUDGET_PATH))
        self.nodes = evaluate(self.cfg, self.budget)

    def test_180nm_matches_the_main_budget(self) -> None:
        cost = running_cost(self.budget, "Southeast Asia", "low")
        self.assertAlmostEqual(self.nodes[0].yearly_usd[0], cost)
        self.assertAlmostEqual(self.nodes[0].open_usd[0], capital(self.budget, "low") + 0.75 * cost)

    def test_finer_nodes_need_more_money(self) -> None:
        for end in (0, 1):
            opening = [n.open_usd[end] for n in self.nodes]
            self.assertEqual(opening, sorted(opening))

    def test_budget_is_not_changed(self) -> None:
        before = json.dumps(self.budget)
        evaluate(self.cfg, self.budget)
        self.assertEqual(json.dumps(self.budget), before)

    def test_new_fab_cost_by_hand(self) -> None:
        large, small = new_fab_usd(self.cfg, 28)
        self.assertAlmostEqual(large, 8144 * 60000)
        self.assertAlmostEqual(small / large, 5 ** 0.4)


if __name__ == "__main__":
    unittest.main()

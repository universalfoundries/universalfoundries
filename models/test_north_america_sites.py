# SPDX-License-Identifier: Apache-2.0
"""Checks for the Quebec and Mexico comparison and its document."""

from __future__ import annotations

import unittest
from pathlib import Path

from brownfield_sites import USED_TOOL_PATH, breakeven_rent, evaluate_option, load_assumptions
from north_america_sites import CREWS, ROBOT_YEARS, TODAY, ai, cents_per_kwh, gap, robots_after, site, table
from public_fab_budget import US, base_plan, main_plan, opening_cost, running_cost

DOC = (Path(__file__).resolve().parent.parent / "docs" / "north-america-sites.md").read_text(encoding="utf-8")

CLOSE_UP = (Path(__file__).resolve().parent.parent / "docs" / "malaysia-and-mexico.md").read_text(encoding="utf-8")

CHOICE = (Path(__file__).resolve().parent.parent / "docs" / "where-to-build.md").read_text(encoding="utf-8")


def span(x: tuple[float, float]) -> str:
    return f"{x[0] / 1e6:,.0f}–{x[1] / 1e6:,.0f}"


class NorthAmericaTests(unittest.TestCase):
    def test_matches_the_main_budget(self) -> None:
        for place in ("Southeast Asia", US):
            got, plan = site(place, "Existing cleanroom"), main_plan()
            for i, end in enumerate(("low", "high")):
                self.assertAlmostEqual(got["open"][i], opening_cost(plan, place, end))
                self.assertAlmostEqual(got["yearly"][i], running_cost(plan, place, end))

    def test_doc_table(self) -> None:
        now, later = table(1), table(ai())
        for label, key in {
            "**Pocatello, existing cleanroom**": "Pocatello, Idaho",
            "New building in the US": f"{US}, new building",
            "New building in Quebec": "Quebec, new building",
            "New building in Mexico": "Mexico, new building",
            "*Existing cleanroom in Quebec, if one appears*": "Quebec, existing cleanroom",
            "*Existing cleanroom in Mexico, if one appears*": "Mexico, existing cleanroom",
        }.items():
            x = now[key]
            row = f"| {label} | {span(x['open'])} | {span(x['yearly'])} | {span(x['ten_years'])} | {span(later[key]['ten_years'])} |"
            self.assertIn(row, DOC)

    def test_where_to_build(self) -> None:
        now, later = table(1), table(ai())
        for label, key in {
            "**Pocatello, existing cleanroom**": "Pocatello, Idaho",
            "New building in Southeast Asia": "Southeast Asia, new building",
            "New building in India": "India, new building",
            "*Existing cleanroom in Southeast Asia, if one appears*": "Southeast Asia, existing cleanroom",
            "*Existing cleanroom in India, if one appears*": "India, existing cleanroom",
        }.items():
            x = now[key]
            self.assertIn(f"| {label} | {span(later[key]['ten_years'])} | {span(x['ten_years'])} | {span(x['open'])} | {span(x['yearly'])} |", CHOICE)

        def words(x: tuple[float, float]) -> str:
            a, b = sorted(round(v / 1e6) for v in x)
            return f"${-b}–{-a}M cheaper" if b < 0 else f"${-a}M cheaper to ${b}M dearer"

        for crew in (TODAY, *CREWS):
            star = "*" if crew == 19 else ""
            cells = [f"{star}{words(gap(place, TODAY / crew))}{star}" for place in ("Southeast Asia", "India")]
            self.assertIn(f"| {cells[0]} | {cells[1]} |", CHOICE)
        self.assertEqual(words(gap("Southeast Asia", ai())), "$38–72M cheaper")
        late = ("On opening day", "2 years after opening", "5 years after opening", "Not within ten years")
        for label, years in zip(late, ROBOT_YEARS):
            more = sorted(round((a - b) / 1e6) for a, b in zip(robots_after(None, years), robots_after("Southeast Asia", years)))
            self.assertIn(f"| {label} | ${more[0]}–{more[1]}M |", CHOICE)
        self.assertIn("$92–121M", CHOICE)
        self.assertEqual(words(gap("Southeast Asia", 1, True)), "$92–121M cheaper")

    def test_malaysia_and_mexico(self) -> None:
        later = table(ai())
        for label, key in {
            "New building in Malaysia": "Malaysia, new building",
            "New building in Mexico": "Mexico, new building",
            "*Existing cleanroom in Malaysia, if one appears*": "Malaysia, existing cleanroom",
            "*Existing cleanroom in Mexico, if one appears*": "Mexico, existing cleanroom",
            "**Pocatello, existing cleanroom**": "Pocatello, Idaho",
        }.items():
            self.assertIn(f"| {label} | " + " | ".join(span(x) for x in later[key].values()) + " |", CLOSE_UP)
        self.assertIn(f"About {cents_per_kwh('Malaysia'):.1f} US cents", CLOSE_UP)

    def test_power_by_hand(self) -> None:
        self.assertAlmostEqual(cents_per_kwh("Quebec"), (18.242 / 620.5 + 0.04666) / 1.4222 * 100, places=6)
        self.assertTrue(11 < cents_per_kwh("Mexico") < 12)

    def test_break_even_rent(self) -> None:
        import json

        cfg, used, budget = load_assumptions(), json.loads(USED_TOOL_PATH.read_text(encoding="utf-8")), base_plan()
        for against, text in (("pocatello_id", "$39–101 per square foot"), ("new_greenfield", "$132–267")):
            rent = breakeven_rent(cfg, used, budget, against)
            self.assertIn(f"${rent[0]:,.0f}–{rent[1]:,.0f}", text)
            self.assertIn(text, DOC)
            lease = next(o for o in cfg["options"] if o["id"] == "leased_carveout")
            old, lease["annual_lease_usd"] = lease["annual_lease_usd"], [r * lease["total_sqft"] for r in rent]
            same = evaluate_option(cfg, used, budget, "leased_carveout"), evaluate_option(cfg, used, budget, against)
            lease["annual_lease_usd"] = old
            for a, b in zip(same[0].npv_10yr_usd, same[1].npv_10yr_usd):
                self.assertAlmostEqual(a, b, delta=1)


if __name__ == "__main__":
    unittest.main()

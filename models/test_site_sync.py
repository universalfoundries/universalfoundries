# SPDX-License-Identifier: Apache-2.0
"""The homepage must show the same numbers as the documents they come from."""

from __future__ import annotations

import html
import re
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def rows(text: str, cell: str, row: str) -> list[list[str]]:
    clean = lambda c: html.unescape(re.sub(r"<[^>]+>|\*\*", "", c)).strip()
    return [[clean(c) for c in re.findall(cell, r, flags=re.S)] for r in re.findall(row, text, flags=re.S)]


HOME = (ROOT / "site" / "index.html").read_text(encoding="utf-8")


def site_table(name: str) -> list[list[str]]:
    panel = HOME.split(f'id="tab-{name}"')[1].split("</table>")[0]
    return [r for r in rows(panel, r"<td[^>]*>(.*?)</td>", r"<tr[^>]*>(.*?)</tr>") if r]


def doc_rows(name: str) -> list[list[str]]:
    lines = [ln for ln in (ROOT / "docs" / name).read_text(encoding="utf-8").splitlines() if ln.startswith("|")]
    return [[c.replace("**", "").strip() for c in ln.strip("|").split("|")] for ln in lines]


class SiteTests(unittest.TestCase):
    def in_doc(self, values: list[str], doc: list[list[str]]) -> None:
        self.assertTrue(any(all(v in row for v in values) for row in doc), values)

    def test_run_sizes(self) -> None:
        doc = doc_rows("run-size.md")
        self.assertEqual(len(site_table("size")), 4)
        for wafers, quick, everything, chips, cost in site_table("size"):
            self.in_doc([wafers, quick, everything], doc)
            self.in_doc([wafers, chips, cost], doc)

    def test_cost_of_a_design_and_the_fab(self) -> None:
        doc = doc_rows("fifty-chips-thirty-days.md")
        self.assertEqual(len(site_table("design")) + len(site_table("fab")), 6)
        for row in site_table("design") + site_table("fab"):
            self.in_doc(row[1:], doc)

    def test_risks(self) -> None:
        doc = doc_rows("small-fab-evidence.md")
        self.assertEqual(len(site_table("risk")), 6)
        for _, average, late in site_table("risk"):
            self.in_doc([average, late], doc)
        self.assertIn("back in 29 days", HOME)

    def test_headline_costs(self) -> None:
        text = re.sub(r"\s", "", HOME)
        for value in ("$169M–$515M", "$211M–$666M", "$20M–$40M", "$27M–$47M"):
            self.assertIn(value, text)

    def test_nothing_from_the_old_plan(self) -> None:
        for old in ("25-wafer", "82-tool", "KGD", "Trickle", "explainer.js"):
            self.assertNotIn(old, HOME)


if __name__ == "__main__":
    unittest.main()

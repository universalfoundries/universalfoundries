# SPDX-License-Identifier: Apache-2.0
"""The homepage must show the same numbers as the documents they come from."""

from __future__ import annotations

import html
import re
import unittest
from pathlib import Path

from process_flow import load, plates
from voltage_menu import kept, options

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
        doc = doc_rows("speed-curve.md")
        rows_out = site_table("size")
        self.assertEqual(len(rows_out), 6)
        for wafers_lbl, days, chips, _direct, total, per_chip in rows_out[:-1]:
            wafers = wafers_lbl.split()[0]
            avg, p90 = [x.strip() for x in days.split("/")]
            self.in_doc([wafers, avg, p90, chips, total, per_chip], doc)
        self.in_doc(["50", "Overloads the line"], doc)

    def test_cost_of_a_design_and_the_fab(self) -> None:
        doc = doc_rows("small-fab-evidence.md") + doc_rows("fifty-chips-thirty-days.md")
        self.assertEqual(len(site_table("design")) + len(site_table("fab")), 7)
        for row in site_table("design") + site_table("fab"):
            self.in_doc(row[1:], doc)

    def test_risks(self) -> None:
        doc = doc_rows("small-fab-evidence.md")
        self.assertEqual(len(site_table("risk")), 6)
        for _, average, late in site_table("risk"):
            self.in_doc([average, late], doc)
        self.assertIn("back in 33 days, and express runs in 28", HOME)

    def test_headline_costs(self) -> None:
        text = re.sub(r"\s", "", HOME)
        for value in ("$170M–$519M", "$213M–$671M", "$20M–$40M", "$27M–$47M"):
            self.assertIn(value, text)

    def test_prices_are_for_the_fab_we_promise(self) -> None:
        self.assertIn("about 85 tools", HOME)
        for table in ("design", "fab"):
            first = site_table(table)[0]
            self.in_doc(["85 tools, 360 runs of 10", *first[1:]], doc_rows("small-fab-evidence.md"))
        text = re.sub(r"<[^>]+>", "", HOME)
        self.assertEqual([m.strip() for m in re.findall(r".{0,30}\b83 tools", text)], ["All of these and more, with 83 tools"])

    def test_steps_match_the_process_flow(self) -> None:
        flow = load()
        left = kept(flow, options(flow)["3.3 V only"])
        steps = len(flow["steps"])
        self.assertIn(f"The second draft has {steps} steps", HOME)
        self.assertIn(f"skips {steps - len(left)} of the {steps} steps", HOME)
        self.assertIn(f"the {plates(left) - 1} new plates", HOME)
        questions = (ROOT / "docs" / "engineer-questions.md").read_text(encoding="utf-8")
        self.assertIn(f"{len(re.findall(r'^[*][*]Q[0-9]+[.]', questions, flags=re.M))} questions", HOME)

    def test_days_by_voltage(self) -> None:
        doc = doc_rows("process-flow.md")
        self.in_doc(["3.3 V only", "Day 33"], doc)
        self.in_doc(["Everything", "Day 43", "Day 48"], doc)
        self.assertIn("standard 3.3 V runs take 33 days. Runs with every voltage take 43 to 48", HOME)

    def test_nothing_from_the_old_plan(self) -> None:
        for old in ("25-wafer", "82-tool", "KGD", "Trickle", "explainer.js"):
            self.assertNotIn(old, HOME)


if __name__ == "__main__":
    unittest.main()

# SPDX-License-Identifier: Apache-2.0
"""Verify that site/index.html stays synchronized with speed_curve.py and Pocatello brownfield links."""

from __future__ import annotations

import html
import re
import unittest
from pathlib import Path

from fab_tour_plan import chosen
from speed_curve import SIZES, cost

ROOT = Path(__file__).resolve().parent.parent
HOME_PATH = ROOT / "site" / "index.html"


def clean_cell(raw: str) -> str:
    return html.unescape(re.sub(r"<[^>]+>", "", raw)).strip()


def tab_size_rows(home: str) -> dict[int, list[str]]:
    panel = home.split('id="tab-size"', 1)[1].split("</table>", 1)[0]
    parsed: dict[int, list[str]] = {}
    for tr in re.findall(r"<tr[^>]*>(.*?)</tr>", panel, flags=re.S):
        cells = [clean_cell(td) for td in re.findall(r"<td[^>]*>(.*?)</td>", tr, flags=re.S)]
        if cells:
            wafers = int(cells[0].split()[0])
            parsed[wafers] = cells
    return parsed


class HomepageSyncTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.home = HOME_PATH.read_text(encoding="utf-8")
        cls.pools = chosen()

    def test_tool_count_and_required_links(self) -> None:
        self.assertIn("85 used", self.home)
        hrefs = re.findall(r'href="([^"]+)"', self.home)
        for target in (
            "docs/speed-curve.md",
            "docs/pocatello-site.md",
            "docs/fab-shortlist.md",
            "fab-tour.html?site=pocatello",
        ):
            self.assertTrue(
                any(target in h for h in hrefs),
                f"Expected link containing {target!r} in site/index.html",
            )

    def test_speed_curve_table_matches_model(self) -> None:
        rows = tab_size_rows(self.home)
        self.assertEqual(tuple(rows), SIZES)

        c5 = cost(5, 360, self.pools)
        c10 = cost(10, 360, self.pools)
        self.assertEqual((c5["chips"], c10["chips"]), (73, 149))
        self.assertEqual(f"${round(c5['chip'][0]):.0f}–{round(c5['chip'][1]):.0f}", "$34–52")
        self.assertEqual(f"${round(c10['chip'][0]):.0f}–{round(c10['chip'][1]):.0f}", "$17–26")

        expected_days = {
            5: "26 / 29",
            10: "30 / 33",
            15: "33 / 37",
            20: "38 / 43",
            25: "45 / 51",
        }
        for size, days in expected_days.items():
            c = cost(size, 360, self.pools)
            label, got_days, chips, direct, design, per_chip = rows[size]
            self.assertEqual(got_days, days, f"{size} wafers days")
            self.assertEqual(chips, str(c["chips"]), f"{size} wafers chips")
            self.assertEqual(direct, f"${c['direct']:,.0f}", f"{size} wafers direct cost")
            self.assertEqual(
                design,
                f"${round(c['design'][0], -2):,.0f}–{round(c['design'][1], -2):,.0f}",
                f"{size} wafers total design cost",
            )
            self.assertEqual(
                per_chip,
                f"${round(c['chip'][0]):.0f}–{round(c['chip'][1]):.0f}",
                f"{size} wafers cost per chip",
            )

        self.assertEqual(rows[5][0], "5 (express)")
        self.assertEqual(rows[10][0], "10 (standard)")
        self.assertEqual(rows[50][1], "Overloads the line")

        panel_note = self.home.split('id="tab-size"', 1)[1].split("</div>\n\n", 1)[0]
        self.assertIn("python3 models/speed_curve.py", panel_note)
        self.assertIn("25 / 28 days", panel_note)
        self.assertIn("30 / 33 days", panel_note)

    def test_pocatello_brownfield_details_present(self) -> None:
        questions = self.home.split('id="questions"', 1)[1].split("</section>", 1)[0]
        for detail in ("Pocatello, Idaho", "57,000+ sq ft", "7,000 sq ft", "554,000+ sq ft"):
            self.assertIn(detail, questions)
        for link in ("docs/pocatello-site.md", "docs/fab-shortlist.md", "fab-tour.html?site=pocatello"):
            self.assertIn(link, questions)


if __name__ == "__main__":
    unittest.main()

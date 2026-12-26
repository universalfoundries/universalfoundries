# SPDX-License-Identifier: Apache-2.0
"""Check that the 3D fab tour, its page and its chapter all show the current plan, and that its floor plan works."""

from __future__ import annotations

import json
import re
import shutil
import subprocess
import unittest
from typing import Any

from fab_tour_plan import DATA_PATH, DOC_PATH, PAGE_PATH, PLAN_PATH, SITE, SIZES, build, files, tour_words, words
from public_fab_budget import base_plan
from safer_fab import load
from used_tool_fab import total_tools

STOPS = 12
LAYOUT_JS = """
const { LAYOUT, POCATELLO_LAYOUT, POCATELLO_CAMPUS, FAB_TOUR_DATA } = await import(process.argv[1]);
const { FLOORPLAN, fitView, layoutFab, stopView } = await import(process.argv[2]);
const resized = (k) => layoutFab({ ...FAB_TOUR_DATA, tool_groups: FAB_TOUR_DATA.tool_groups.map((t) => (
  { ...t, parts: t.parts.map((p) => ({ ...p, count: Math.max(1, Math.round(p.count * k)) })) })) });
const cleanPoca = {
  ...POCATELLO_LAYOUT,
  tools: POCATELLO_LAYOUT.tools.map((t) => ({ ...t, item: t.item.id, group: t.item.tool })),
  stops: FAB_TOUR_DATA.shuttle_stops.map((s) => [0.8, 1.3, 2].map((shape) => fitView(stopView(s, POCATELLO_LAYOUT), 44, shape))),
};
console.log(JSON.stringify({
  other: [0.5, 2].map(resized).map((l) => ({ ...l, tools: l.tools.map((t) => [t.bayId, t.position[0], t.width]) })), ...LAYOUT, floorplan: FLOORPLAN, tools: LAYOUT.tools.map((t) => ({ ...t, item: t.item.id, group: t.item.tool })),
  stops: FAB_TOUR_DATA.shuttle_stops.map((s) => [0.8, 1.3, 2].map((shape) => fitView(stopView(s, LAYOUT), 44, shape))),
  pocatello: cleanPoca,
  pocatelloCampus: POCATELLO_CAMPUS,
}));
"""


def layout() -> dict[str, Any]:
    urls = [(SITE / "js" / name).as_uri() for name in ("fab-tour-data.js", "fab-layout.js")]
    out = subprocess.run(["node", "--input-type=module", "-e", LAYOUT_JS, *urls], capture_output=True, text=True, check=True)
    return json.loads(out.stdout)


class PlanTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.plan = build()
        cls.tour = tour_words(words(cls.plan))

    def test_generated_files_are_current(self) -> None:
        for path, text in files(self.plan).items():
            self.assertTrue(path.read_text(encoding="utf-8") == text, f"{path.name} is out of date. Run: python3 models/fab_tour_plan.py --write")

    def test_plan_matches_the_homepage(self) -> None:
        home = (SITE / "index.html").read_text(encoding="utf-8")
        self.assertIn(f"{self.plan['tools']} used", home)
        self.assertEqual(sum(g["count"] for g in self.plan["groups"]), self.plan["tools"])
        for g in self.plan["groups"]:
            self.assertEqual(sum(x["count"] for x in g["parts"]), g["count"], g["tool"])

    def test_every_tool_has_words_and_a_room(self) -> None:
        self.assertEqual({t["tool"] for t in self.tour["tool_groups"]}, {g["tool"] for g in self.plan["groups"]})
        bays = {b["id"] for b in self.tour["bays"]}
        for x in self.tour["tool_groups"] + self.tour["special_cells"]:
            self.assertIn(x["bay_id"], bays)

    def test_old_plans_do_not_come_back(self) -> None:
        old = total_tools(load()[1])
        text = DATA_PATH.read_text(encoding="utf-8") + PAGE_PATH.read_text(encoding="utf-8") + (SITE / "js" / "fab-tour.js").read_text(encoding="utf-8")
        for pattern in (rf"\b{old} (used|tools|wafer)", r"of 82\b", r"\b50[- ][Ww]afer", r"\b27[- ]mask", r"\b1,500 (WSPM|wafer)"):
            self.assertIsNone(re.search(pattern, text), pattern)
        self.assertNotRegex(DATA_PATH.read_text(encoding="utf-8"), r'"(count|bounds|cam|price_usd|tool_count\w*)":')

    def test_budget_lines_match(self) -> None:
        lines = {x["item"]: [float(x["low_usd"]), float(x["high_usd"])] for x in base_plan()["capital"]}
        for name, pair in self.tour["plant_capital_lines_usd"].items():
            self.assertEqual(pair, lines[name], name)

    def test_stops_run_forward(self) -> None:
        self.assertEqual([s["step"] for s in self.tour["shuttle_stops"]], list(range(1, STOPS + 1)))
        d = self.plan["days"]
        days = [d["wafers_start"], *(x["day"] for x in d["stops"].values()), d["tested"], d["average"], d["nine_in_ten"]]
        self.assertEqual(days, sorted(days))
        self.assertEqual(d["stops"]["wiring"]["exposures"], self.plan["flow"]["exposures"])

    def test_every_tool_size_says_where_it_came_from(self) -> None:
        self.assertEqual(set(SIZES), {g["tool"] for g in self.plan["groups"]})
        for name, x in SIZES.items():
            self.assertEqual(x["basis"] == "guess", x["source"] is None, name)
            self.assertIn(x["basis"], ("listed", "similar", "guess"), name)

    def test_open_control_text_is_complete(self) -> None:
        need = {"shuttle_stops": 3, "tool_groups": 4, "special_cells": 4, "subfab_zones": 4}
        for kind, fields in need.items():
            for x in self.tour[kind]:
                filled = [v for v in x["agent_control"].values() if v.strip()]
                self.assertEqual(len(filled), fields, x.get("tool") or x.get("name") or x.get("title"))

    def test_die_size_presets(self) -> None:
        tc = self.tour["tartan_and_cob"]
        self.assertAlmostEqual(tc["full_pitch_mm"], 2 * tc["half_pitch_mm"])
        self.assertEqual({t["id"]: t["projects_per_reticle"] for t in tc["cell_tiers"]}, {"full": 63, "half": 126, "quad": 252})
        mixed = next(p for p in tc["presets"] if p["id"] == "tartan-mixed")
        (c, r), sc, sr = tc["reticle_grid"], len(mixed["split_cols"]), len(mixed["split_rows"])
        self.assertEqual(((c - sc) * (r - sr), 2 * sc * (r - sr) + 2 * sr * (c - sc), 4 * sc * sr), (30, 54, 24))


@unittest.skipUnless(shutil.which("node"), "needs Node.js")
class LayoutTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.plan = json.loads(PLAN_PATH.read_text(encoding="utf-8").split("FAB_PLAN = ")[1].rstrip().rstrip(";"))
        cls.out = layout()

    def test_every_tool_is_placed_once(self) -> None:
        placed = [t for t in self.out["tools"] if t.get("group")]
        self.assertEqual(len(placed), self.plan["tools"])
        for g in self.plan["groups"]:
            self.assertEqual(sum(t["group"] == g["tool"] for t in placed), g["count"], g["tool"])

    def test_tools_fit_in_their_bays_without_touching(self) -> None:
        gap = self.out["floorplan"]["toolGap"]
        for bay_id, bay in self.out["bays"].items():
            mine = [t for t in self.out["tools"] if t["bayId"] == bay_id]
            for t in mine:
                self.assertGreaterEqual(t["position"][0] - t["width"] / 2, bay["x"][0], t["item"])
                self.assertLessEqual(t["position"][0] + t["width"] / 2, bay["x"][1], t["item"])
                self.assertTrue(bay["z"][0] < t["position"][2] < bay["z"][1], t["item"])
            for z in {t["position"][2] for t in mine}:
                row = sorted((t for t in mine if t["position"][2] == z), key=lambda t: t["position"][0])
                for a, b in zip(row, row[1:]):
                    space = b["position"][0] - b["width"] / 2 - a["position"][0] - a["width"] / 2
                    self.assertGreaterEqual(space, gap - 1e-6, f"{a['item']} and {b['item']}")

    def test_service_space_between_the_two_rows(self) -> None:
        f = self.out["floorplan"]
        for bay_id, bay in self.out["bays"].items():
            mine = [t for t in self.out["tools"] if t["bayId"] == bay_id]
            for t in mine:
                self.assertLessEqual(bay["z"][0], t["position"][2] - t["depth"] / 2, t["item"])
                self.assertGreaterEqual(bay["z"][1], t["position"][2] + t["depth"] / 2, t["item"])
            for i, a in enumerate(mine):
                for b in mine[i + 1:]:
                    dx = abs(a["position"][0] - b["position"][0]) - (a["width"] + b["width"]) / 2
                    dz = abs(a["position"][2] - b["position"][2]) - (a["depth"] + b["depth"]) / 2
                    self.assertTrue(dx >= f["toolGap"] - 1e-6 or dz >= f["between"] - 1e-6, f"{a['item']} and {b['item']}")

    def test_bays_do_not_overlap_and_fill_both_rows(self) -> None:
        for row in ("north", "south"):
            bays = sorted((b for b in self.out["bays"].values() if b["row"] == row), key=lambda b: b["x"][0])
            self.assertAlmostEqual(bays[0]["x"][0], self.out["inner"]["west"])
            self.assertAlmostEqual(bays[-1]["x"][1], self.out["inner"]["east"])
            for a, b in zip(bays, bays[1:]):
                self.assertGreater(b["x"][0], a["x"][1])

    def test_clean_tools_stay_apart_from_metal_tools(self) -> None:
        """Along each bay, no tool for wafers that have met metal comes before one for clean wafers."""
        for bay_id in self.out["bays"]:
            at = {s: [t["position"][0] for t in self.out["tools"] if t["bayId"] == bay_id and t.get("side") == s] for s in ("clean", "metal")}
            if at["clean"] and at["metal"]:
                self.assertLessEqual(max(at["clean"]), min(at["metal"]) + 1e-6, bay_id)

    def test_cleanroom_fits_the_budget(self) -> None:
        low, high = self.plan["clean_sqft"]
        self.assertTrue(low <= self.out["cleanSqft"] <= high, f"{self.out['cleanSqft']:,.0f} sq ft is outside {low:,.0f} to {high:,.0f}")
        self.assertIn(f"about {round(self.out['cleanSqft'], -2):,.0f} square feet", DOC_PATH.read_text(encoding="utf-8"))

    def test_other_plans_also_lay_out(self) -> None:
        """Half and twice the tools, so the next plan should need no edits here."""
        small, large = self.out["other"]
        self.assertLess(small["plant"]["width"], self.out["plant"]["width"])
        self.assertGreater(large["plant"]["width"], self.out["plant"]["width"])
        for x in (small, large):
            for bay_id, at, width in x["tools"]:
                west, east = x["bays"][bay_id]["x"]
                self.assertTrue(west <= at - width / 2 and at + width / 2 <= east, bay_id)

    def test_basement_zones_do_not_overlap(self) -> None:
        zones = list(self.out["zones"].items())
        for i, (a, p) in enumerate(zones):
            self.assertLess(p["x"][0], p["x"][1], a)
            for b, q in zones[i + 1:]:
                apart = any(p[k][1] <= q[k][0] or q[k][1] <= p[k][0] for k in ("x", "z"))
                self.assertTrue(apart, f"{a} and {b}")
        x = self.out["zones"]["sub-vacuum"]["x"]
        self.assertTrue(all(x[0] <= p[0] <= x[1] for p in self.out["pumps"]))

    def test_every_stop_has_a_view(self) -> None:
        self.assertEqual(len(self.out["stops"]), STOPS)
        for views in self.out["stops"]:
            for v in views:
                self.assertTrue(all(isinstance(x, (int, float)) for x in v["pos"] + v["target"]))

    def test_pocatello_places_every_tool_without_overlap(self) -> None:
        poca = self.out["pocatello"]
        f = self.out["floorplan"]
        placed = [t for t in poca["tools"] if t.get("group")]
        self.assertEqual(len(placed), self.plan["tools"])
        self.assertEqual(len(poca["tools"]), len(self.out["tools"]))
        for bay_id, bay in poca["bays"].items():
            mine = [t for t in poca["tools"] if t["bayId"] == bay_id]
            for t in mine:
                self.assertGreaterEqual(t["position"][0] - t["width"] / 2, bay["x"][0], t["item"])
                self.assertLessEqual(t["position"][0] + t["width"] / 2, bay["x"][1], t["item"])
                self.assertLessEqual(bay["z"][0], t["position"][2] - t["depth"] / 2, t["item"])
                self.assertGreaterEqual(bay["z"][1], t["position"][2] + t["depth"] / 2, t["item"])
            for i, a in enumerate(mine):
                for b in mine[i + 1:]:
                    dx = abs(a["position"][0] - b["position"][0]) - (a["width"] + b["width"]) / 2
                    dz = abs(a["position"][2] - b["position"][2]) - (a["depth"] + b["depth"]) / 2
                    self.assertTrue(dx >= f["toolGap"] - 1e-6 or dz >= f["between"] - 1e-6, f"{a['item']} and {b['item']}")
            at = {s: [t["position"][0] for t in mine if t.get("side") == s] for s in ("clean", "metal")}
            if at["clean"] and at["metal"]:
                self.assertLessEqual(max(at["clean"]), min(at["metal"]) + 1e-6, bay_id)

    def test_pocatello_bays_fit_inside_osm_buildings(self) -> None:
        poca = self.out["pocatello"]
        campus = self.out["pocatelloCampus"]
        polys = {b["id"]: b["pts"] for b in campus["buildings"]}

        def point_in_poly(x: float, z: float, poly: list[list[float]]) -> bool:
            inside = False
            for (x1, z1), (x2, z2) in zip(poly, poly[1:]):
                if (z1 > z) != (z2 > z) and x < (x2 - x1) * (z - z1) / (z2 - z1 + 1e-12) + x1:
                    inside = not inside
            return inside

        def area_sqft(poly: list[list[float]]) -> float:
            m2 = abs(sum(x1 * z2 - x2 * z1 for (x1, z1), (x2, z2) in zip(poly, poly[1:]))) / 2
            return m2 * 10.7639

        # OSM ground footprints: Fab 10 ~93,700 sq ft, Fab 9 ~144,900 sq ft
        self.assertTrue(92000 <= area_sqft(polys["fab10"]) <= 95500)
        self.assertTrue(143000 <= area_sqft(polys["fab9"]) <= 147000)
        self.assertLessEqual(poca["fab10UsedSqft"], campus["fab10CleanSqft"])
        self.assertLessEqual(poca["probeUsedSqft"], campus["probeCleanSqft"])

        bays = list(poca["bays"].items())
        for i, (bay_id, bay) in enumerate(bays):
            poly = polys[bay["buildingId"]]
            for x in bay["x"]:
                for z in bay["z"]:
                    self.assertTrue(point_in_poly(x, z, poly), f"{bay_id} corner ({x}, {z}) outside {bay['buildingId']}")
            for other_id, other in bays[i + 1:]:
                apart = any(bay[k][1] <= other[k][0] or other[k][1] <= bay[k][0] for k in ("x", "z"))
                self.assertTrue(apart, f"{bay_id} overlaps {other_id}")

    def test_pocatello_subfab_and_stop_views(self) -> None:
        poca = self.out["pocatello"]
        zones = list(poca["zones"].items())
        for i, (a, p) in enumerate(zones):
            self.assertLess(p["x"][0], p["x"][1], a)
            for b, q in zones[i + 1:]:
                apart = any(p[k][1] <= q[k][0] or q[k][1] <= p[k][0] for k in ("x", "z"))
                self.assertTrue(apart, f"{a} and {b}")
        vac = poca["zones"]["sub-vacuum"]
        self.assertTrue(all(vac["x"][0] <= px <= vac["x"][1] and vac["z"][0] <= pz <= vac["z"][1] for px, pz in poca["pumps"]))
        self.assertEqual(len(poca["stops"]), STOPS)
        for views in poca["stops"]:
            for v in views:
                self.assertTrue(all(isinstance(x, (int, float)) for x in v["pos"] + v["target"]))


if __name__ == "__main__":
    unittest.main()

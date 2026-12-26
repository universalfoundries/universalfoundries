# SPDX-License-Identifier: Apache-2.0
"""Verify 4-way wet-bench separation, 3 Intel-surplus auxiliary tool groups, Pocatello fit, and doc sync."""

from __future__ import annotations

import json
import shutil
import subprocess
import unittest
from pathlib import Path

from equipment_gaps import (
    AUXILIARY_TOOLS,
    POCATELLO_COMBINED_CLEAN_SQFT,
    POCATELLO_FAB10_CLEAN_SQFT,
    SOLVENT_SPRAY_STEPS,
    UV_CURE_STEPS,
    WET_CLASSES,
    aux_direct_capex_usd,
    case_money,
    counts_4way,
    floor_fit,
    pools_4way,
    scenario_definitions,
    sim_case,
    total_tool_count,
    uv_cure_visits,
    wet_class_visits,
    wet_step_ids,
)
from fab_line_sim import results, route
from fab_optimizer import Line, load_case
from fab_tour_plan import SITE, SIZES, chosen
from fast_fab import GOAL_DAYS, QUICK, change, r
from process_flow import DEFAULT_PATH as REDRAFT_PATH
from process_flow import FIRST_PATH
from process_flow import load as load_flow
from safer_fab import OUTAGES, SPARES, money
from voltage_menu import options

DOC_PATH = Path(__file__).resolve().parent.parent / "docs" / "equipment-gaps.md"
TEST_SIM = {"reps": 8, "years": 1.0}


class EquipmentGapsTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.first_flow = load_flow(FIRST_PATH)
        cls.redraft_flow = load_flow(REDRAFT_PATH)
        scenarios = scenario_definitions()
        overload_key = "Case 1a: 85 tools, 4-way wet (2+1+1+1 = 5)"
        todo = {}
        for name, sc in scenarios.items():
            if name != overload_key:
                todo[(name, 5)] = (sc["counts"], sim_case(5, 360, sc["counts"], sc["pools"]))
        for key in (
            "Case 0: 85 tools, 2-way wet (3+2 = 5)",
            "Case 2c: 89 tools, 4-way wet (2+3+2+2 = 9)",
            "Case 3a: 94 tools, 4-way wet (2+2+2+2) + 6 aux",
            "Case 3b: 95 tools, 4-way wet (2+3+2+2) + 6 aux",
        ):
            sc = scenarios[key]
            todo[(key, 10)] = (sc["counts"], sim_case(10, 360, sc["counts"], sc["pools"]))
        lone = counts_4way((2, 3, 1, 2))
        p4 = pools_4way(with_aux=False)
        todo[("lone_outages", 5)] = (lone, sim_case(5, 360, lone, p4, outages=OUTAGES))
        cls.sim = results(todo, **TEST_SIM)
        sc_1a = scenarios[overload_key]
        cls.sim |= results({(overload_key, 5): (sc_1a["counts"], sim_case(5, 360, sc_1a["counts"], sc_1a["pools"]))}, reps=4, years=0.75)

    def test_wet_visit_conservation_across_both_flows_and_voltages(self) -> None:
        """Every wet-bench visit is assigned to exactly one of Stanford's 4 classes, with zero leaks or duplicates."""
        assigned = [s for info in WET_CLASSES.values() for s in info["steps"]]
        self.assertEqual(len(assigned), len(set(assigned)), "Duplicate step IDs across wet classes")
        for flow, expected_all in ((self.first_flow, 47), (self.redraft_flow, 42)):
            all_wet = wet_step_ids(flow)
            self.assertEqual(len(all_wet), expected_all)
            self.assertEqual(set(all_wet), set(assigned) & set(all_wet))
            v_all = wet_class_visits(flow, "Everything", with_solvent_spray=False)
            self.assertEqual(sum(v_all.values()), expected_all)
            v_33 = wet_class_visits(flow, QUICK, with_solvent_spray=False)
            self.assertEqual(v_33, {
                "Wet bench: pre-furnace clean": 6,
                "Wet bench: front-end strip": 15,
                "Wet bench: salicide": 2,
                "Wet bench: after metal": 12,
            })
            self.assertEqual(sum(v_33.values()), 35)
            v_33_solv = wet_class_visits(flow, QUICK, with_solvent_spray=True)
            self.assertEqual(sum(v_33_solv.values()), 35)
            self.assertEqual(v_33_solv["Wet bench: after metal"], 7)
            self.assertEqual(v_33_solv["Solvent spray, after metal"], 5)

    def test_route_conservation_and_inline_auxiliary_visits(self) -> None:
        """Case 2 preserves total route length; Case 3 adds exactly the UV photostabilization visits."""
        skip = options(self.first_flow)[QUICK]
        c0 = {**change(5, 360, True, True), "skip": skip}
        c2 = {**change(5, 360, True, True, pools=pools_4way(with_aux=False)), "skip": skip}
        c3 = {**change(5, 360, True, True, pools=pools_4way(with_aux=True)), "skip": skip}
        r0 = route(Line(*load_case(c0)[:3], **load_case(c0)[3]))
        r2 = route(Line(*load_case(c2)[:3], **load_case(c2)[3]))
        r3 = route(Line(*load_case(c3)[:3], **load_case(c3)[3]))
        self.assertEqual(len(r2), len(r0))
        self.assertEqual(uv_cure_visits(self.first_flow, QUICK), 9)
        self.assertEqual(uv_cure_visits(self.first_flow, "Everything"), 11)
        self.assertEqual(len(r3), len(r0) + 9)
        self.assertEqual(sum(p == "Solvent spray, after metal" for p, _, _ in r3), len(SOLVENT_SPRAY_STEPS))
        self.assertEqual(sum(p == "UV resist cure" for p, _, _ in r3), 9)

    def test_five_wet_benches_split_four_ways_break_turnaround(self) -> None:
        """Both 2+1+1+1 and 1+2+1+1 blow p90 well past the 30-day goal."""
        c0 = self.sim[("Case 0: 85 tools, 2-way wet (3+2 = 5)", 5)]
        c1a = self.sim[("Case 1a: 85 tools, 4-way wet (2+1+1+1 = 5)", 5)]
        c1b = self.sim[("Case 1b: 85 tools, 4-way wet (1+2+1+1 = 5)", 5)]
        self.assertLessEqual(c0["p90"], GOAL_DAYS)
        self.assertGreater(c1a["p90"], 100.0)
        self.assertGreater(c1b["p90"], 38.0)
        self.assertGreater(self.sim[("lone_outages", 5)]["p90"], 34.0)

    def test_two_or_more_per_group_recovers_turnaround_at_5_and_10_wafers(self) -> None:
        """Case 2 and Case 3 keep >=2 tools in every inline pool and hold 5-wafer p90 <= 30 days."""
        scenarios = scenario_definitions()
        for key in (
            "Case 2a: 88 tools, 4-way wet (2+2+2+2 = 8)",
            "Case 2c: 89 tools, 4-way wet (2+3+2+2 = 9)",
            "Case 3a: 94 tools, 4-way wet (2+2+2+2) + 6 aux",
            "Case 3b: 95 tools, 4-way wet (2+3+2+2) + 6 aux",
        ):
            counts = scenarios[key]["counts"]
            self.assertTrue(all(n >= 2 for n in counts.values()), key)
            self.assertLessEqual(self.sim[(key, 5)]["p90"], GOAL_DAYS + 0.3, key)

        # Putting the 9th wet bench on 15-visit front-end strip (2+3+2+2) beats 29.0 days and beats 3+2+2+2
        c2b = self.sim[("Case 2b: 89 tools, 4-way wet (3+2+2+2 = 9)", 5)]
        c2c = self.sim[("Case 2c: 89 tools, 4-way wet (2+3+2+2 = 9)", 5)]
        self.assertLessEqual(c2c["p90"], 29.0)
        self.assertLess(c2c["p90"], c2b["p90"])

        # Tool totals and 10-wafer standard runs (~32-33.5 days p90)
        self.assertEqual(total_tool_count(scenarios["Case 0: 85 tools, 2-way wet (3+2 = 5)"]["counts"], False), 85)
        self.assertEqual(total_tool_count(scenarios["Case 2a: 88 tools, 4-way wet (2+2+2+2 = 8)"]["counts"], False), 88)
        self.assertEqual(total_tool_count(scenarios["Case 2c: 89 tools, 4-way wet (2+3+2+2 = 9)"]["counts"], False), 89)
        self.assertEqual(total_tool_count(scenarios["Case 3a: 94 tools, 4-way wet (2+2+2+2) + 6 aux"]["counts"], True), 94)
        self.assertEqual(total_tool_count(scenarios["Case 3b: 95 tools, 4-way wet (2+3+2+2) + 6 aux"]["counts"], True), 95)
        for key in (
            "Case 3a: 94 tools, 4-way wet (2+2+2+2) + 6 aux",
            "Case 3b: 95 tools, 4-way wet (2+3+2+2) + 6 aux",
        ):
            self.assertLessEqual(self.sim[(key, 10)]["p90"], 34.5, key)

    def test_money_matches_baseline_and_auxiliary_capex_is_consistent(self) -> None:
        base = money(scenario_definitions()["Case 0: 85 tools, 2-way wet (3+2 = 5)"]["counts"], 360)
        c0 = case_money(5, with_aux=False)
        for k in ("staff", "open", "year", "open, AI", "year, AI", "design", "chip"):
            self.assertEqual(c0[k], base[k], k)

        c3a = case_money(8, with_aux=True)
        c3b = case_money(9, with_aux=True)
        self.assertEqual((c0["tools"], c3a["tools"], c3b["tools"]), (85, 94, 95))
        self.assertGreater(c3a["open"][0], c0["open"][0])
        self.assertLess((c3b["open"][1] - c0["open"][1]) / c0["open"][1], 0.06)

        capex = aux_direct_capex_usd()
        self.assertEqual(capex["Used tools (6 aux)"], (300_000, 900_000))
        self.assertEqual(capex["Move and install (6 aux)"], (1_500_000, 3_000_000))
        self.assertEqual(capex["Direct tool subtotal"], (1_950_000, 4_800_000))

    def test_footprints_fit_inside_pocatello_fab10_and_combined_cleanroom(self) -> None:
        for name, spec in AUXILIARY_TOOLS.items():
            self.assertGreater(spec["width_m"], 0.5, name)
            self.assertGreater(spec["depth_m"], 0.5, name)
            self.assertIn(spec["basis"], ("listed", "similar", "guess"), name)
            self.assertTrue(spec["source"].startswith("https://"), name)
            self.assertTrue(spec["irc_source"].startswith("https://"), name)

        self.assertIn("Wet bench", SIZES)
        for wb, aux in ((5, False), (8, False), (9, False), (8, True), (9, True)):
            fit = floor_fit(wb, with_aux=aux)
            self.assertTrue(fit["fits_fab10_40k"], f"wb={wb}, aux={aux}: {fit}")
            self.assertTrue(fit["fits_combined_57k"], f"wb={wb}, aux={aux}: {fit}")
            self.assertLessEqual(fit["fab10_used_sqft"], POCATELLO_FAB10_CLEAN_SQFT)
            self.assertLessEqual(fit["budget_clean_sqft"][1], POCATELLO_FAB10_CLEAN_SQFT)
            self.assertLessEqual(fit["fab10_and_probe_sqft"], POCATELLO_COMBINED_CLEAN_SQFT)

    @unittest.skipUnless(shutil.which("node"), "needs Node.js")
    def test_python_floor_fit_matches_fab_layout_js(self) -> None:
        """Cross-check pure-Python floor_fit() against site/js/fab-layout.js and OSM Fab 10 polygon containment."""
        js = """
        const { FAB_TOUR_DATA } = await import(process.argv[1]);
        const { layoutFab, layoutPocatelloFab, POCATELLO_CAMPUS } = await import(process.argv[2]);
        const wetParts = [
          { name: "pre-furnace", count: 2, side: "clean" },
          { name: "front-end strip", count: 3, side: "clean" },
          { name: "salicide", count: 2, side: "metal" },
          { name: "after metal", count: 2, side: "metal" },
        ];
        const tg = FAB_TOUR_DATA.tool_groups.map((t) =>
          t.tool === "Wet bench" ? { ...t, count: 9, parts: wetParts } : t
        );
        tg.push(
          { id: "aux-s", tool: "Solvent spray, after metal", bay_id: "bay-5", archetype: "wet_bench", count: 2,
            size: { width_m: 0.91, depth_m: 0.99, height_m: 1.55 }, parts: [{ name: "after metal", count: 2, side: "metal" }] },
          { id: "aux-u", tool: "UV resist cure", bay_id: "bay-2", archetype: "strip_cluster", count: 2,
            size: { width_m: 1.10, depth_m: 1.60, height_m: 1.75 }, parts: [{ name: "UV resist cure", count: 2, side: "shared" }] },
          { id: "aux-w", tool: "Cassette and box washer", bay_id: "bay-5", archetype: "wet_bench", count: 2,
            size: { width_m: 1.68, depth_m: 1.52, height_m: 1.80 },
            parts: [{ name: "before metal", count: 1, side: "clean" }, { name: "after metal", count: 1, side: "metal" }] },
        );
        const s = layoutFab({ ...FAB_TOUR_DATA, tool_groups: tg });
        const p = layoutPocatelloFab({ ...FAB_TOUR_DATA, tool_groups: tg });
        const polys = Object.fromEntries(POCATELLO_CAMPUS.buildings.map((b) => [b.id, b.pts]));
        const inPoly = (x, z, poly) => {
          let inside = false;
          for (let i = 0; i < poly.length - 1; i++) {
            const [x1, z1] = poly[i], [x2, z2] = poly[i + 1];
            if ((z1 > z) !== (z2 > z) && x < ((x2 - x1) * (z - z1)) / (z2 - z1 + 1e-12) + x1) inside = !inside;
          }
          return inside;
        };
        let insideAll = true;
        for (const bay of Object.values(p.bays)) {
          for (const x of bay.x) for (const z of bay.z) if (!inPoly(x, z, polys[bay.buildingId])) insideAll = false;
        }
        console.log(JSON.stringify({
          schematic: s.cleanSqft, fab10: p.fab10UsedSqft, totalClean: p.cleanSqft, insideAll
        }));
        """
        urls = [(SITE / "js" / n).as_uri() for n in ("fab-tour-data.js", "fab-layout.js")]
        out = subprocess.run(["node", "--input-type=module", "-e", js, *urls], capture_output=True, text=True, check=True)
        got_js = json.loads(out.stdout)
        fit_py = floor_fit(9, with_aux=True)
        self.assertTrue(got_js["insideAll"])
        self.assertAlmostEqual(fit_py["schematic_clean_sqft"], got_js["schematic"], delta=1.0)
        self.assertAlmostEqual(fit_py["fab10_used_sqft"], got_js["fab10"], delta=1.0)
        self.assertAlmostEqual(fit_py["fab10_and_probe_sqft"], got_js["totalClean"], delta=1.0)

    def test_doc_numbers_match_model(self) -> None:
        doc = DOC_PATH.read_text(encoding="utf-8")
        for heading in (
            "# Tools We May Have Missed, and Splitting Wet Benches Four Ways",
            "## What we found",
            "## Why five wet benches cannot be split four ways",
            "## The three extra tool types",
            "## Does it still fit in the building?",
            "## Limits",
            "## Run it",
        ):
            self.assertIn(heading, doc)

        for wb, aux in ((5, False), (8, False), (9, False), (8, True), (9, True)):
            m = case_money(wb, with_aux=aux)
            fit = floor_fit(wb, with_aux=aux)
            self.assertIn(f"${r(m['open']).replace('-', '–')}M", doc)
            self.assertIn(f"${r(m['open, AI']).replace('-', '–')}M", doc)
            self.assertIn(f"${m['design'][0]:,.0f}–${m['design'][1]:,.0f}", doc)
            self.assertIn(f"{fit['budget_clean_sqft'][0]:,.0f}–{fit['budget_clean_sqft'][1]:,.0f} sq ft", doc)
            self.assertIn(f"{fit['fab10_used_sqft']:,.0f} sq ft", doc)

        for url in (
            "https://web.stanford.edu/class/ee410/cleaning.pdf",
            "https://www.intel.de/content/dam/doc/reference-guide/irc-fab-equipment-list.pdf",
            "https://www.wotol.com/product/semitool-wst-306-mg/2631312",
            "https://www.chiphistory.org/343-fusion-200-pcu-photostabilizer",
            "https://www.tarasemi.com/listings/7700345-used-semitool-storm-iii-wafer-cassette-box-clean-system",
        ):
            self.assertIn(url, doc)


if __name__ == "__main__":
    unittest.main()

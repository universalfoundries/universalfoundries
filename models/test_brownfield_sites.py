# SPDX-License-Identifier: Apache-2.0
from __future__ import annotations

import json
import subprocess
import sys
import unittest
from pathlib import Path

from brownfield_sites import (
    DEFAULT_PATH,
    POSTURES,
    campus_osm_summary,
    evaluate_all,
    evaluate_option,
    evaluate_tariff,
    excess_shell_annual_cost,
    load_assumptions,
    pv_annuity_factor,
)
from public_fab_budget import US, base_plan, opening_cost, running_cost
from used_tool_fab import DEFAULT_PATH as USED_TOOL_PATH, plan_85

DOC_PATH = Path(__file__).resolve().parent.parent / "docs" / "eugene-and-brownfield-costs.md"


class BrownfieldSitesTests(unittest.TestCase):
    def setUp(self) -> None:
        self.cfg = load_assumptions()
        self.used_cfg = json.loads(USED_TOOL_PATH.read_text(encoding="utf-8"))
        self.budget_cfg = base_plan()
        self.report = evaluate_all(self.cfg, self.used_cfg, self.budget_cfg)

    def test_json_assumptions_schema_and_public_boundary(self) -> None:
        self.assertIn("SCOPE.md", self.cfg["_meta"]["public_boundary"])
        self.assertEqual(
            [o["id"] for o in self.cfg["options"]],
            ["new_greenfield", "leased_carveout", "pocatello_id", "eugene_or"],
        )
        for opt in self.cfg["options"]:
            parts_sum = (
                opt["active_cleanroom_sqft"]
                + opt["active_support_sqft"]
                + opt["idle_cleanroom_sqft"]
                + opt["excess_nonclean_sqft"]
            )
            self.assertEqual(parts_sum, opt["total_sqft"], msg=f"Area mismatch on {opt['id']}")
            self.assertLessEqual(opt["acquisition_usd"][0], opt["acquisition_usd"][1])

    def test_osm_footprint_sanity_for_pocatello_and_eugene(self) -> None:
        poc = campus_osm_summary(self.cfg, "pocatello_id")
        eug = campus_osm_summary(self.cfg, "eugene_or")

        # Pocatello: 9 mapped main building ways = 385,588 sq ft; Fab 10 way/610295141 = 93,704 sq ft
        self.assertEqual(poc["building_way_count"], 9)
        self.assertEqual(poc["primary_fab_way"], 610295141)
        self.assertEqual(poc["primary_fab_footprint_sqft"], 93704)
        self.assertEqual(poc["ground_footprint_sqft"], 385588)
        self.assertEqual(poc["substation_way"], 591053340)
        self.assertEqual(poc["substation_voltage_kv"], 138)
        self.assertGreater(poc["implied_effective_floors"], 1.2)
        self.assertLess(poc["implied_effective_floors"], 2.0)

        # Eugene: 9 mapped building/connector ways = 345,150 sq ft across 3+ levels -> ~1.19M gross sq ft
        self.assertEqual(eug["building_way_count"], 9)
        self.assertEqual(eug["primary_fab_way"], 417514357)
        self.assertEqual(eug["primary_fab_footprint_sqft"], 243887)
        self.assertEqual(eug["ground_footprint_sqft"], 345150)
        self.assertEqual(eug["substation_way"], 982440460)
        self.assertEqual(eug["substation_voltage_kv"], 115)
        self.assertGreater(eug["implied_effective_floors"], 3.0)
        self.assertLess(eug["implied_effective_floors"], 4.0)

        # Verify every OSM bounding box lies in expected city coordinates and has positive dimensions
        for key, lat_bounds, lon_bounds in (
            ("pocatello_id", (42.85, 42.88), (-112.43, -112.40)),
            ("eugene_or", (44.03, 44.05), (-123.20, -123.16)),
        ):
            for b in self.cfg["campuses"][key]["osm_buildings"]:
                min_lat, min_lon, max_lat, max_lon = b["bbox"]
                self.assertGreater(max_lat, min_lat)
                self.assertGreater(max_lon, min_lon)
                self.assertGreaterEqual(min_lat, lat_bounds[0])
                self.assertLessEqual(max_lat, lat_bounds[1])
                self.assertGreaterEqual(min_lon, lon_bounds[0])
                self.assertLessEqual(max_lon, lon_bounds[1])
                self.assertGreater(b["obb_m"][0], 0)
                self.assertLessEqual(b["obb_m"][0], b["obb_m"][1])

    def test_tariffs_by_hand(self) -> None:
        ref = evaluate_tariff(self.cfg, "us_industrial_reference")
        idaho = evaluate_tariff(self.cfg, "idaho_power_schedule_19")
        eweb = evaluate_tariff(self.cfg, "eweb_schedule_g3_primary")

        self.assertAlmostEqual(ref.annual_gwh[0], 2.2 * 8.76, places=4)
        self.assertAlmostEqual(ref.annual_gwh[1], 3.5 * 8.76, places=4)
        # Both hydro-influenced Northwest utilities are cheaper than the 8.5-11.5 c/kWh US industrial baseline
        for i in (0, 1):
            self.assertLess(idaho.annual_usd[i], eweb.annual_usd[i])
            self.assertLess(eweb.annual_usd[i], ref.annual_usd[i])
            self.assertLess(idaho.delta_vs_us_ref_usd[i], 0.0)
            self.assertLess(eweb.delta_vs_us_ref_usd[i], 0.0)
        self.assertEqual([round(x, 1) for x in idaho.effective_cents_per_kwh], [7.1, 7.5])
        self.assertEqual([round(x, 1) for x in eweb.effective_cents_per_kwh], [7.7, 8.0])

    def test_excess_shell_postures_ordering_and_arithmetic(self) -> None:
        for site_id in ("pocatello_id", "eugene_or"):
            opt = next(o for o in self.cfg["options"] if o["id"] == site_id)
            costs = {p: excess_shell_annual_cost(self.cfg, opt, posture=p) for p in POSTURES}
            for i in (0, 1):
                self.assertLess(costs["subleased_or_trimmed"][i], costs["mothballed"][i])
                self.assertLess(costs["mothballed"][i], costs["conditioned_idle"][i])

        poc_opt = next(o for o in self.cfg["options"] if o["id"] == "pocatello_id")
        eug_opt = next(o for o in self.cfg["options"] if o["id"] == "eugene_or")
        poc_moth = excess_shell_annual_cost(self.cfg, poc_opt, "mothballed")
        eug_moth = excess_shell_annual_cost(self.cfg, eug_opt, "mothballed")
        # By hand: 23,500 * $4 + 475,000 * $1.50 = $806,500; 23,500 * $9 + 475,000 * $3.40 = $1,826,500
        self.assertAlmostEqual(poc_moth[0], 806500.0)
        self.assertAlmostEqual(poc_moth[1], 1826500.0)
        # By hand: 129,500 * $4 + 1,005,000 * $1.75 = $2,276,750; 129,500 * $9 + 1,005,000 * $3.90 = $5,085,000
        self.assertAlmostEqual(eug_moth[0], 2276750.0)
        self.assertAlmostEqual(eug_moth[1], 5085000.0)

    def test_greenfield_matches_used_tool_fab_baseline(self) -> None:
        for speedup in (1.0, 10.0):
            ev = evaluate_option(self.cfg, self.used_cfg, self.budget_cfg, "new_greenfield", speedup=speedup)
            b_new = plan_85(self.used_cfg, self.budget_cfg, case="new_site", speedup=speedup)
            self.assertAlmostEqual(ev.opening_usd[0], opening_cost(b_new, US, "low"), places=2)
            self.assertAlmostEqual(ev.opening_usd[1], opening_cost(b_new, US, "high"), places=2)
            self.assertAlmostEqual(ev.net_annual_usd[0], running_cost(b_new, US, "low"), places=2)
            self.assertAlmostEqual(ev.net_annual_usd[1], running_cost(b_new, US, "high"), places=2)
            self.assertEqual(ev.npv_savings_vs_new_usd, (0.0, 0.0))

    def test_pocatello_beats_new_and_eugene_while_unmothballed_free_eugene_loses_to_new(self) -> None:
        pv_f = pv_annuity_factor(10, 0.05)
        self.assertAlmostEqual(pv_f, 7.7217349, places=5)

        for speedup in (1.0, 10.0):
            leased = evaluate_option(self.cfg, self.used_cfg, self.budget_cfg, "leased_carveout", speedup=speedup)
            poc = evaluate_option(self.cfg, self.used_cfg, self.budget_cfg, "pocatello_id", speedup=speedup)
            eug = evaluate_option(self.cfg, self.used_cfg, self.budget_cfg, "eugene_or", speedup=speedup)
            eug_free_cond = evaluate_option(
                self.cfg,
                self.used_cfg,
                self.budget_cfg,
                "eugene_or",
                speedup=speedup,
                posture="conditioned_idle",
                acquisition_override_usd=(0.0, 0.0),
            )
            for i in (0, 1):
                # Leased right-sized carve-out and Pocatello both save tens of $M vs. new greenfield
                self.assertGreater(leased.npv_savings_vs_new_usd[i], 55e6)
                self.assertGreater(poc.npv_savings_vs_new_usd[i], 45e6)
                # Pocatello strictly beats Eugene on opening cost, annual cost, and 10-yr NPV
                self.assertLess(poc.opening_usd[i], eug.opening_usd[i])
                self.assertLess(poc.net_annual_usd[i], eug.net_annual_usd[i])
                self.assertLess(poc.npv_10yr_usd[i], eug.npv_10yr_usd[i])
                # Even donated FREE ($0), un-mothballed Eugene costs MORE in 10-yr NPV than building new
                self.assertLess(eug_free_cond.npv_savings_vs_new_usd[i], -30e6)

        # At today's 189 staff high end, even mothballed Eugene ($20M buy or $0 free) costs more than building new
        eug_today = evaluate_option(self.cfg, self.used_cfg, self.budget_cfg, "eugene_or", speedup=1.0)
        self.assertEqual([round(x / 1e6) for x in eug_today.npv_savings_vs_new_usd], [12, -25])
        self.assertLess(eug_today.breakeven_acquisition_vs_new_usd[1], 0.0)

    def test_cli_text_and_json_modes(self) -> None:
        proc_txt = subprocess.run(
            [sys.executable, str(DEFAULT_PATH.with_name("brownfield_sites.py"))],
            check=True,
            capture_output=True,
            text=True,
        )
        self.assertIn("way/417514357", proc_txt.stdout)
        self.assertIn("way/610295141", proc_txt.stdout)

        proc_json = subprocess.run(
            [sys.executable, str(DEFAULT_PATH.with_name("brownfield_sites.py")), "--json"],
            check=True,
            capture_output=True,
            text=True,
        )
        parsed = json.loads(proc_json.stdout)
        self.assertIn("campuses_osm", parsed)
        self.assertEqual(len(parsed["scenarios"]["us_today_189_staff"]), 6)

    def test_doc_numbers_and_osm_ids_stay_in_sync_with_model(self) -> None:
        doc = DOC_PATH.read_text(encoding="utf-8")
        # Required headings
        for heading in (
            "# Two Empty US Fabs, and What Oversized Buildings Cost to Keep",
            "## What we found",
            "## What empty halls cost each year",
            "## Restarting a fab after one year cold vs. eighteen",
            "## When an oversized shell still beats a new building",
            "## Limits",
            "## Run it",
        ):
            self.assertIn(heading, doc)

        # OSM ways and exact ground footprints
        for token in (
            "way/610295141",
            "way/610295139",
            "way/591053340",
            "385,588 sq ft",
            "93,704 sq ft",
            "way/417514357",
            "way/417514355",
            "way/417514360",
            "way/982440460",
            "way/982649028",
            "way/982649029",
            "way/116419650",
            "345,150 sq ft",
            "243,887 sq ft",
        ):
            self.assertIn(token, doc)

        # Verify key computed table numbers in doc match model outputs
        today = {r["option_id"]: r for r in self.report["scenarios"]["us_today_189_staff"]}
        ai = {r["option_id"]: r for r in self.report["scenarios"]["us_10x_ai_19_staff"]}

        def m_range(pair: list[float], dec: int = 0) -> str:
            return f"{pair[0] / 1e6:,.{dec}f}–{pair[1] / 1e6:,.{dec}f}"

        self.assertIn(m_range(today["new_greenfield"]["opening_usd"]), doc)  # 367–1,031
        self.assertIn(m_range(today["new_greenfield"]["npv_10yr_usd"]), doc)  # 780–1,601
        self.assertIn(m_range(today["leased_carveout"]["opening_usd"]), doc)  # 271–804
        self.assertIn(m_range(today["leased_carveout"]["npv_10yr_usd"]), doc)  # 693–1,389
        self.assertIn(m_range(today["pocatello_id"]["opening_usd"]), doc)  # 292–878
        self.assertIn(m_range(today["pocatello_id"]["npv_10yr_usd"]), doc)  # 710–1,453
        self.assertIn(m_range(today["eugene_or"]["opening_usd"]), doc)  # 338–1,025
        self.assertIn(m_range(today["eugene_or"]["npv_10yr_usd"]), doc)  # 768–1,626
        self.assertIn(m_range(ai["pocatello_id"]["opening_usd"]), doc)  # 191–588
        self.assertIn(m_range(ai["pocatello_id"]["npv_10yr_usd"]), doc)  # 431–985
        self.assertIn(m_range(ai["eugene_or"]["opening_usd"]), doc)  # 219–677
        self.assertIn(m_range(ai["eugene_or"]["npv_10yr_usd"]), doc)  # 472–1,101
        self.assertIn(m_range(self.report["excess_shell_postures_usd_per_year"]["pocatello_id"]["mothballed"], 2), doc)
        self.assertIn(m_range(self.report["excess_shell_postures_usd_per_year"]["eugene_or"]["mothballed"], 2), doc)
        self.assertIn(m_range(self.report["excess_shell_postures_usd_per_year"]["eugene_or"]["conditioned_idle"], 2), doc)

    def test_pocatello_and_eugene_opening_and_npv_by_hand(self) -> None:
        b_ex = plan_85(self.used_cfg, self.budget_cfg, case="existing_cleanroom", speedup=1.0)
        base_open_lo = opening_cost(b_ex, US, "low")
        base_yr_lo = running_cost(b_ex, US, "low")
        build_cfg = {**b_ex, "running": b_ex["build_phase"]["running"]}
        build_burn_lo = running_cost(build_cfg, US, "low") * b_ex["build_phase"]["share_of_running_cost"]["low"]

        poc = evaluate_option(self.cfg, self.used_cfg, self.budget_cfg, "pocatello_id", speedup=1.0)
        # Low end by hand: base_open + $8M acq + $7M*1.25 restart + 0.25 yr * build_burn + $0.8065M * (3 + 0.25) yrs
        expected_poc_open_lo = base_open_lo + 8e6 + 7e6 * 1.25 + 0.25 * build_burn_lo + 806500.0 * 3.25
        self.assertAlmostEqual(poc.opening_usd[0], expected_poc_open_lo, places=2)

        idaho = evaluate_tariff(self.cfg, "idaho_power_schedule_19")
        expected_poc_yr_lo = base_yr_lo + 806500.0 + idaho.delta_vs_us_ref_usd[0]
        self.assertAlmostEqual(poc.net_annual_usd[0], expected_poc_yr_lo, places=2)
        self.assertAlmostEqual(
            poc.npv_10yr_usd[0],
            expected_poc_open_lo + pv_annuity_factor(10, 0.05) * expected_poc_yr_lo,
            places=2,
        )

    def test_doc_relative_links_exist_on_disk(self) -> None:
        import re

        doc = DOC_PATH.read_text(encoding="utf-8")
        links = re.findall(r"\]\((?!https?://|mailto:|#)([^)#]+)", doc)
        self.assertGreaterEqual(len(links), 6)
        for rel in links:
            target = (DOC_PATH.parent / rel).resolve()
            self.assertTrue(target.exists(), msg=f"Broken relative link in doc: {rel} -> {target}")


if __name__ == "__main__":
    unittest.main()

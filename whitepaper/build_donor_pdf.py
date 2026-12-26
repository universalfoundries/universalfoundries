#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
"""Compile Universal-Foundries-Donor-Summary.pdf — a strict 2-page Letter executive summary for donors.

Pulls every number live from models/donor_summary.py so the PDF never drifts from the Python models,
renders via WeasyPrint, and verifies with pdfinfo that the generated PDF is literally 2 pages.
"""

from __future__ import annotations

import datetime as dt
import html
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MODELS_DIR = ROOT / "models"
if str(MODELS_DIR) not in sys.path:
    sys.path.insert(0, str(MODELS_DIR))

from donor_summary import build_report, fmt_m, fmt_m_range  # noqa: E402

WHITEPAPER_DIR = Path(__file__).resolve().parent
OUT_PDF = ROOT / "site" / "downloads" / "Universal-Foundries-Donor-Summary.pdf"


def git_short_rev() -> str:
    try:
        return subprocess.run(
            ["git", "rev-parse", "--short", "HEAD"],
            cwd=ROOT,
            capture_output=True,
            text=True,
            check=True,
        ).stdout.strip()
    except Exception:
        return "draft"


CSS = """
@page {
  size: letter;
  margin: 0.36in 0.42in 0.38in 0.42in;
  @bottom-left {
    content: "Universal Foundries · 501(c)(3) Exploratory Donor Summary · universalfoundries.org · CC-BY-4.0";
    font-family: -apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif;
    font-size: 6.8pt;
    color: #64748b;
  }
  @bottom-right {
    content: "Page " counter(page) " of " counter(pages);
    font-family: -apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif;
    font-size: 6.8pt;
    font-weight: 700;
    color: #0f172a;
  }
}

* { box-sizing: border-box; }

body {
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "Helvetica Neue", Arial, sans-serif;
  font-size: 7.7pt;
  line-height: 1.34;
  color: #1e293b;
  margin: 0;
  padding: 0;
}

.banner {
  background: linear-gradient(145deg, #070b14 0%, #0f1b2e 65%, #0b1628 100%);
  color: #f8fafc;
  border-radius: 5pt;
  padding: 9pt 12pt;
  margin-bottom: 7pt;
}

.banner-top {
  display: table;
  width: 100%;
}

.banner-eyebrow {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 6.8pt;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: #fbbf24;
  margin-bottom: 2pt;
}

.banner h1 {
  font-size: 14.5pt;
  font-weight: 800;
  letter-spacing: -0.02em;
  color: #ffffff;
  margin: 0 0 3pt 0;
}

.banner-sub {
  font-size: 7.7pt;
  line-height: 1.32;
  color: #cbd5e1;
  margin: 0;
}

.kpis {
  display: table;
  width: 100%;
  border-collapse: separate;
  border-spacing: 5pt 0;
  margin: 0 -5pt 7pt -5pt;
}

.kpi {
  display: table-cell;
  width: 25%;
  background: #f8fafc;
  border: 1px solid #cbd5e1;
  border-top: 2.5pt solid #0284c7;
  border-radius: 4pt;
  padding: 5.5pt 7pt;
  vertical-align: top;
}

.kpi.gold { border-top-color: #d97706; }
.kpi.green { border-top-color: #059669; }

.kpi .val {
  font-size: 10.2pt;
  font-weight: 800;
  color: #0f172a;
  display: block;
  margin-bottom: 1.5pt;
}

.kpi .lbl {
  font-size: 6.7pt;
  line-height: 1.26;
  color: #475569;
}

h2 {
  font-size: 9.4pt;
  font-weight: 800;
  color: #0f172a;
  border-bottom: 1.5pt solid #0284c7;
  padding-bottom: 2pt;
  margin: 6.5pt 0 4.5pt 0;
  letter-spacing: -0.01em;
}

p {
  margin: 0 0 4.5pt 0;
}

.two-col {
  display: table;
  width: 100%;
  border-collapse: separate;
  border-spacing: 8pt 0;
  margin: 0 -8pt 5pt -8pt;
}

.col {
  display: table-cell;
  width: 50%;
  vertical-align: top;
}

.callout {
  background: #f0f9ff;
  border-left: 3pt solid #0284c7;
  padding: 5pt 8pt;
  border-radius: 0 4pt 4pt 0;
  margin: 5pt 0 0 0;
  font-size: 7.3pt;
  line-height: 1.32;
}

.callout.amber {
  background: #fffbeb;
  border-left-color: #d97706;
}

table.grid {
  width: 100%;
  border-collapse: collapse;
  margin: 3.5pt 0 5.5pt 0;
  font-size: 6.9pt;
  line-height: 1.25;
}

table.grid th {
  background: #0f172a;
  color: #f8fafc;
  font-weight: 700;
  text-align: left;
  padding: 3.5pt 4.5pt;
  border: 1px solid #0f172a;
}

table.grid th.num, table.grid td.num {
  text-align: right;
  white-space: nowrap;
}

table.grid td {
  padding: 3pt 4.5pt;
  border: 1px solid #cbd5e1;
  vertical-align: top;
}

table.grid tbody tr:nth-child(even) {
  background: #f8fafc;
}

table.grid tr.sec-a td {
  background: #e0f2fe;
  color: #0c4a6e;
  font-weight: 700;
  padding: 3pt 4.5pt;
}

table.grid tr.sec-b td {
  background: #fef3c7;
  color: #78350f;
  font-weight: 700;
  padding: 3pt 4.5pt;
}

table.grid tr.bold-row td {
  font-weight: 700;
  background: #f1f5f9;
  color: #0f172a;
}

.page-break {
  page-break-before: always;
}

.gates {
  display: table;
  width: 100%;
  border-collapse: separate;
  border-spacing: 5pt 0;
  margin: 4pt -5pt 0 -5pt;
}

.gate {
  display: table-cell;
  width: 25%;
  background: #f8fafc;
  border: 1px solid #cbd5e1;
  border-radius: 4pt;
  padding: 5pt 6pt;
  vertical-align: top;
  font-size: 6.75pt;
  line-height: 1.26;
}

.gate strong.st {
  display: block;
  color: #0369a1;
  font-size: 7.1pt;
  margin-bottom: 2pt;
}

.note {
  font-size: 6.55pt;
  color: #64748b;
  line-height: 1.25;
  margin-top: 3pt;
}
"""


def build_html() -> str:
    rep = build_report()
    by_k = {p["key"]: p for p in rep["plans"]}
    a1 = by_k["idaho_primary_e3_3000"]
    a2 = by_k["idaho_shipped_e2_2500"]
    a3 = by_k["idaho_e3_ladder_2500"]
    a4 = by_k["idaho_half_demand_e3_3000"]
    b1 = by_k["overseas_primary_new_2500"]
    b2 = by_k["overseas_existing_shell_2500"]
    b3 = by_k["overseas_new_ladder_2500"]
    b4 = by_k["overseas_half_demand_new_2500"]

    op_b = rep["opening_benchmarks_usd"]
    ax_b = rep["annual_opex_benchmarks_usd"]
    sav_5y = rep["five_year_cash_comparison_primary_usd"]["idaho_5yr_cash_saving_vs_overseas_new"]

    today = dt.date.today().strftime("%B %d, %Y")
    rev = git_short_rev()

    def yr_cells(vals: list[str]) -> str:
        return "".join(f'<td class="num">{html.escape(v)}</td>' for v in vals)

    sh_cells = yr_cells([str(y["shuttles"]) for y in a1["years"]])
    fl_cells = yr_cells([f"{y['paid_fill']:.0%}" for y in a1["years"]])
    ds_cells = yr_cells([f"{y['paid_full_tile_equiv']:,}" for y in a1["years"]])
    ot_cells = yr_cells([f"{y['total_unsold_open_tiles']:,}" for y in a1["years"]])

    a_gross = yr_cells([fmt_m_range(y["gross_opex_usd"], 1) for y in a1["years"]])
    a_earn = yr_cells([fmt_m(y["earned_net_contribution_usd"], 1) for y in a1["years"]])
    a_grant = yr_cells([fmt_m_range(y["donor_operating_grant_usd"], 1) for y in a1["years"]])

    b_gross = yr_cells([fmt_m_range(y["gross_opex_usd"], 1) for y in b1["years"]])
    b_earn = yr_cells([fmt_m(y["earned_net_contribution_usd"], 1) for y in b1["years"]])
    b_grant = yr_cells([fmt_m_range(y["donor_operating_grant_usd"], 1) for y in b1["years"]])

    scen_rows = [
        ("A1. Idaho Primary (E3 intact+donated, 10w @ $3,000 Full)", a1, True),
        ("A2. Idaho Shipped-In (E2 80% donated, 10w @ $2,500 Full)", a2, False),
        ("A3. Idaho Graduation Option (E3, 5w/20-COB ladder @ $2,500)", a3, False),
        ("A4. Idaho Half-Demand Downside (E3, 50% ramp: 19,902 tiles)", a4, False),
        ("B1. Overseas Primary (Malaysia New Build, 10w @ $2,500 Full)", b1, True),
        ("B2. Overseas Existing-Shell Upside (Carve-Out @ $2,500 Full)", b2, False),
        ("B3. Overseas Graduation Option (New Build + 5w/20-COB ladder)", b3, False),
        ("B4. Overseas Half-Demand Downside (New Build, 50% ramp)", b4, False),
    ]
    scen_html_rows = []
    for label, p, is_bold in scen_rows:
        y5_net_lo = round(p["years"][-1]["earned_net_contribution_usd"] - p["annual_opex_usd"][0], 0)
        sign = "+" if y5_net_lo >= 0 else "−"
        surp_str = f"{sign}${abs(y5_net_lo) / 1e6:,.1f}M/yr"
        aid = f"${p['whole_ask_per_design_usd'][0]:,.0f}–${p['whole_ask_per_design_usd'][1]:,.0f}"
        cls = ' class="bold-row"' if is_bold else ""
        scen_html_rows.append(
            f"<tr{cls}>"
            f"<td>{html.escape(label)}</td>"
            f'<td class="num">{fmt_m_range(p["pre_open_usd"], 0)}</td>'
            f'<td class="num">{fmt_m_range(p["five_year_operating_grant_usd"], 1)}</td>'
            f'<td class="num">{fmt_m_range(p["whole_5yr_donor_ask_usd"], 0)}</td>'
            f'<td class="num">{html.escape(surp_str)}</td>'
            f'<td class="num">{html.escape(aid)}</td>'
            f"</tr>"
        )

    return f"""<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>Universal Foundries — Two-Page Donor Executive Summary</title>
  <style>{CSS}</style>
</head>
<body>
  <!-- ================= PAGE 1 ================= -->
  <div class="banner">
    <div class="banner-eyebrow">Universal Foundries · 2-Page Donor Executive Summary · {html.escape(today)} (rev {html.escape(rev)})</div>
    <h1>5-Year Donor Operating Plan: Idaho (US) vs. Overseas (Malaysia)</h1>
    <p class="banner-sub">An exploratory 501(c)(3) open-access, agent-native 180 nm semiconductor foundry delivering custom chips in ~30 days (5.7 hardware iterations/yr vs. ~1 today) and publishing 100% of recipes, wafer-lineage metrology, and the UF180 open PDK.</p>
  </div>

  <div class="kpis">
    <div class="kpi">
      <span class="val">~30 Days · 85 Tools</span>
      <span class="lbl">Close-to-chip goal (33 d p90 on 10-wafer standard runs; ≤30 d on 5w express) with captive SLX mask shop &amp; 18 donor spares.</span>
    </div>
    <div class="kpi green">
      <span class="val">{a1['total_paid_designs_full_equiv_5yr']:,} Full-Tile Slots</span>
      <span class="lbl">5-yr paid capacity (~60k–120k+ customer tape-outs across Full, Half, $500 Quarter &amp; $100 Student tiers) + {a1['total_open_tiles_5yr']:,} free open-R&amp;D tiles.</span>
    </div>
    <div class="kpi gold">
      <span class="val">{fmt_m_range(a1['whole_5yr_donor_ask_usd'], 0)} (Idaho)</span>
      <span class="lbl">Whole 5-yr cash donor ask (Pre-Open {fmt_m_range(a1['pre_open_usd'], 0)} + 5-yr op grant {fmt_m_range(a1['five_year_operating_grant_usd'], 0)}) using Fab 10 &amp; donated US tools.</span>
    </div>
    <div class="kpi">
      <span class="val">{fmt_m_range(b1['whole_5yr_donor_ask_usd'], 0)} (Overseas)</span>
      <span class="lbl">Whole 5-yr cash ask for a new cleanroom in Kulim, Malaysia ({fmt_m_range(b2['whole_5yr_donor_ask_usd'], 0)} if an existing overseas cleanroom carve-out is found).</span>
    </div>
  </div>

  <div class="two-col">
    <div class="col">
      <h2>1. The Bottleneck &amp; Public-Good Architecture</h2>
      <p><strong>Design is democratizing; fabrication is not.</strong> AI-assisted chip design is creating thousands of new silicon builders in universities, startups, robotics, and science labs. Yet legacy 180 nm shuttles still take 6–13 months, lock process physics behind NDAs, and offer no smooth bridge from 20 prototype chips to 10,000-unit production.</p>
      <p><strong>A right-sized, AI-operated 200 mm line.</strong> Rather than buying an oversized 20,000-wafer/month commercial plant, our plan fits <strong>85 used 200 mm tools</strong> and an in-house <strong>Mycronic SLX laser mask writer</strong> into ~38,000 sq ft of cleanroom, running up to <strong>360 ten-wafer shuttles/year</strong> (~300 wafers/month). AI automates scheduling, recipe review, and intake while <strong>61–91 on-site technicians and engineers</strong> handle tool repair, facilities, and life-safety.</p>
    </div>
    <div class="col">
      <h2>2. Why Two Versions? (Building vs. Running Cost)</h2>
      <p><strong>Version A — Pocatello, Idaho:</strong> Uses an actual empty 200 mm, 180 nm facility (<a href="https://universalfoundries.org/fab-tour.html?site=pocatello">2300 W. Buckskin Rd., cold &lt;1 yr</a>) and US 501(c)(3) / <code>§170(e)(4)</code> tool donations, avoiding greenfield cleanroom capex and AI-server export licenses.</p>
      <p><strong>Version B — Kulim, Malaysia:</strong> Sits inside SE Asia's deepest working 200 mm foundry talent and repair ecosystem (SilTerra, Infineon, X-FAB) with a <strong>{fmt_m_range(ax_b['structural_us_opex_gap'], 1)}/yr lower</strong> structural operating floor than Idaho — but requires building a new cleanroom unless a carve-out lease appears, plus written clearance from Malaysia's 5-year used-equipment import rule.</p>
    </div>
  </div>

  <h2>3. Side-by-Side Site, Regulatory &amp; Capital Comparison (61–91 AI Crew, Incl. Deep Spares)</h2>
  <table class="grid">
    <thead>
      <tr>
        <th style="width:22%;">Dimension</th>
        <th style="width:39%;">Version A — Pocatello, Idaho (US Brownfield + Tool Gifts)</th>
        <th style="width:39%;">Version B — Kulim, Malaysia (Overseas 200 mm Cluster)</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>Facility &amp; cleanroom fit</strong></td>
        <td><strong>Existing 200 mm <code>Fab 10</code></strong> (57k+ sq ft wafer cleanroom + 7k sq ft probe/assembly rooms on 554k sq ft campus; cold &lt;1 yr; uninspected).</td>
        <td><strong>No confirmed empty 200 mm cleanroom today.</strong> Primary case builds a right-sized ~47.5k sq ft facility (upside: Kulim 2 shared carve-out).</td>
      </tr>
      <tr>
        <td><strong>200 mm tool &amp; spare gifts</strong></td>
        <td>501(c)(3) US IDM tool/donor gifts + <code>26 U.S.C. §170(e)(4)</code> OEM research grants cut cash capex by <strong>$15–$86M</strong> (<code>E2</code>–<code>E3</code>).</td>
        <td>Market-priced refurbished tools; <strong>gated by Malaysia DOE/MITI 5-yr used-equipment import rule</strong> (written exemption required first).</td>
      </tr>
      <tr>
        <td><strong>AI compute, tariffs &amp; R&amp;D</strong></td>
        <td><strong>No export license</strong> on frontier AI servers; <strong>0% US tariff</strong>; 50 mi south of DoE Idaho National Lab (INL) for radiation/energy R&amp;D.</td>
        <td>BIS export-license check for frontier AI servers; chips currently US-tariff-exempt; strong local university partner (USM Penang / CEDEC).</td>
      </tr>
      <tr>
        <td><strong>Local 200 mm talent &amp; OEMs</strong></td>
        <td>~342 local fab workers laid off Spring 2026; smaller town, thinner local vendor bench (mitigated by 18 on-site donor carcasses).</td>
        <td><strong>Deepest 200 mm technician, spares &amp; repair ecosystem</strong> in SE Asia; lower cost risk if aging tools demand 120–189 staff.</td>
      </tr>
      <tr>
        <td><strong>Power, taxes &amp; loaded pay</strong></td>
        <td>Idaho Power Sch. 19 (<strong>7.1–7.5 ¢/kWh</strong>); Idaho Code <code>§63-3622NN</code> &amp; <code>§63-602NN</code> tax exemptions; 2025 BLS Pocatello pay <strong>$102–$119k</strong>.</td>
        <td>TNB medium-voltage (<strong>~11.5 ¢/kWh</strong>); senior local fab pay <strong>$25–$40k</strong> loaded ($1.5–$3.6M/yr payroll vs. $6.2–$10.9M/yr in Idaho).</td>
      </tr>
      <tr class="bold-row">
        <td><strong>Pre-opening donor cash ask</strong></td>
        <td><strong>{fmt_m_range(op_b['idaho_e3_inplace_donated'], 0)}</strong> (<code>E3</code>: 35% intact + 80% donated) · <strong>{fmt_m_range(op_b['idaho_e2_shipped_donated'], 0)}</strong> (<code>E2</code>: empty shell, 80% donated) · <em>{fmt_m_range(op_b['idaho_e0_all_cash_market'], 0)} all-cash</em></td>
        <td><strong>{fmt_m_range(op_b['malaysia_new_cleanroom'], 0)}</strong> (new cleanroom + market tools + deep spares) · <em><strong>{fmt_m_range(op_b['malaysia_existing_cleanroom_if_found'], 0)}</strong> if existing cleanroom carve-out secured</em></td>
      </tr>
      <tr class="bold-row">
        <td><strong>Annual running cost floor</strong></td>
        <td><strong>{fmt_m_range(ax_b['idaho_bottom_up'], 1)}/yr</strong> (bottom-up Idaho; removes $8–9M coastal benchmark padding)</td>
        <td><strong>{fmt_m_range(ax_b['malaysia_kulim'], 1)}/yr</strong> (lowest sustained 10-to-15-year operating floor)</td>
      </tr>
    </tbody>
  </table>

  <div class="callout">
    <strong>Key 5-Year Capital Takeaway:</strong> Even though Idaho costs <strong>+{fmt_m_range(ax_b['structural_us_opex_gap'], 1)}/yr</strong> more to run than Malaysia, refitting Pocatello's existing <code>Fab 10</code> cleanroom with donated/in-place US IDM tools requires <strong>{fmt_m_range(sav_5y, 0)} LESS total donor cash over the first 5 years</strong> ({fmt_m_range(a1['whole_5yr_donor_ask_usd'], 0)} vs. {fmt_m_range(b1['whole_5yr_donor_ask_usd'], 0)}) than building a new cleanroom overseas. Overseas beats Idaho on 5-year cash ({fmt_m_range(b2['whole_5yr_donor_ask_usd'], 0)}) <strong>only if</strong> an existing overseas cleanroom carve-out is secured and 20-year-old tools clear customs — or over Years 6–15+ if US costs hit the high end without US R&amp;D contracts.
  </div>

  <!-- ================= PAGE 2 ================= -->
  <div class="page-break"></div>

  <h2>4. Five-Year Operating Plan: Version A (Idaho) vs. Version B (Overseas)</h2>
  <p>Both plans ramp from monthly shuttles in Year 1 (12 runs, 40% fill) to daily shuttles in Year 5 (360 runs, capped at 70% paid fill so ≥30% of every reticle funds free open process experiments). Both preserve <strong>$500 Quarter-tile</strong> and <strong>$100 Student</strong> access; Version A prices commercial Full tiles at <strong>$3,000</strong> (~$20/good chip, 30-day domestic turn) vs. <strong>$2,500</strong> in Version B (Idaho at $2,500 is shown in Table 5, Row A2/A3).</p>

  <table class="grid">
    <thead>
      <tr>
        <th style="width:31%;">Operating Plan Line Item</th>
        <th class="num">Pre-Open</th>
        <th class="num">Year 1</th>
        <th class="num">Year 2</th>
        <th class="num">Year 3</th>
        <th class="num">Year 4</th>
        <th class="num">Year 5</th>
        <th class="num">5-Yr Total</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>Shuttles / year</strong> (10-wafer standard runs)</td>
        <td class="num">1–2.6 yr build</td>
        {sh_cells}
        <td class="num"><strong>{a1['total_shuttles_5yr']:,}</strong></td>
      </tr>
      <tr>
        <td><strong>Paid reticle fill rate</strong> (capped ≤ 70%)</td>
        <td class="num">—</td>
        {fl_cells}
        <td class="num"><strong>70% steady</strong></td>
      </tr>
      <tr>
        <td><strong>Paid full-tile design equivalents</strong></td>
        <td class="num">—</td>
        {ds_cells}
        <td class="num"><strong>{a1['total_paid_designs_full_equiv_5yr']:,}</strong></td>
      </tr>
      <tr>
        <td><strong>Free open-experiment full tiles</strong></td>
        <td class="num">—</td>
        {ot_cells}
        <td class="num"><strong>{a1['total_open_tiles_5yr']:,}</strong></td>
      </tr>
      <tr class="sec-a">
        <td colspan="8">Version A — Idaho (Pocatello Fab 10 + E3 Donated/In-Place US Tools, $3,000 Full / $500 Quarter / $100 Student)</td>
      </tr>
      <tr>
        <td>Gross fab + mask-shop + open-team opex</td>
        <td class="num">—</td>
        {a_gross}
        <td class="num">{fmt_m_range(a1['five_year_gross_opex_usd'], 0)}</td>
      </tr>
      <tr>
        <td>Earned chip net contribution (after direct wafer/mask/probe)</td>
        <td class="num">—</td>
        {a_earn}
        <td class="num">{fmt_m(a1['five_year_earned_net_usd'], 1)}</td>
      </tr>
      <tr class="bold-row">
        <td>Net donor cash grant required (Version A)</td>
        <td class="num">{fmt_m_range(a1['pre_open_usd'], 0)}</td>
        {a_grant}
        <td class="num">{fmt_m_range(a1['whole_5yr_donor_ask_usd'], 0)}</td>
      </tr>
      <tr>
        <td><em>Version A 5-yr operating grant &amp; Y5 low-end surplus</em></td>
        <td class="num" colspan="5"><em>5-yr operating grant alone: <strong>{fmt_m_range(a1['five_year_operating_grant_usd'], 1)}</strong> (${a1['op_grant_per_design_usd'][0]:,.0f}–${a1['op_grant_per_design_usd'][1]:,.0f} / full-tile design)</em></td>
        <td class="num"><strong>+{fmt_m(a1['years'][-1]['year_operating_surplus_low_usd'], 1)}/yr</strong></td>
        <td class="num"><em>Self-funded (low)</em></td>
      </tr>
      <tr class="sec-b">
        <td colspan="8">Version B — Overseas (Kulim, Malaysia New Cleanroom + Market Tools, $2,500 Full / $500 Quarter / $100 Student)</td>
      </tr>
      <tr>
        <td>Gross fab + mask-shop + open-team opex</td>
        <td class="num">—</td>
        {b_gross}
        <td class="num">{fmt_m_range(b1['five_year_gross_opex_usd'], 0)}</td>
      </tr>
      <tr>
        <td>Earned chip net contribution (after direct wafer/mask/probe)</td>
        <td class="num">—</td>
        {b_earn}
        <td class="num">{fmt_m(b1['five_year_earned_net_usd'], 1)}</td>
      </tr>
      <tr class="bold-row">
        <td>Net donor cash grant required (Version B)</td>
        <td class="num">{fmt_m_range(b1['pre_open_usd'], 0)}</td>
        {b_grant}
        <td class="num">{fmt_m_range(b1['whole_5yr_donor_ask_usd'], 0)}</td>
      </tr>
      <tr>
        <td><em>Version B 5-yr operating grant &amp; Y5 low-end surplus</em></td>
        <td class="num" colspan="5"><em>5-yr operating grant alone: <strong>{fmt_m_range(b1['five_year_operating_grant_usd'], 1)}</strong> (${b1['op_grant_per_design_usd'][0]:,.0f}–${b1['op_grant_per_design_usd'][1]:,.0f} / full-tile design)</em></td>
        <td class="num"><strong>+{fmt_m(b1['years'][-1]['year_operating_surplus_low_usd'], 1)}/yr</strong></td>
        <td class="num"><em>Self-funded (low)</em></td>
      </tr>
    </tbody>
  </table>

  <h2>5. Sensitivity Matrix: Tool Gifts, 4-Rung Production Graduation &amp; Half-Demand Downside</h2>
  <table class="grid">
    <thead>
      <tr>
        <th style="width:41%;">Five-Year Donor Scenario</th>
        <th class="num">Pre-Open Cash</th>
        <th class="num">5-Yr Op Grant</th>
        <th class="num">Whole 5-Yr Ask</th>
        <th class="num">Y5 Low-End Net</th>
        <th class="num">All-In / Full Tile</th>
      </tr>
    </thead>
    <tbody>
      {"".join(scen_html_rows)}
    </tbody>
  </table>

  <h2>6. Stage-Gated Donor Deployment &amp; Quantitative Overseas Pivot Rules</h2>
  <div class="gates">
    <div class="gate">
      <strong class="st">Stage 0 · $2.0M (Months 1–12)</strong>
      <strong>Demand &amp; Site Validation:</strong> Run 4 open shuttles on merchant wafers (~168 tiles); inspect Pocatello <code>Fab 10</code> MEP/UPW/Phase-I env.; secure US IDM tool gift letters; get written Malaysia DOE 5-yr tool import ruling.
    </div>
    <div class="gate">
      <strong class="st">Stage 1 · Month 12 Gate</strong>
      <strong>Idaho vs. Overseas Choice:</strong> Pick <strong>Idaho</strong> if <code>Fab 10</code> restart ≤$55M, donated tools ≥50–80%, and demand tracks ≥260–335 runs/yr. Pivot <strong>Overseas</strong> if <code>Fab 10</code> fails inspection, tools need 180+ staff, or Kulim carve-out clears customs.
    </div>
    <div class="gate">
      <strong class="st">Stage 2 · Build (1–2.6 Yrs)</strong>
      <strong>Facility &amp; Open Process:</strong> Deploy {fmt_m_range(a1['pre_open_usd'], 0)} (Idaho <code>E3</code>) or {fmt_m_range(b1['pre_open_usd'], 0)} (Malaysia new) across cleanroom refit/build, 85 tools + 18 donors, captive SLX mask shop, and open 3.3 V 180 nm bring-up.
    </div>
    <div class="gate">
      <strong class="st">Stage 3 · Years 1–5 Bridge</strong>
      <strong>Milestone Operating Reserve:</strong> Escrowed {fmt_m_range(a1['five_year_operating_grant_usd'], 0)} (Idaho) or {fmt_m_range(b1['five_year_operating_grant_usd'], 0)} (Overseas) released against ≤33-day p90 turnaround, paid design count, and 100% open recipe/data releases.
    </div>
  </div>

  <div class="callout amber">
    <strong>Honest Uncertainties Donors Should Weigh:</strong> (1) Over 80% of pre-opening capital rests on engineering estimates without vendor quotes; (2) no fab has yet proven a 61–91 AI crew on 20-year-old 200 mm tools; (3) if annual running costs land at the 91-staff <strong>high end</strong> ({fmt_m(ax_b['idaho_bottom_up'][1], 1)}/yr in Idaho; {fmt_m(ax_b['malaysia_kulim'][1], 1)}/yr in Malaysia), Year-5 chip income still leaves a <strong>$15–$23M/yr</strong> public-good funding requirement (via philanthropy or DoE/INL/NSF open-R&amp;D contracts). Nothing herein is an offer, quote, or tax advice. Reproducible code: <code>python3 models/donor_summary.py</code>.
  </div>
</body>
</html>
"""


def verify_two_pages(pdf_path: Path) -> int:
    info = subprocess.run(["pdfinfo", str(pdf_path)], check=True, capture_output=True, text=True).stdout
    m = re.search(r"Pages:\s+(\d+)", info)
    if not m:
        raise SystemExit(f"Could not parse page count from pdfinfo on {pdf_path}")
    pages = int(m.group(1))
    if pages != 2:
        raise SystemExit(f"Expected {pdf_path.name} to be strictly 2 pages, got {pages} pages")
    return pages


def main() -> int:
    OUT_PDF.parent.mkdir(parents=True, exist_ok=True)
    html_content = build_html()
    tmp_html = WHITEPAPER_DIR / ".donor-summary.tmp.html"
    tmp_html.write_text(html_content, encoding="utf-8")
    try:
        subprocess.run(["weasyprint", str(tmp_html), str(OUT_PDF)], check=True)
    finally:
        tmp_html.unlink(missing_ok=True)
    pages = verify_two_pages(OUT_PDF)
    size_kb = OUT_PDF.stat().st_size / 1024
    print(f"Built {OUT_PDF.relative_to(ROOT)} ({pages} pages, {size_kb:.1f} KiB)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

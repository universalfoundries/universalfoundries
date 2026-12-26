#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
"""Build Universal-Foundries-Whitepaper.pdf (and a single-file .md edition) from repo docs + live models.

Single source of truth: reads Markdown memos from docs/ and executes
the models listed in MODEL_RUNS live so every number in the PDF
matches the current GitHub repository state.

Requires: pandoc and weasyprint on PATH.
"""

from __future__ import annotations

import datetime as dt
import html
import re
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DOCS = ROOT / "docs"
WHITEPAPER_DIR = Path(__file__).resolve().parent
OUT_PDF = ROOT / "site" / "downloads" / "Universal-Foundries-Whitepaper.pdf"

CHAPTERS: list[tuple[str, str]] = [
    ("1. Vision & Thesis", "vision.md"),
    ("2. The 'JLCPCB of Semiconductors' MPW Business Model", "mpw-business-model.md"),
    ("3. Standardized MPW Die-Size & Packaging Trade Study", "die-size-trade-study.md"),
    ("4. Complete Cost per Delivered QFN-48 Die (<30-Day Turn)", "cost-per-die.md"),
    ("5. Go-To-Market Small-Volume Production Ladder (10k-Unit Example)", "gtm-production-ladder.md"),
    ("6. Lean Heterogeneous Fab Strategy & KGD Yield Math", "lean-fab-strategy.md"),
    ("7. Captive Automated 180/130 nm Photomask Shop", "mask-shop.md"),
    ("8. Agent-Native Fab Control Plane Architecture", "agent-architecture.md"),
    ("9. AI Instrumentation & Control-Plane Modernization", "ai-instrumentation.md"),
    ("10. Governance, Nonprofit + Subsidiary & Sovereign Funding", "governance.md"),
    ("11. Ownership Structure & Early-Loading Commitments (Open Decisions for v2)", "ownership-and-early-loading.md"),
    ("12. Starter Process-Experiment Archetypes", "experiments.md"),
    ("13. 200 mm Fab M&A Precedents & Acquisition Targets", "fab-deals-and-targets.md"),
    ("14. Primary-Source 200 mm Operating Economics", "economics-benchmarks.md"),
    ("15. v2 Disagreement Map", "v2-disagreement-map.md"),
    ("16. Sub-Tiles on a Carrier Module: Proposal & Planning Impact", "subtile-carrier-plan.md"),
    ("17. Custom Chip or Catalogue Parts: The Customer's Decision", "build-cost-comparison.md"),
    ("18. Filling a Fab: Design Starts & Production Customers", "filling-a-fab.md"),
    ("19. Market Evidence: Demand, Conversion, Price & Bumping", "market-evidence.md"),
    ("20. Demand Test: Shuttles on Bought Wafers First", "demand-test.md"),
    ("21. Mask Shop First: Own the Masks, Rent the Line", "mask-shop-first.md"),
    ("22. The Low-Cost Silicon Ecosystem: Labs, Institutes & Shuttles", "ecosystem.md"),
    ("23. The Plan: A Small Fab Built from Used Tools", "used-tool-fab.md"),
    ("24. The Optimized Fab Plan", "optimized-plan.md"),
    ("25. What Would Shorten Turnaround Most", "turnaround-levers.md"),
    ("26. A Menu by Voltage", "voltage-menu.md"),
    ("27. How Small Should a Run Be?", "run-size.md"),
    ("28. Fifty Chips in Thirty Days", "fifty-chips-thirty-days.md"),
    ("29. Does the 30-Day Plan Survive the Evidence?", "small-fab-evidence.md"),
    ("30. Trading Days for Chips", "speed-curve.md"),
    ("31. From Twenty Prototype Modules to Production: A Four-Rung Product Ladder", "product-ladder.md"),
    ("32. What the Spare Parts Would Cost", "spare-parts.md"),
    ("33. Tools We May Have Missed, and Splitting Wet Benches Four Ways", "equipment-gaps.md"),
    ("34. How Many People the Fab Needs", "fab-staffing.md"),
    ("35. Our Process Flow: Second Draft", "process-flow.md"),
    ("36. Our First Process Experiment: Test Plan", "first-experiment.md"),
    ("37. Walking Through the Concept Fab", "fab-walkthrough.md"),
    ("38. Open Fab Budget: What It Costs & What It Buys", "public-fab-budget.md"),
    ("39. Two-Page Donor Executive Summary: Five-Year Plan (Idaho vs. Overseas)", "donor-executive-summary.md"),
    ("40. Who Could Fill the Fab", "maker-demand.md"),
    ("41. Evidence of Public Value", "public-value-evidence.md"),
    ("42. Which Process Node", "node-tradeoff.md"),
    ("43. Which Fab Could We Actually Get", "fab-shortlist.md"),
    ("44. An Empty 180 nm Fab in Pocatello, Idaho", "pocatello-site.md"),
    ("45. Two Empty US Fabs, and What Oversized Buildings Cost to Keep", "eugene-and-brownfield-costs.md"),
    ("46. Could We Build in Canada or Mexico", "north-america-sites.md"),
    ("47. Idaho, Southeast Asia or India", "where-to-build.md"),
    ("48. Malaysia or Mexico, Up Close", "malaysia-and-mexico.md"),
    ("49. What It Takes to Break Even in Pocatello — and What Would Force Us Overseas", "pocatello-breakeven.md"),
    ("50. A Fab Ready for Robots", "robot-ready-fab.md"),
    ("51. Questions for a Fab Engineer", "engineer-questions.md"),
    ("52. What Public Sources Say About Those Questions", "engineer-question-research.md"),
    ("53. Reviewing This Whitepaper with an LLM", "review-guide.md"),
]

OUT_MD = ROOT / "site" / "downloads" / "Universal-Foundries-Whitepaper.md"
REPO_URL = "https://github.com/universalfoundries/universalfoundries"

MODEL_RUNS: list[tuple[str, list[str]]] = [
    ("A. Standardized-Tile MPW Unit Economics, Scale Ramp & KGD Yield Tolerance", ["models/mpw_model.py", "--scale"]),
    ("B. Standardized Square Die-Size & QFN Packaging Trade Study", ["models/die_size_trade.py"]),
    ("C. Complete Cost per Delivered QFN-48 Die (<30-Day Turn)", ["models/cost_per_die.py"]),
    ("D. Go-To-Market Small-Volume Production Ladder (10k-Drone Benchmark)", ["models/gtm_ladder.py"]),
    ("E. Early-Loading Gap & Member Minimum-Purchase Commitments", ["models/loading_model.py"]),
    ("E2. Sub-Tiles on a Chip-on-Board Carrier: Effect on the Plan", ["models/subtile_plan.py"]),
    ("E3. Custom Chip vs. Off-the-Shelf Build, by Customer", ["models/bom_compare.py"]),
    ("E4. Design Starts to Fill a Fab", ["models/gf_fill_model.py"]),
    ("E5. Customer Mix & Break-Even Slot Price", ["models/customer_mix_model.py"]),
    ("E6. Five-Year Ramp with Multi-Year Reorders", ["models/reorder_ramp.py"]),
    ("E7. Merchant-Foundry Demand Test & Fab Gate", ["models/demand_test.py"]),
    ("E8. Own the Mask Shop, Rent the Wafer Line", ["models/mask_shop_model.py"]),
    ("E9. The Plan: Small Fab from Used Tools", ["models/used_tool_fab.py"]),
    ("E9b. Draft Process Flow and Optional Modules", ["models/process_flow.py"]),
    ("E9c. Cheapest Tool Set for a Turnaround Goal", ["models/fab_optimizer.py"]),
    ("E9d. Simulated Turnaround", ["models/fab_line_sim.py"]),
    ("E9d2. Can We Beat 60 Days?", ["models/turnaround_outlook.py"]),
    ("E9d3. A Menu by Voltage", ["models/voltage_menu.py"]),
    ("E9d4. Run Size", ["models/run_size.py"]),
    ("E9d5. Fifty Chips in Thirty Days", ["models/fast_fab.py"]),
    ("E9d6. The 30-Day Plan with Safer Inputs", ["models/safer_fab.py"]),
    ("E9d7. Spare Parts, Donor Carcasses & Pre-Tested Module Pool", ["models/spare_parts.py"]),
    ("E9d8. Four-Way Wet Benches & Three Omitted Auxiliary Tool Groups", ["models/equipment_gaps.py"]),
    ("E9d9. Four-Rung 5-Wafer / 20-COB Product Ladder & Fab Profitability", ["models/product_ladder.py"]),
    ("E9e. Staff by Role", ["models/fab_staffing.py"]),
    ("E9e2. How Many Repair People", ["models/repair_crew.py"]),
    ("E9f. Robots in the Fab", ["models/robot_ready.py"]),
    ("E10. Open Fab Budget at Today's Pace", ["models/public_fab_budget.py"]),
    ("E11. Open Fab Budget with AI, 61 to 91 Staff", ["models/public_fab_budget.py", "--ai"]),
    ("E11b. Five-Year Donor Operating Plan: Idaho vs. Overseas", ["models/donor_summary.py"]),
    ("E12. Demand from the Top Down", ["models/maker_demand.py"]),
    ("E13. Three Chip Offers", ["models/chip_offers.py"]),
    ("E14. Money by Process Node", ["models/node_tradeoff.py"]),
    ("E15. Two Empty US 200 mm Shells & Excess-Building Costs", ["models/brownfield_sites.py"]),
    ("E16. The Fab in Other Countries", ["models/north_america_sites.py"]),
    ("E17. Pocatello Operating Break-Even, Donated Tools & Overseas Decision Gates", ["models/pocatello_breakeven.py"]),
    ("F. 200 mm Fab Archetype Comparison & Sensitivity Sweeps", ["models/foundry_model.py", "--sensitivity"]),
    ("G. Phase 1–2 AI Instrumentation & Control-Plane Uplift", ["models/foundry_model.py", "--ai-uplift"]),
]


def run_capture(cmd: list[str]) -> str:
    proc = subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True, check=True)
    return proc.stdout.strip()


def md_to_html(md_text: str) -> str:
    # Strip simple relative .md links so they render cleanly in print PDF
    cleaned = re.sub(r"\[([^\]]+)\]\((?:\.\./)?(?:docs/|models/)?[^)]+\.md(?:#[^)]*)?\)", r"\1", md_text)
    # Render inline LaTeX-style symbols cleanly for HTML/WeasyPrint
    replacements = {
        r"$I_{DS}(V_{GS}, V_{DS})$": "I<sub>DS</sub>(V<sub>GS</sub>, V<sub>DS</sub>)",
        r"$I$-$V$ / $C$-$V$": "I–V / C–V",
        r"$I_{DDQ}$": "I<sub>DDQ</sub>",
        r"$V_{th}$": "V<sub>th</sub>",
        r"$V$": "V",
        r"$I$": "I",
        r"$\Phi$": "Φ",
        r"$\text{O}_2$": "O<sub>2</sub>",
    }
    for old, new in replacements.items():
        cleaned = cleaned.replace(old, new)

    proc = subprocess.run(
        ["pandoc", "-f", "gfm", "-t", "html5"],
        input=cleaned,
        capture_output=True,
        text=True,
        check=True,
    )
    return proc.stdout


def git_short_rev() -> str:
    try:
        return run_capture(["git", "rev-parse", "--short", "HEAD"])
    except Exception:
        return "draft"


def run_models() -> list[tuple[str, str]]:
    # Three at a time: some models already use every core. map() keeps the order.
    with ThreadPoolExecutor(3) as pool:
        outputs = pool.map(lambda run: run_capture([sys.executable, *run[1]]), MODEL_RUNS)
        return [(title, out) for (title, _), out in zip(MODEL_RUNS, outputs)]


def build_markdown(model_outputs: list[tuple[str, str]]) -> str:
    """Single-file Markdown edition: every chapter plus live model outputs, for LLM-assisted review."""
    today = dt.date.today().isoformat()
    parts = [
        "# Universal Foundries — Technical & Economic Whitepaper (Markdown edition)\n",
        f"> Generated {today} from {REPO_URL} (rev `{git_short_rev()}`). "
        "Status: Draft / Exploratory. Nothing herein is a commercial quote, legal/tax advice, "
        "or a commitment by any organization. License: CC-BY-4.0 (docs) / Apache-2.0 (code).\n",
        "> Reviewing this with an LLM? Start at the last chapter, \"Reviewing This Whitepaper with an LLM\".\n",
        "## Contents\n",
        "\n".join(f"- {title}" for title, _ in CHAPTERS) + "\n- Appendix: Live Python Model Outputs\n",
    ]
    for title, fname in CHAPTERS:
        md_text = (DOCS / fname).read_text(encoding="utf-8")
        # Point relative links at the repository so they resolve outside the repo tree
        md_text = re.sub(r"\]\(\.\./([^)]+)\)", rf"]({REPO_URL}/blob/main/\1)", md_text)
        md_text = re.sub(r"\]\((?!https?://|#|<)([^)]+\.md(?:#[^)]*)?)\)", rf"]({REPO_URL}/blob/main/docs/\1)", md_text)
        md_text = md_text.replace("](images/", f"]({REPO_URL}/raw/main/docs/images/")
        parts.append(f"\n---\n\n<!-- Chapter {title} — docs/{fname} -->\n\n{md_text.strip()}\n")
    parts.append("\n---\n\n# Appendix: Live Python Model Outputs\n")
    for title, out in model_outputs:
        parts.append(f"## {title}\n\n```text\n{out}\n```\n")
    return "\n".join(parts)


def build_html(model_outputs: list[tuple[str, str]]) -> str:
    today = dt.date.today().strftime("%B %d, %Y")
    rev = git_short_rev()

    toc_items = "\n".join(f"<li><strong>{html.escape(title)}</strong></li>" for title, _ in CHAPTERS)
    toc_items += "\n<li><strong>Appendix: Live Python Operating &amp; MPW Model Outputs</strong></li>"

    chapter_sections: list[str] = []
    for title, fname in CHAPTERS:
        md_text = (DOCS / fname).read_text(encoding="utf-8")
        body_html = md_to_html(md_text).replace('src="images/', f'src="{DOCS.as_uri()}/images/')
        chapter_sections.append(f'<section class="chapter-break">\n{body_html}\n</section>')

    appendix_blocks = "\n".join(
        f"  <h2>{html.escape(title)}</h2>\n  <pre><code>{html.escape(out)}</code></pre>" for title, out in model_outputs
    )
    appendix_html = f"""
<section class="chapter-break">
  <h1>Appendix: Live Python Model Outputs</h1>
  <p>Generated automatically at PDF build time from the scripts in <code>models/</code> (commit <code>{html.escape(rev)}</code>). Fork the repository to edit <code>models/assumptions.json</code> or <code>models/mpw_assumptions.json</code> and re-run.</p>

{appendix_blocks}
</section>
"""

    return f"""<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>Universal Foundries — Technical &amp; Economic Whitepaper</title>
</head>
<body>
  <div class="cover">
    <div>
      <div class="cover-eyebrow">Universal Foundries · Exploratory Whitepaper · {html.escape(today)}</div>
      <h1>An Open, Agent-Native Semiconductor Foundry</h1>
      <p class="cover-sub">AI is making chips easy to design. We want to make them easy to build, in a nonprofit fab run as a global community resource, where what the fab learns is shared with everyone.</p>

      <div class="cover-metrics">
        <div class="cover-metric">
          <span class="val">60, then 30</span>
          <span class="lbl">Days from a run closing to finished chips: our goal, not counting any queue</span>
        </div>
        <div class="cover-metric">
          <span class="val">85 tools</span>
          <span class="lbl">Used 200 mm tools with spare parts, making standard runs of 10 wafers at 180 nm</span>
        </div>
        <div class="cover-metric">
          <span class="val">$2,500–$3,900</span>
          <span class="lbl">What a full-tile design costs us (about 149 good chips at 360 runs a year, before opening cost)</span>
        </div>
        <div class="cover-metric">
          <span class="val">100% Open</span>
          <span class="lbl">Our own process, published: recipes, data, design kit and models</span>
        </div>
      </div>

      <div class="cover-pillars">
        <h3>Inside This Document</h3>
        <ul>
          <li><strong>The current plan (chapters 23–39):</strong> an 85-tool, 180 nm fab in an existing cleanroom ($213–671M to open, or $178–574M with AI doing most desk work), making shared runs of 10 wafers, or 5 for express, with our own open process. Earlier chapters describe larger, acquired fabs and 25- or 50-wafer runs.</li>
          <li><strong>The "JLCPCB of Semiconductors" model:</strong> standardized-tile MPW, zero-idle-silicon experiment flywheel, and small-batch graduation ladder.</li>
          <li><strong>Lean heterogeneous fab operations:</strong> 501(c)(3) donated vintage 200 mm tools, low cassette automation, KGD probe sorting, and Year 3–5 cleanroom humanoids.</li>
          <li><strong>Captive 180/130 nm photomask shop:</strong> real physics of template masks vs. frozen reusable layers + Mycronic SLX shift-math TCO crossover.</li>
          <li><strong>AI control-plane modernization:</strong> strangler-fig overlay on legacy MES, aftermarket sensors, SEMI S2/E187 safety, and IATF 16949 boundaries.</li>
          <li><strong>Evidence and precedents:</strong> fab sales, operating costs, demand, ownership options and public funding.</li>
        </ul>
      </div>
    </div>

    <div class="cover-footer">
      <strong>Primary Source Repository:</strong> https://github.com/universalfoundries/universalfoundries (rev <code>{html.escape(rev)}</code>)<br />
      <strong>Website:</strong> https://universalfoundries.org &nbsp;·&nbsp; <strong>License:</strong> CC-BY-4.0 (docs) / Apache-2.0 (code)<br />
      <em>Status: Draft / Exploratory. Nothing herein is a commercial quote, legal/tax advice, or commitment by any organization.</em>
    </div>
  </div>

  <section>
    <div class="toc-box">
      <h2>Contents</h2>
      <ol>
        {toc_items}
      </ol>
    </div>
    <p><strong>How to read &amp; contribute:</strong> This whitepaper is generated automatically from the open GitHub repository at <code>github.com/universalfoundries/universalfoundries</code>. Every economic figure in the Appendix is computed live by reproducible, zero-dependency Python models grounded in primary SEC filings, OEM datasheets, and peer-reviewed fab literature. Fab engineers, shuttle operators, researchers, and policy contributors are invited to challenge assumptions via Issues and Pull Requests.</p>
  </section>

  {"".join(chapter_sections)}
  {appendix_html}
</body>
</html>
"""


def update_homepage_page_count() -> None:
    info = subprocess.run(["pdfinfo", str(OUT_PDF)], check=True, capture_output=True, text=True).stdout
    pages = re.search(r"Pages:\s+(\d+)", info).group(1)
    home = ROOT / "site" / "index.html"
    text, changed = re.subn(r"\d+ pages · Letter PDF", f"{pages} pages · Letter PDF", home.read_text(encoding="utf-8"))
    if changed != 1:
        raise SystemExit("site/index.html should show the page count exactly once")
    home.write_text(text, encoding="utf-8")
    print(f"Homepage page count: {pages}")


def main() -> int:
    OUT_PDF.parent.mkdir(parents=True, exist_ok=True)
    model_outputs = run_models()
    OUT_MD.write_text(build_markdown(model_outputs), encoding="utf-8")
    print(f"Built {OUT_MD.relative_to(ROOT)} ({OUT_MD.stat().st_size / 1024:.1f} KiB)")
    html_content = build_html(model_outputs)
    tmp_html = WHITEPAPER_DIR / ".whitepaper.tmp.html"
    tmp_html.write_text(html_content, encoding="utf-8")
    try:
        subprocess.run(
            ["weasyprint", str(tmp_html), str(OUT_PDF), "-s", str(WHITEPAPER_DIR / "print.css")],
            check=True,
        )
    finally:
        tmp_html.unlink(missing_ok=True)
    size_kb = OUT_PDF.stat().st_size / 1024
    print(f"Built {OUT_PDF.relative_to(ROOT)} ({size_kb:.1f} KiB)")
    update_homepage_page_count()
    subprocess.run([sys.executable, str(WHITEPAPER_DIR / "build_donor_pdf.py")], cwd=ROOT, check=True)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

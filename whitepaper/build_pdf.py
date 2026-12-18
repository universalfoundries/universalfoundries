#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
"""Build Universal-Foundries-Whitepaper.pdf directly from repo docs + live models.

Single source of truth: reads Markdown memos from docs/ and executes
models/foundry_model.py and models/mpw_model.py live so every number in the PDF
matches the current GitHub repository state.

Requires: pandoc and weasyprint on PATH.
"""

from __future__ import annotations

import datetime as dt
import html
import re
import subprocess
import sys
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
    ("11. Starter Process-Experiment Archetypes", "experiments.md"),
    ("12. 200 mm Fab M&A Precedents & Acquisition Targets", "fab-deals-and-targets.md"),
    ("13. Primary-Source 200 mm Operating Economics", "economics-benchmarks.md"),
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


def build_html() -> str:
    today = dt.date.today().strftime("%B %d, %Y")
    rev = git_short_rev()

    mpw_out = run_capture([sys.executable, "models/mpw_model.py", "--scale"])
    die_out = run_capture([sys.executable, "models/die_size_trade.py"])
    cost_die_out = run_capture([sys.executable, "models/cost_per_die.py"])
    gtm_out = run_capture([sys.executable, "models/gtm_ladder.py"])
    foundry_out = run_capture([sys.executable, "models/foundry_model.py", "--sensitivity"])
    foundry_ai_out = run_capture([sys.executable, "models/foundry_model.py", "--ai-uplift"])

    toc_items = "\n".join(f"<li><strong>{html.escape(title)}</strong></li>" for title, _ in CHAPTERS)
    toc_items += "\n<li><strong>Appendix: Live Python Operating &amp; MPW Model Outputs</strong></li>"

    chapter_sections: list[str] = []
    for title, fname in CHAPTERS:
        md_text = (DOCS / fname).read_text(encoding="utf-8")
        body_html = md_to_html(md_text)
        chapter_sections.append(f'<section class="chapter-break">\n{body_html}\n</section>')

    appendix_html = f"""
<section class="chapter-break">
  <h1>Appendix: Live Python Model Outputs</h1>
  <p>Generated automatically at PDF build time from <code>models/mpw_model.py</code> and <code>models/foundry_model.py</code> (commit <code>{html.escape(rev)}</code>). Fork the repository to edit <code>models/assumptions.json</code> or <code>models/mpw_assumptions.json</code> and re-run.</p>

  <h2>A. Standardized-Tile MPW Unit Economics, Scale Ramp &amp; KGD Yield Tolerance</h2>
  <pre><code>{html.escape(mpw_out)}</code></pre>

  <h2>B. Standardized Square Die-Size &amp; QFN Packaging Trade Study</h2>
  <pre><code>{html.escape(die_out)}</code></pre>

  <h2>C. Complete Cost per Delivered QFN-48 Die (&lt;30-Day Turn)</h2>
  <pre><code>{html.escape(cost_die_out)}</code></pre>

  <h2>D. Go-To-Market Small-Volume Production Ladder (10k-Drone Benchmark)</h2>
  <pre><code>{html.escape(gtm_out)}</code></pre>

  <h2>E. 200 mm Fab Archetype Comparison &amp; Sensitivity Sweeps</h2>
  <pre><code>{html.escape(foundry_out)}</code></pre>

  <h2>F. Phase 1–2 AI Instrumentation &amp; Control-Plane Uplift</h2>
  <pre><code>{html.escape(foundry_ai_out)}</code></pre>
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
      <p class="cover-sub">
        AI is democratizing silicon engineering and unleashing a long tail of hardware creativity. Universal Foundries explores how to potentiate it with a 100% open, agent-native 200 mm foundry optimized for &lt;30-day, 25-wafer standardized-tile MPW runs — where automated KGD selection embraces lower initial yield and every unused reticle slot runs experiments that improve the fab.
      </p>

      <div class="cover-metrics">
        <div class="cover-metric">
          <span class="val">&lt;30 Days</span>
          <span class="lbl">Target turnaround (~26 d w/ in-house SLX) for real silicon design iteration</span>
        </div>
        <div class="cover-metric">
          <span class="val">25 Wafers</span>
          <span class="lbl">1 full cassette/shuttle = 1,050 raw dies/tile; KGD-viable down to 10% yield</span>
        </div>
        <div class="cover-metric">
          <span class="val">30 Tiles</span>
          <span class="lbl">Standard 4×4 mm open-PDK grid; unsold slots auto-fill with fab experiments</span>
        </div>
        <div class="cover-metric">
          <span class="val">100% Open</span>
          <span class="lbl">Open PDK, forkable process recipes, metrology, AI control plane &amp; models</span>
        </div>
      </div>

      <div class="cover-pillars">
        <h3>Inside This Document</h3>
        <ul>
          <li><strong>The "JLCPCB of Semiconductors" model:</strong> standardized-tile MPW, zero-idle-silicon experiment flywheel, and small-batch graduation ladder.</li>
          <li><strong>Lean heterogeneous fab operations:</strong> 501(c)(3) donated vintage 200 mm tools, low cassette automation, KGD probe sorting, and Year 3–5 cleanroom humanoids.</li>
          <li><strong>Captive 180/130 nm photomask shop:</strong> real physics of template masks vs. frozen reusable layers + 4× MLM + Mycronic SLX shift-math TCO crossover.</li>
          <li><strong>AI control-plane modernization:</strong> strangler-fig overlay on legacy MES, aftermarket sensors, SEMI S2/E187 safety, and IATF 16949 boundaries.</li>
          <li><strong>SEC-grounded M&amp;A precedents, live 2026 fab targets &amp; sovereign funding:</strong> SkyWater/Fab 25, onsemi divestitures, Tempe Fab 2, NXP, EU FOAK, Korea &amp; Malaysia.</li>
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


def main() -> int:
    OUT_PDF.parent.mkdir(parents=True, exist_ok=True)
    html_content = build_html()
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
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

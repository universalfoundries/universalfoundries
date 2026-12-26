# Whitepaper & Donor Summary Build Pipeline (`whitepaper/`)

Reproducible Pandoc + WeasyPrint pipeline compiling [`docs/*.md`](../docs/README.md) and live [`models/*.py`](../models/README.md) outputs into print-ready PDF and single-file Markdown editions ([Apache-2.0](../LICENSE-APACHE)).

| File | Purpose |
|---|---|
| [`build_pdf.py`](build_pdf.py) | Executes all models in `MODEL_RUNS`, builds [`site/downloads/Universal-Foundries-Whitepaper.md`](../site/downloads/Universal-Foundries-Whitepaper.md) and [`Universal-Foundries-Whitepaper.pdf`](../site/downloads/Universal-Foundries-Whitepaper.pdf), updates the PDF page count on [`site/index.html`](../site/index.html), and invokes `build_donor_pdf.py` |
| [`build_donor_pdf.py`](build_donor_pdf.py) | Renders the strict 2-page Letter donor executive summary ([`site/downloads/Universal-Foundries-Donor-Summary.pdf`](../site/downloads/Universal-Foundries-Donor-Summary.pdf)) live from [`models/donor_summary.py`](../models/donor_summary.py) and verifies `Pages == 2` via `pdfinfo` |
| [`print.css`](print.css) | WeasyPrint Letter stylesheet for the full whitepaper PDF |

## Build

```bash
python3 whitepaper/build_pdf.py        # full whitepaper (.md + .pdf) + 2-page donor summary (.pdf)
python3 whitepaper/build_donor_pdf.py  # 2-page donor summary (.pdf) only
```

Requires `pandoc`, `weasyprint`, and `pdfinfo` (`poppler`) on `PATH`.

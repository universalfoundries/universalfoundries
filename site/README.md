# Universal Foundries Website (`universalfoundries.org`)

Static Three.js landing page and collaborator interest site with zero build step required.

## Preview Locally

```bash
python3 -m http.server 8000 -d site
# Open http://localhost:8000
```

## Rebuild the Whitepaper PDF

`site/downloads/Universal-Foundries-Whitepaper.pdf` is generated directly from `docs/*.md` and live outputs of `models/foundry_model.py` and `models/mpw_model.py`:

```bash
python3 whitepaper/build_pdf.py
```

Requires `pandoc` and `weasyprint`.

## Activate Direct Form Submissions

Out of the box, the collaborator form uses a zero-backend fallback (pre-filled GitHub Issue with email stripped per `SCOPE.md`, plus one-click clipboard copy).

To collect submissions directly via Formspree, Tally, or a Cloudflare Pages Function:
1. Edit [`site/js/config.js`](js/config.js) and set `FORM_ENDPOINT` to your endpoint URL.
2. Push to `main`.

## Deployment Options

- **Cloudflare Pages (Recommended with custom domain + optional serverless form):**
  - Connect `universalfoundries/universalfoundries`, set **Build output directory** to `site`, leave **Build command** empty, and bind `universalfoundries.org` (plus redirect `universalfoundry.org` → `universalfoundries.org`).
- **GitHub Pages:**
  - In **Repo Settings → Pages**, publish from a Pages workflow or branch targeting `site/` (`site/CNAME` is pre-populated with `universalfoundries.org`).

# Universal Foundries Website (`universalfoundries.org`)

Static Three.js landing page and collaborator interest site with zero build step required.

## Preview Locally

```bash
python3 -m http.server 8000 -d site
# Open http://localhost:8000
```

## Rebuild the Whitepaper PDF

`site/downloads/Universal-Foundries-Whitepaper.pdf` and the single-file `Universal-Foundries-Whitepaper.md` edition (for LLM-assisted review) are generated directly from `docs/*.md` and live outputs of `models/foundry_model.py` and `models/mpw_model.py`:

```bash
python3 whitepaper/build_pdf.py
```

Requires `pandoc` and `weasyprint`.

## Form Submissions (`/api/interest` + Cloudflare D1)

[`functions/api/interest.js`](../functions/api/interest.js) handles `POST /api/interest` on Cloudflare Pages and stores collaborator submissions privately in a bound Cloudflare D1 database (`DB`, schema in [`functions/schema.sql`](../functions/schema.sql)). No public `GET` endpoint is exposed so submitted emails remain private.

If you deploy purely as static files without Cloudflare Pages Functions, set `FORM_ENDPOINT: ""` in [`site/js/config.js`](js/config.js) to fall back to a pre-filled GitHub Issue (email stripped per `SCOPE.md`) + clipboard copy.

## Deploy to Cloudflare Pages

```bash
wrangler pages deploy site --project-name=universalfoundries --branch=main
```

Wrangler automatically bundles `../functions/api/interest.js` alongside `site/`. Bind your D1 database as `DB` in the Cloudflare Pages project settings (no account or database IDs are committed to this repo).

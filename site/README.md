# Universal Foundries Website (`universalfoundries.org`)

Static Three.js landing page, interactive 12-bay 3D concept-fab walkthrough, trade-study calculators, and collaborator interest site with zero build step required.

## Pages

| Page | Purpose |
|---|---|
| [`index.html`](index.html) | Main landing page: the current plan, its numbers, links to the whitepaper and the UF180 design kit, and an interest form |
| [`fab-tour.html`](fab-tour.html) | Interactive 12-bay 3D Concept-Fab Simulacrum (`L1` plant + `B1` sub-fab), Tartan straight-scribe & 0.1" COB castellated carrier workbench, and agent-native open-control directory |
| [`die-size.html`](die-size.html) | Standardized die-size, reticle-packing, yield, and end-to-end cost-per-die trade study |
| [`gtm.html`](gtm.html) | Go-to-market small-volume production ladder (Trickle-Fill → shared production reticles → dedicated cassettes) |
| [`review.html`](review.html) | Invited LLM-assisted whitepaper review interview (`/review` + Cloudflare Workers AI + D1) |
| [`fel/`](fel/index.html) | Free-electron laser research preview (gated by `FEL_PASSWORD`), including the [3D tour](fel/tour/index.html), exposure lab and [beamline](fel/beamline/index.html) |

## Preview Locally

```bash
python3 -m http.server 8000 -d site
# Open http://localhost:8000
```

## Refresh the FEL research demo

The files in [`fel/`](fel/) are a static snapshot of [uf-xray](https://github.com/universalfoundries/uf-xray). Its pinned revision is in [`fel/source.txt`](fel/source.txt). This keeps the tour and the lab on the same mask data. The lab at `/fel/` runs on a 2D canvas. The tour at `/fel/tour/` uses WebGL2 and loads Three.js and fonts from public servers.

On Cloudflare Pages, [`functions/_middleware.js`](../functions/_middleware.js) gates `/fel` and everything under `/fel/*` behind the `FEL_PASSWORD` Pages secret (never committed here; fails closed with `503` if unset). Visitors can enter the password at `/fel/`, follow a share link with `?k=<password>` (which sets an `HttpOnly` cookie and redirects to the clean URL), or reuse their 90-day cookie; rotating `FEL_PASSWORD` signs everyone out:

```sh
for e in production preview; do
  wrangler pages secret put FEL_PASSWORD --project-name=universalfoundries --env "$e"
done
```

Make changes in uf-xray first. From the root of this repository, replace `<revision>` with the reviewed uf-xray commit.

```sh
python3 scripts/sync_fel.py ../uf-xray <revision>
python3 scripts/sync_fel.py ../uf-xray <revision> --check
```

Check the homepage links, lab, tour and beamline in the local preview. Commit the refreshed snapshot with its license and attribution. Normal site deployments include it without access to a second checkout.

## Redraw the Fab Tour for a New Plan

```bash
# 1. Change PLAN in models/fab_tour_plan.py: wafers, runs a year, voltages, extra tools
# 2. Rewrite the numbers on the page, in the tour and in docs/fab-walkthrough.md
python3 models/fab_tour_plan.py --write   # also needed after editing any fab-*.js, so browsers fetch the new copy
# 3. Check that every tool fits, clean and metal tools stay apart, and the cleanroom fits the budget
cd models && python3 -m unittest test_fab_tour_sync
```

Rooms, building size, cameras, basement and map follow from the tool counts.

| File in `js/` | What to edit it for |
|---|---|
| `fab-plan.js` | Nothing: `fab_tour_plan.py` writes it |
| `fab-tour-data.js` | Words, and which bay holds each tool. `{tools}` and similar placeholders stand for numbers |
| `tool_sizes.json`, in `models/` | Floor size of each tool, with its source |
| `fab-layout.js` | Order of the bays, aisle width, spacing between tools |
| `fab-equipment.js` | The shape of a tool |
| `fab-tartan.js` | The die-size and carrier drawings |
| `fab-tour.js` | Scene, controls and side panel |

## Rebuild the Whitepaper & Donor Summary PDFs

`site/downloads/Universal-Foundries-Whitepaper.pdf`, the single-file `Universal-Foundries-Whitepaper.md` edition (for LLM-assisted review), and the strict 2-page `site/downloads/Universal-Foundries-Donor-Summary.pdf` (`whitepaper/build_donor_pdf.py`) are generated directly from `docs/*.md` and live outputs of the models in `models/`:

```bash
python3 whitepaper/build_pdf.py        # builds Whitepaper.{pdf,md} and invokes build_donor_pdf.py
python3 whitepaper/build_donor_pdf.py  # rebuilds only the 2-page Donor Summary PDF
```

Requires `pandoc` and `weasyprint`.

## Form Submissions (`/api/interest` + Cloudflare D1)

[`functions/api/interest.js`](../functions/api/interest.js) handles `POST /api/interest` on Cloudflare Pages and stores collaborator submissions privately in a bound Cloudflare D1 database (`DB`, schema in [`functions/schema.sql`](../functions/schema.sql)). No public `GET` endpoint is exposed so submitted emails remain private.

## Hosted Review Interview (`/review` + Workers AI + D1)

[`review.html`](review.html) runs the [review-guide](../docs/review-guide.md) interview for invited reviewers. Each turn posts to [`functions/api/review/chat.js`](../functions/api/review/chat.js), which loads the deployed Markdown whitepaper and the interview instructions server-side, calls the Workers AI model named in [`functions/_lib/review.js`](../functions/_lib/review.js), and streams the reply. [`functions/api/review/submit.js`](../functions/api/review/submit.js) records the memo the reviewer sends.

- **Memo:** the reviewer presses "Write it up" or types it; either way the server runs the memo at higher reasoning effort and stores it in `memo_draft`. The start form asks how much of the paper they have read, and the interviewer leads with their experience when the answer is "not yet".
- **Invite code:** both endpoints require the `REVIEW_INVITE_CODE` secret set on the Pages project (not committed here). Invite people with `https://universalfoundries.org/review?code=<code>`. Change the secret to close the round.
- **Recording:** every interview is written to the `review_sessions` table in the `DB` D1 database as it happens (transcript after each turn, the drafted memo, then the memo as sent). The start form tells reviewers this.
- **Bindings:** `AI` (Workers AI) and `DB` (D1), configured in the Pages project settings. Apply [`functions/schema.sql`](../functions/schema.sql) to the database once.
- **Spend cap:** daily request counters in `review_usage` (150 turns per client, 1,500 overall by default; override with `REVIEW_CHAT_DAILY_PER_CLIENT` / `REVIEW_CHAT_DAILY_GLOBAL`).

Read what has come in:

```bash
wrangler d1 execute <database-name> --remote --command \
  "SELECT created_at, handle, background, turns, submitted_at, coalesce(nullif(memo_final,''), memo_draft) AS memo FROM review_sessions ORDER BY updated_at DESC"
```

If you deploy purely as static files without Cloudflare Pages Functions, set `FORM_ENDPOINT: ""` in [`site/js/config.js`](js/config.js) to fall back to a pre-filled GitHub Issue (email stripped per `SCOPE.md`) + clipboard copy.

## Deploy to Cloudflare Pages

Always rebuild the whitepaper first, so the PDF, the Markdown edition and the interview (which reads the deployed Markdown) all match `docs/`:

```bash
python3 whitepaper/build_pdf.py && wrangler pages deploy site --project-name=universalfoundries --branch=main
```

Share the PDF link with people; the Markdown edition is for loading into an LLM.

Wrangler automatically bundles `../functions/` alongside `site/`. Bind your D1 database as `DB` in the Cloudflare Pages project settings (no account or database IDs are committed to this repo).

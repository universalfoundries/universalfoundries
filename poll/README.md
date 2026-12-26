# On-Site Designer Poll & Practitioner Field Checks

**Parked for later:** this on-site Cloudflare Pages + D1 poll and 5-card practitioner field-check UI is kept in git for future use, and is intentionally **not** copied into `site/` or `functions/api/` while our external `wafer.space` poll is running ([`docs/maker-demand.md#a-first-very-small-poll`](../docs/maker-demand.md#a-first-very-small-poll)).

Design and decision rules are documented in [`docs/field-validation.md`](../docs/field-validation.md).

| File | Target path when activated | What it does |
|---|---|---|
| [`poll.html`](poll.html) | `site/poll.html` | Anonymous speed-vs.-chips ballot (`5w` express / `10w` standard / `25w` pilot, sub-tile size, delivery package, builder segment) + 5 practitioner field-check cards |
| [`poll.js`](poll.js) | `site/js/poll.js` | Front-end ballot state, live D1 tally bars, offline GitHub-issue fallback, and pre-filled `SCOPE.md`-clean GitHub issue links for 200 mm engineers and former Pocatello/Eugene staff |
| [`api-poll.js`](api-poll.js) | `functions/api/poll.js` | Cloudflare Pages Function (`GET` & `POST /api/poll`) storing one vote per daily salted SHA-256 hash in D1 (`DB`), with zero email or raw IP stored |
| [`schema.sql`](schema.sql) | `functions/schema.sql` *(append)* | `speed_poll_votes` table and timestamp index for Cloudflare D1 |

## Activate Later

```bash
cp poll/poll.html site/poll.html
cp poll/poll.js site/js/poll.js
cp poll/api-poll.js functions/api/poll.js
cat poll/schema.sql >> functions/schema.sql

# Apply D1 migration once, then deploy
wrangler d1 execute <database-name> --remote --file=poll/schema.sql
python3 whitepaper/build_pdf.py && wrangler pages deploy site --project-name=universalfoundries --branch=main
```

# Cloudflare Pages Functions (`functions/`)

Serverless API endpoints bundled automatically by Wrangler alongside [`site/`](../site/README.md) on `universalfoundries.org` ([Apache-2.0](../LICENSE-APACHE)).

| Path | Purpose |
|---|---|
| [`_middleware.js`](_middleware.js) | Server-side password gate (`FEL_PASSWORD` Pages secret, `?k=` magic link, and `HttpOnly` cookie) protecting `/fel` and `/fel/*` while leaving public routes open |
| [`schema.sql`](schema.sql) | Cloudflare D1 schema for collaborator interest submissions (`interest_submissions`) and invited whitepaper review sessions (`review_sessions`, `review_usage`) |
| [`api/interest.js`](api/interest.js) | `POST /api/interest` handler storing collaborator form submissions in D1 (`DB`) with no public read endpoint |
| [`api/review/chat.js`](api/review/chat.js) | `POST /api/review/chat` streaming Workers AI (`AI`) guided whitepaper review turns gated by `REVIEW_INVITE_CODE` |
| [`api/review/submit.js`](api/review/submit.js) | `POST /api/review/submit` recording finalized reviewer feedback memos in D1 (`DB`) |
| [`_lib/review.js`](_lib/review.js) | Shared Workers AI model configuration, prompt assembly, invite-code validation, and D1 daily rate-limit helpers |
| [`_lib/test_fel_gate.mjs`](_lib/test_fel_gate.mjs) | `node --test` unit suite covering the `/fel` middleware gate, cookie rotation, magic links, and path-encoding edge cases |

*(Note: the parked speed-vs.-chips poll handler lives in [`../poll/api-poll.js`](../poll/README.md) outside `functions/` while the external `wafer.space` poll is active.)*

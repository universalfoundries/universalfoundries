// SPDX-License-Identifier: Apache-2.0
// Shared helpers for the /api/review/* Pages Functions (not a route: no onRequest export).

export const MODEL = "@cf/zai-org/glm-5.3";
export const WHITEPAPER_PATH = "/downloads/Universal-Foundries-Whitepaper.md";

export function jsonResponse(body, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...extraHeaders,
    },
  });
}

// Browsers send Origin on cross-site POSTs. Refuse other sites so the endpoint
// cannot be embedded elsewhere and billed to this account.
export function sameOrigin(request) {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try {
    return new URL(origin).host === new URL(request.url).host;
  } catch {
    return false;
  }
}

// Invite gate. The code lives in the REVIEW_INVITE_CODE secret on the Pages project, not in
// this public repository. With no secret set the endpoints stay closed.
// Returns null when the request may proceed, or a Response to send back.
export function checkInvite(env, supplied) {
  const expected = String(env.REVIEW_INVITE_CODE || "").trim().toLowerCase();
  if (!expected) {
    return jsonResponse({ ok: false, error: "The hosted interview is not open on this deployment." }, 503);
  }
  const got = String(supplied || "").trim().toLowerCase();
  if (got.length !== expected.length) return inviteRefused();
  let diff = 0;
  for (let i = 0; i < expected.length; i++) diff |= got.charCodeAt(i) ^ expected.charCodeAt(i);
  return diff === 0 ? null : inviteRefused();
}

function inviteRefused() {
  return jsonResponse({ ok: false, code: "invite", error: "That invite code was not recognized." }, 401);
}

// A typed request for the memo ("write it up", "ok, please write up the memo"). The page's
// "Write it up" button sends mode "memo"; reviewers also type it, and that has to count.
const WRITE_UP_RE =
  /^\W*(?:ok(?:ay)?\W+)?(?:please\W+)?(?:now\W+)?write\s+(?:(?:it|this|that|the memo|my memo)\s+up|up\s+(?:the|my)\s+memo)\W*(?:please|now|thanks)?\W*$/i;

export function asksForMemo(text) {
  return WRITE_UP_RE.test(String(text || ""));
}

// A reply that is a memo starts at the memo's title line.
export function looksLikeMemo(text) {
  return /^\s*#\s*v2 feedback\b/i.test(String(text || ""));
}

const SESSION_ID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

export function validSessionId(id) {
  return typeof id === "string" && SESSION_ID_RE.test(id);
}

// Create or update the interview's row. `fields` maps review_sessions columns to values;
// only the columns given are overwritten on an existing row.
export async function saveSession(env, request, id, fields) {
  if (!env.DB) return;
  const row = {
    ...fields,
    country: request.cf?.country ? String(request.cf.country).slice(0, 8) : "",
    user_agent: (request.headers.get("user-agent") || "").slice(0, 256),
  };
  const cols = Object.keys(row);
  await env.DB.prepare(
    `INSERT INTO review_sessions (id, ${cols.join(", ")}) VALUES (?, ${cols.map(() => "?").join(", ")})
     ON CONFLICT (id) DO UPDATE SET
       ${cols.map((c) => `${c} = excluded.${c}`).join(", ")},
       updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')`
  )
    .bind(id, ...cols.map((c) => row[c]))
    .run();
}

async function sha256Hex(text) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

let whitepaperCache = null;

// The deployed single-file Markdown edition, plus a short content hash so every
// memo records which revision the reviewer was arguing with.
export async function loadWhitepaper(request, env) {
  if (whitepaperCache) return whitepaperCache;
  const res = await env.ASSETS.fetch(new URL(WHITEPAPER_PATH, request.url));
  if (!res.ok) throw new Error(`Whitepaper asset fetch failed: ${res.status}`);
  const text = await res.text();
  whitepaperCache = { text, rev: (await sha256Hex(text)).slice(0, 12) };
  return whitepaperCache;
}

function intEnv(value, fallback) {
  const n = Number.parseInt(value, 10);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

// Daily counters in D1. Only a salted daily hash of the client IP is stored.
// Returns { ok: false, scope } when a limit is hit. If the counter itself is
// unavailable the request is allowed and the failure is logged.
export async function checkDailyLimit(request, env, bucket, perClientDefault, globalDefault) {
  if (!env.DB) return { ok: true };
  const day = new Date().toISOString().slice(0, 10);
  const ip = request.headers.get("cf-connecting-ip") || "unknown";
  const client = (await sha256Hex(`${day}|${ip}`)).slice(0, 24);
  const upper = bucket.toUpperCase();
  const limits = [
    [`${bucket}:client:${client}`, intEnv(env[`REVIEW_${upper}_DAILY_PER_CLIENT`], perClientDefault), "client"],
    [`${bucket}:global`, intEnv(env[`REVIEW_${upper}_DAILY_GLOBAL`], globalDefault), "global"],
  ];
  try {
    for (const [key, limit, scope] of limits) {
      const row = await env.DB.prepare(
        `INSERT INTO review_usage (day, key, count) VALUES (?, ?, 1)
         ON CONFLICT (day, key) DO UPDATE SET count = count + 1
         RETURNING count`
      )
        .bind(day, key)
        .first();
      if (row && row.count > limit) return { ok: false, scope };
    }
  } catch (err) {
    console.error("review_usage counter failed:", err);
  }
  return { ok: true };
}

// SPDX-License-Identifier: Apache-2.0
// Cloudflare Pages Function: GET & POST /api/poll
// Anonymous D1-backed poll for docs/speed-curve.md's central customer question:
// For the same ~$2,500–$3,900 full-tile design price, do chip designers choose
// 73 chips in 29 days (5-wafer express), 149 chips in 33 days (10-wafer standard),
// or 377 chips in 51 days (25-wafer pilot)?
// Stores zero PII (only a salted daily hash of client IP for anti-spam deduplication).

import { jsonResponse, sameOrigin } from "../_lib/review.js";

const VALID_SPEEDS = new Set(["express_5w", "standard_10w", "pilot_25w"]);
const VALID_TILES = new Set(["full", "half", "quad"]);
const VALID_PACKAGES = new Set(["cob_breadboard", "cob_reel", "bare_kgd"]);
const VALID_SEGMENTS = new Set(["maker", "university", "startup", "product_team"]);

const ENSURE_TABLE_SQL = `
CREATE TABLE IF NOT EXISTS speed_poll_votes (
  voter_key TEXT PRIMARY KEY,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  speed_choice TEXT NOT NULL,
  tile_tier TEXT NOT NULL DEFAULT 'full',
  package_pref TEXT NOT NULL DEFAULT 'cob_breadboard',
  segment TEXT NOT NULL DEFAULT 'maker',
  note TEXT NOT NULL DEFAULT '',
  country TEXT NOT NULL DEFAULT ''
)`;

async function sha256Hex(text) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

async function aggregateVotes(db) {
  await db.prepare(ENSURE_TABLE_SQL).run();
  const speedRows = await db
    .prepare(`SELECT speed_choice AS k, COUNT(*) AS n FROM speed_poll_votes GROUP BY speed_choice`)
    .all();
  const tileRows = await db
    .prepare(`SELECT tile_tier AS k, COUNT(*) AS n FROM speed_poll_votes GROUP BY tile_tier`)
    .all();
  const pkgRows = await db
    .prepare(`SELECT package_pref AS k, COUNT(*) AS n FROM speed_poll_votes GROUP BY package_pref`)
    .all();
  const segRows = await db
    .prepare(`SELECT segment AS k, COUNT(*) AS n FROM speed_poll_votes GROUP BY segment`)
    .all();

  const tally = (rows, allowed) => {
    const out = Object.fromEntries([...allowed].map((k) => [k, 0]));
    for (const r of rows?.results || []) {
      if (allowed.has(r.k)) out[r.k] = Number(r.n) || 0;
    }
    return out;
  };

  const speeds = tally(speedRows, VALID_SPEEDS);
  const total = Object.values(speeds).reduce((a, b) => a + b, 0);
  return {
    ok: true,
    total,
    speeds,
    tiles: tally(tileRows, VALID_TILES),
    packages: tally(pkgRows, VALID_PACKAGES),
    segments: tally(segRows, VALID_SEGMENTS),
  };
}

export async function onRequestGet(context) {
  const { env } = context;
  if (!env.DB) {
    return jsonResponse({ ok: false, error: "Database binding not configured." }, 503);
  }
  try {
    return jsonResponse(await aggregateVotes(env.DB), 200);
  } catch (err) {
    console.error("Poll read failed:", err);
    return jsonResponse({ ok: false, error: "Failed to read poll totals." }, 500);
  }
}

export async function onRequestPost(context) {
  const { request, env } = context;
  if (!sameOrigin(request)) {
    return jsonResponse({ ok: false, error: "Cross-origin requests are not allowed." }, 403);
  }

  let payload;
  try {
    payload = await request.json();
  } catch {
    return jsonResponse({ ok: false, error: "Invalid JSON payload." }, 400);
  }

  // Silent honeypot
  if (typeof payload.website === "string" && payload.website.trim().length > 0) {
    return jsonResponse({ ok: true }, 201);
  }

  const speedChoice = String(payload.speed_choice || "").trim();
  const tileTier = VALID_TILES.has(payload.tile_tier) ? payload.tile_tier : "full";
  const packagePref = VALID_PACKAGES.has(payload.package_pref) ? payload.package_pref : "cob_breadboard";
  const segment = VALID_SEGMENTS.has(payload.segment) ? payload.segment : "maker";
  const note = String(payload.note || "").trim().slice(0, 600);

  if (!VALID_SPEEDS.has(speedChoice)) {
    return jsonResponse({ ok: false, error: "Please select one of the three run-speed options." }, 400);
  }
  if (!env.DB) {
    return jsonResponse({ ok: false, error: "Database binding not configured." }, 503);
  }

  const day = new Date().toISOString().slice(0, 10);
  const ip = request.headers.get("cf-connecting-ip") || "unknown";
  const salt = String(env.POLL_HASH_SALT || "uf-speed-poll-v1");
  const voterKey = (await sha256Hex(`${salt}|${day}|${ip}`)).slice(0, 32);
  const country = request.cf?.country ? String(request.cf.country).slice(0, 8) : "";

  try {
    await env.DB.prepare(ENSURE_TABLE_SQL).run();
    await env.DB.prepare(
      `INSERT INTO speed_poll_votes (voter_key, speed_choice, tile_tier, package_pref, segment, note, country)
       VALUES (?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(voter_key) DO UPDATE SET
         speed_choice = excluded.speed_choice,
         tile_tier = excluded.tile_tier,
         package_pref = excluded.package_pref,
         segment = excluded.segment,
         note = CASE WHEN excluded.note != '' THEN excluded.note ELSE speed_poll_votes.note END,
         updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')`
    )
      .bind(voterKey, speedChoice, tileTier, packagePref, segment, note, country)
      .run();

    const totals = await aggregateVotes(env.DB);
    return jsonResponse({ ...totals, recorded: true }, 201);
  } catch (err) {
    console.error("Poll vote failed:", err);
    return jsonResponse({ ok: false, error: "Failed to record vote." }, 500);
  }
}

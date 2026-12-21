// SPDX-License-Identifier: Apache-2.0
// Cloudflare Pages Function: POST /api/review/submit
// Invite-only (REVIEW_INVITE_CODE). Records the memo as the reviewer edited and sent it,
// on the interview's review_sessions row in the bound D1 database (env.DB).
// No public GET endpoint is exposed.

import { MODEL, checkDailyLimit, checkInvite, jsonResponse, sameOrigin, saveSession, validSessionId } from "../../_lib/review.js";

const MAX_MEMO_CHARS = 40000;

export async function onRequestPost(context) {
  const { request, env } = context;

  if (!sameOrigin(request)) return jsonResponse({ ok: false, error: "Cross-origin requests are not allowed." }, 403);

  let payload;
  try {
    payload = await request.json();
  } catch {
    return jsonResponse({ ok: false, error: "Invalid JSON payload." }, 400);
  }

  // Silent honeypot for simple bots
  if (typeof payload.website === "string" && payload.website.trim().length > 0) {
    return jsonResponse({ ok: true }, 201);
  }

  const refused = checkInvite(env, payload.code);
  if (refused) return refused;

  const memo = String(payload.memo || "").trim();
  if (!validSessionId(payload.session)) return jsonResponse({ ok: false, error: "Missing interview session id." }, 400);
  if (memo.length < 40) return jsonResponse({ ok: false, error: "The memo is empty." }, 400);
  if (memo.length > MAX_MEMO_CHARS) {
    return jsonResponse({ ok: false, error: `The memo is limited to ${MAX_MEMO_CHARS} characters.` }, 400);
  }

  if (!env.DB) return jsonResponse({ ok: false, error: "Database binding not configured." }, 503);

  const limit = await checkDailyLimit(request, env, "submit", 20, 300);
  if (!limit.ok) return jsonResponse({ ok: false, error: "Too many submissions today. Please try again tomorrow." }, 429);

  try {
    await saveSession(env, request, payload.session, {
      handle: String(payload.handle || "").trim().slice(0, 140),
      background: String(payload.background || "").trim().slice(0, 600),
      contact: String(payload.contact || "").trim().slice(0, 200),
      memo_final: memo,
      submitted_at: new Date().toISOString(),
      whitepaper_rev: String(payload.whitepaper_rev || "").trim().slice(0, 40),
      model: MODEL,
    });
    return jsonResponse({ ok: true }, 201);
  } catch (err) {
    console.error("D1 write failed:", err);
    return jsonResponse({ ok: false, error: "Failed to record the memo." }, 500);
  }
}

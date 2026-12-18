// SPDX-License-Identifier: Apache-2.0
// Cloudflare Pages Function: POST /api/interest
// Stores collaborator interest submissions privately in a bound Cloudflare D1 database (env.DB).
// No public GET endpoint is exposed so submitted emails remain private.

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

export async function onRequestPost(context) {
  const { request, env } = context;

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

  const name = String(payload.name || "").trim().slice(0, 140);
  const email = String(payload.email || "").trim().slice(0, 200);
  const organization = String(payload.organization || "").trim().slice(0, 200);
  const message = String(payload.message || "").trim().slice(0, 4000);
  const rawRoles = Array.isArray(payload.roles) ? payload.roles : [];
  const roles = rawRoles
    .map((r) => String(r || "").trim().slice(0, 80))
    .filter(Boolean)
    .slice(0, 10);

  if (!name) {
    return jsonResponse({ ok: false, error: "Name is required." }, 400);
  }
  if (!EMAIL_RE.test(email)) {
    return jsonResponse({ ok: false, error: "A valid email address is required." }, 400);
  }

  if (!env.DB) {
    return jsonResponse({ ok: false, error: "Database binding not configured." }, 503);
  }

  const country = request.cf?.country ? String(request.cf.country).slice(0, 8) : "";
  const userAgent = (request.headers.get("user-agent") || "").slice(0, 256);

  try {
    const res = await env.DB.prepare(
      `INSERT INTO submissions (name, email, organization, roles_json, message, country, user_agent)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    )
      .bind(name, email, organization, JSON.stringify(roles), message, country, userAgent)
      .run();

    return jsonResponse({ ok: true, id: res.meta?.last_row_id ?? null }, 201);
  } catch (err) {
    console.error("D1 insert failed:", err);
    return jsonResponse({ ok: false, error: "Failed to record submission." }, 500);
  }
}

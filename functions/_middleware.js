// SPDX-License-Identifier: Apache-2.0
// Cloudflare Pages Function middleware: server-side password gate in front of /fel and /fel/*
// (the FEL exposure lab, 3D printer tour, and beamline simulation).
//
// Three ways in, all backed by the FEL_PASSWORD secret on the Cloudflare Pages project:
//   1. Styled password prompt (POST /fel/__auth)
//   2. Shareable magic link (?k=<password>, or ?pw= / ?password=) -> sets cookie & redirects to clean URL
//   3. HttpOnly remember-me cookie from an earlier visit (invalidated automatically when FEL_PASSWORD changes)
//
// Public pages outside /fel (/, /fab-tour.html, /die-size.html, /gtm.html, /review.html, /downloads/*, /api/*)
// pass straight through untouched. With no FEL_PASSWORD configured, /fel fails closed (503).

const BASE = "/fel";
const AUTH_PATH = "/fel/__auth";
const COOKIE = "uf_fel_auth";
const MAX_AGE = 60 * 60 * 24 * 90; // 90 days
const DIRECTORY_PATHS = new Set(["/fel", "/fel/tour", "/fel/beamline"]);
const NULL_BODY_STATUSES = new Set([101, 204, 205, 304]);

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store",
  "X-Robots-Tag": "noindex, nofollow",
  "Referrer-Policy": "no-referrer",
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
};

const norm = (s) => String(s ?? "").trim().toLowerCase();

export async function onRequest({ request, env, next }) {
  const url = new URL(request.url);
  const pathInfo = inspectPath(url.pathname);
  if (!pathInfo.isFel) return next();

  if (pathInfo.malformed) {
    return new Response("Bad Request", {
      status: 400,
      headers: { ...NO_STORE_HEADERS, "Content-Type": "text/plain; charset=utf-8" },
    });
  }

  const secretNorm = norm(env?.FEL_PASSWORD);
  if (!secretNorm) {
    return new Response("The FEL research preview is not available on this deployment.", {
      status: 503,
      headers: { ...NO_STORE_HEADERS, "Content-Type": "text/plain; charset=utf-8" },
    });
  }

  const token = await sha256Hex(`${secretNorm}::uf-fel`);

  // 1) Magic link (?k=<password>, ?pw=<password>, or ?password=<password>)
  if (request.method === "GET" || request.method === "HEAD") {
    const magicParam = ["k", "pw", "password"].find((p) => url.searchParams.has(p));
    if (magicParam) {
      const supplied = norm(url.searchParams.get(magicParam));
      const cleanUrl = new URL(url.toString());
      cleanUrl.searchParams.delete("k");
      cleanUrl.searchParams.delete("pw");
      cleanUrl.searchParams.delete("password");
      const dest = sanitizeFelDest(pathInfo.canonical + cleanUrl.search);
      if (supplied && (await safeHashEqual(supplied, secretNorm))) {
        return setCookieAndRedirect(dest, token);
      }
      return passwordPage(dest, true);
    }
  }

  // 2) Password form submission
  if (request.method === "POST") {
    if (!sameOrigin(request)) {
      return new Response("Cross-origin login forbidden.", {
        status: 403,
        headers: { ...NO_STORE_HEADERS, "Content-Type": "text/plain; charset=utf-8" },
      });
    }
    const form = await request.formData().catch(() => null);
    const fallbackDest = pathInfo.canonical === AUTH_PATH ? "/fel/" : pathInfo.canonical + url.search;
    const dest = sanitizeFelDest(form?.get("next") ?? fallbackDest);
    const supplied = norm(form?.get("password"));
    if (supplied && (await safeHashEqual(supplied, secretNorm))) {
      return setCookieAndRedirect(dest, token);
    }
    return passwordPage(dest, true);
  }

  if (request.method !== "GET" && request.method !== "HEAD") {
    return new Response(null, {
      status: 405,
      headers: { ...NO_STORE_HEADERS, Allow: "GET, HEAD, POST" },
    });
  }

  // 3) Valid remember-me cookie
  const cookieVal = readCookie(request.headers.get("Cookie"), COOKIE);
  if (cookieVal && (await safeHashEqual(cookieVal, token))) {
    if (pathInfo.lower === AUTH_PATH) {
      return redirect302("/fel/");
    }
    if (DIRECTORY_PATHS.has(pathInfo.lower) && !url.pathname.endsWith("/")) {
      return redirect302(`${pathInfo.lower}/${url.search}`);
    }
    if (url.pathname !== pathInfo.canonical) {
      return redirect302(pathInfo.canonical + url.search);
    }

    const upstream = await next();
    const body = NULL_BODY_STATUSES.has(upstream.status) ? null : upstream.body;
    const res = new Response(body, {
      status: upstream.status,
      statusText: upstream.statusText,
      headers: new Headers(upstream.headers),
    });
    // Browsers may cache files privately per user, but must revalidate on navigation
    // so rotating FEL_PASSWORD immediately locks out old cookies.
    res.headers.set("Cache-Control", "private, no-cache");
    res.headers.set("X-Robots-Tag", "noindex, nofollow");
    res.headers.set("Referrer-Policy", "no-referrer");
    res.headers.set("X-Content-Type-Options", "nosniff");
    res.headers.set("X-Frame-Options", "DENY");
    return res;
  }

  const nextDest = sanitizeFelDest(pathInfo.canonical + url.search);
  return passwordPage(nextDest, false);
}

/* ---------- helpers ---------- */

function collapseDots(slashed) {
  const trailingSlash = slashed.length > 1 && slashed.endsWith("/");
  const out = [];
  for (const seg of slashed.split("/")) {
    if (!seg || seg === ".") continue;
    if (seg === "..") out.pop();
    else out.push(seg);
  }
  const joined = "/" + out.join("/");
  return trailingSlash && joined !== "/" ? `${joined}/` : joined;
}

export function inspectPath(rawPathname) {
  let cur = String(rawPathname || "/");
  for (let i = 0; i < 3; i++) {
    let decoded;
    try {
      decoded = decodeURIComponent(cur);
    } catch {
      return { malformed: true, canonical: "/fel/", lower: "/fel/", isFel: true };
    }
    if (decoded === cur) break;
    cur = decoded;
  }
  const slashed = ("/" + cur.replace(/\\/g, "/")).replace(/\/+/g, "/");
  const canonical = collapseDots(slashed);
  const lower = canonical.toLowerCase();
  const isFel = lower === BASE || lower.startsWith(`${BASE}/`);
  return { malformed: false, canonical, lower, isFel };
}

export function sanitizeFelDest(raw) {
  const s = String(raw ?? "").trim();
  if (!s || !/^\/(?![/\\])[^\\\r\n]*$/.test(s)) return "/fel/";
  let parsed;
  try {
    parsed = new URL(s, "https://uf.local");
  } catch {
    return "/fel/";
  }
  parsed.searchParams.delete("k");
  parsed.searchParams.delete("pw");
  parsed.searchParams.delete("password");
  const info = inspectPath(parsed.pathname);
  if (info.malformed || !info.isFel || info.lower === AUTH_PATH) return "/fel/";
  const path = DIRECTORY_PATHS.has(info.lower) ? `${info.lower}/` : info.canonical;
  return path + parsed.search;
}

function sameOrigin(request) {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try {
    return new URL(origin).host === new URL(request.url).host;
  } catch {
    return false;
  }
}

function readCookie(header, name) {
  if (!header) return "";
  for (const part of header.split(";")) {
    const eq = part.indexOf("=");
    if (eq < 0) continue;
    if (part.slice(0, eq).trim() === name) {
      return part.slice(eq + 1).trim();
    }
  }
  return "";
}

function setCookieAndRedirect(location, token) {
  return new Response(null, {
    status: 303,
    headers: {
      ...NO_STORE_HEADERS,
      Location: sanitizeFelDest(location),
      "Set-Cookie": `${COOKIE}=${token}; Path=${BASE}; Max-Age=${MAX_AGE}; HttpOnly; Secure; SameSite=Lax`,
    },
  });
}

function redirect302(location) {
  return new Response(null, {
    status: 302,
    headers: {
      ...NO_STORE_HEADERS,
      Location: location,
    },
  });
}

async function sha256Hex(s) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");
}

// Constant-time comparison over fixed-length SHA-256 digests so timing leaks neither length nor characters.
async function safeHashEqual(a, b) {
  const [ha, hb] = await Promise.all([sha256Hex(a), sha256Hex(b)]);
  let diff = 0;
  for (let i = 0; i < ha.length; i++) diff |= ha.charCodeAt(i) ^ hb.charCodeAt(i);
  return diff === 0;
}

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

function passwordPage(next, failed) {
  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="robots" content="noindex, nofollow" />
  <title>FEL Research Preview — Universal Foundries</title>
  <style>
    :root {
      --bg: #05080f;
      --card: #0e1625;
      --border: rgba(148, 163, 184, 0.18);
      --ink: #f1f5f9;
      --muted: #94a3b8;
      --cyan: #38bdf8;
      --rose: #fb7185;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      min-height: 100vh;
      display: grid;
      place-items: center;
      padding: 24px;
      background:
        radial-gradient(960px 500px at 18% -10%, rgba(56, 189, 248, 0.12), transparent 60%),
        radial-gradient(780px 420px at 85% 5%, rgba(251, 191, 36, 0.08), transparent 60%),
        var(--bg);
      color: var(--ink);
      font: 16px/1.55 Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      -webkit-font-smoothing: antialiased;
    }
    .box {
      width: 100%;
      max-width: 400px;
      background: var(--card);
      border: 1px solid var(--border);
      border-radius: 16px;
      padding: 32px 28px;
      box-shadow: 0 18px 48px rgba(0, 0, 0, 0.45);
    }
    .brand {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      color: var(--ink);
      text-decoration: none;
      font-weight: 600;
      font-size: 15px;
      margin-bottom: 20px;
    }
    .eyebrow {
      text-transform: uppercase;
      letter-spacing: 0.12em;
      font-size: 11px;
      font-weight: 600;
      color: var(--cyan);
      margin: 0 0 8px;
    }
    h1 {
      font-size: 24px;
      line-height: 1.2;
      margin: 0 0 10px;
    }
    p.sub {
      color: var(--muted);
      font-size: 14px;
      margin: 0 0 20px;
    }
    label {
      display: block;
      font-size: 13px;
      font-weight: 600;
      margin-bottom: 6px;
    }
    input[type="password"] {
      width: 100%;
      min-height: 46px;
      padding: 0 14px;
      border-radius: 10px;
      border: 1px solid rgba(148, 163, 184, 0.28);
      background: #070c17;
      color: var(--ink);
      font: inherit;
    }
    input[type="password"]:focus-visible,
    button:focus-visible,
    a:focus-visible {
      outline: 2px solid var(--cyan);
      outline-offset: 2px;
    }
    button {
      width: 100%;
      min-height: 46px;
      margin-top: 14px;
      border: 0;
      border-radius: 10px;
      background: var(--cyan);
      color: #04101d;
      font: inherit;
      font-weight: 700;
      cursor: pointer;
    }
    button:hover { filter: brightness(1.07); }
    .err {
      margin: 14px 0 0;
      padding: 10px 12px;
      border-radius: 8px;
      background: rgba(251, 113, 133, 0.12);
      border: 1px solid rgba(251, 113, 133, 0.35);
      color: var(--rose);
      font-size: 13.5px;
    }
    .back {
      display: inline-block;
      margin-top: 18px;
      font-size: 13px;
      color: var(--muted);
      text-decoration: none;
    }
    .back:hover { color: var(--cyan); }
  </style>
</head>
<body>
  <form class="box" method="POST" action="${AUTH_PATH}">
    <a class="brand" href="/">
      <svg viewBox="0 0 36 36" width="28" height="28" fill="none" aria-hidden="true">
        <circle cx="18" cy="18" r="15.5" stroke="#38bdf8" stroke-width="1.8" />
        <rect x="9.5" y="9.5" width="7" height="7" rx="1.2" fill="#38bdf8" fill-opacity="0.32" stroke="#38bdf8" stroke-width="1.2" />
        <rect x="19.5" y="9.5" width="7" height="7" rx="1.2" fill="#34d399" fill-opacity="0.35" stroke="#34d399" stroke-width="1.2" />
        <rect x="9.5" y="19.5" width="7" height="7" rx="1.2" fill="#fbbf24" fill-opacity="0.32" stroke="#fbbf24" stroke-width="1.2" />
        <rect x="19.5" y="19.5" width="7" height="7" rx="1.2" fill="#38bdf8" fill-opacity="0.32" stroke="#38bdf8" stroke-width="1.2" />
      </svg>
      <span>Universal Foundries</span>
    </a>
    <p class="eyebrow">Research Preview</p>
    <h1>FEL Lithography Demo</h1>
    <p class="sub">Enter the preview password to open the exposure lab, 3D tour, and beamline.</p>
    <label for="p">Password</label>
    <input id="p" type="password" name="password" placeholder="Preview password" autofocus required autocomplete="current-password" autocapitalize="none" spellcheck="false" />
    <input type="hidden" name="next" value="${esc(next)}" />
    <button type="submit">Open preview</button>
    ${failed ? '<p class="err" role="alert">That password didn’t match. Please try again.</p>' : ""}
    <a class="back" href="/">← Back to Universal Foundries</a>
  </form>
</body>
</html>`;
  return new Response(html, {
    status: 401,
    headers: {
      ...NO_STORE_HEADERS,
      "Content-Type": "text/html; charset=utf-8",
    },
  });
}

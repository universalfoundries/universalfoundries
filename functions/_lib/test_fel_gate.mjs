// SPDX-License-Identifier: Apache-2.0
// Unit tests for functions/_middleware.js (/fel password gate).
// Run via: node --test functions/_lib/test_fel_gate.mjs

import assert from "node:assert/strict";
import test from "node:test";

import { inspectPath, onRequest, sanitizeFelDest } from "../_middleware.js";

const TEST_SECRET = "unit-test-passphrase";

function callGate(url, { method = "GET", headers = {}, body = undefined, env = { FEL_PASSWORD: TEST_SECRET }, upstreamStatus = 200, upstreamBody = "OK" } = {}) {
  let nextCalled = false;
  const request = new Request(url, { method, headers, body });
  const next = async () => {
    nextCalled = true;
    return new Response(upstreamStatus === 304 ? null : upstreamBody, {
      status: upstreamStatus,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  };
  return onRequest({ request, env, next }).then((res) => ({ res, nextCalled }));
}

function extractCookiePair(setCookieHeader) {
  assert.ok(setCookieHeader, "Expected Set-Cookie header");
  return setCookieHeader.split(";")[0];
}

test("public routes outside /fel bypass the gate without FEL_PASSWORD", async () => {
  for (const path of ["/", "/index.html", "/fab-tour.html?site=pocatello", "/review.html", "/api/interest", "/downloads/Universal-Foundries-Whitepaper.pdf"]) {
    const { res, nextCalled } = await callGate(`https://universalfoundries.org${path}`, { env: {} });
    assert.equal(nextCalled, true, `Expected next() for ${path}`);
    assert.equal(res.status, 200);
    assert.equal(await res.text(), "OK");
  }
});

test("missing FEL_PASSWORD fails closed with 503 on /fel", async () => {
  for (const env of [{}, { FEL_PASSWORD: "   " }]) {
    const { res, nextCalled } = await callGate("https://universalfoundries.org/fel/", { env });
    assert.equal(nextCalled, false);
    assert.equal(res.status, 503);
    assert.equal(res.headers.get("Cache-Control"), "no-store");
  }
});

test("unauthenticated requests to /fel pages, assets, and encoded variants return 401", async () => {
  const targets = [
    "/fel",
    "/fel/",
    "/fel/index.html",
    "/fel/model.json",
    "/fel/tour",
    "/fel/tour/",
    "/fel/tour/data/optics.json",
    "/fel/beamline/",
    "/fel/beamline/sims",
    "/fel%2F",
    "/fel%2Fmodel.json",
    "/%66%65%6c/model.json",
    "/%2566el/tour/index.html",
    "/css/%2e%2e/fel/model.json",
    "/FEL/model.json",
  ];
  for (const p of targets) {
    const { res, nextCalled } = await callGate(`https://universalfoundries.org${p}`);
    assert.equal(nextCalled, false, `next() must not run unauthenticated for ${p}`);
    assert.equal(res.status, 401, `Expected 401 for ${p}`);
    assert.equal(res.headers.get("Cache-Control"), "no-store");
    assert.match(await res.text(), /FEL Lithography Demo/);
  }
});

test("malformed percent-encoding returns 400 and never calls next()", async () => {
  const { res, nextCalled } = await callGate("https://universalfoundries.org/fel%ZZ/model.json");
  assert.equal(nextCalled, false);
  assert.equal(res.status, 400);
});

test("POST login succeeds (case-insensitive & trimmed), sets HttpOnly cookie, and redirects to requested /fel subpath", async () => {
  const form = new URLSearchParams({
    password: `  ${TEST_SECRET.toUpperCase()}  `,
    next: "/fel/tour/",
  });
  const { res, nextCalled } = await callGate("https://universalfoundries.org/fel/__auth", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Origin: "https://universalfoundries.org",
    },
    body: form,
  });
  assert.equal(nextCalled, false);
  assert.equal(res.status, 303);
  assert.equal(res.headers.get("Location"), "/fel/tour/");
  const sc = res.headers.get("Set-Cookie") || "";
  assert.match(sc, /^uf_fel_auth=[0-9a-f]{64};/);
  assert.match(sc, /Path=\/fel;/);
  assert.match(sc, /HttpOnly/);
  assert.match(sc, /Secure/);
  assert.match(sc, /SameSite=Lax/);
  assert.equal(sc.includes(TEST_SECRET), false, "Cookie must never contain raw password");

  // Use the issued cookie to load /fel/model.json and revalidate a 304 response
  const cookiePair = extractCookiePair(sc);
  const authed = await callGate("https://universalfoundries.org/fel/model.json", {
    headers: { Cookie: `other=1; ${cookiePair}` },
    upstreamBody: '{"masks":4}',
  });
  assert.equal(authed.nextCalled, true);
  assert.equal(authed.res.status, 200);
  assert.equal(authed.res.headers.get("Cache-Control"), "private, no-cache");
  assert.equal(authed.res.headers.get("X-Robots-Tag"), "noindex, nofollow");
  assert.equal(authed.res.headers.get("Referrer-Policy"), "no-referrer");
  assert.equal(authed.res.headers.get("X-Frame-Options"), "DENY");
  assert.equal(await authed.res.text(), '{"masks":4}');

  const notModified = await callGate("https://universalfoundries.org/fel/model.json", {
    headers: { Cookie: cookiePair, "If-None-Match": '"abc"' },
    upstreamStatus: 304,
  });
  assert.equal(notModified.nextCalled, true);
  assert.equal(notModified.res.status, 304);
  assert.equal(notModified.res.headers.get("Cache-Control"), "private, no-cache");

  // Bare directory URLs redirect to trailing slash when authenticated
  for (const dir of ["/fel", "/fel/tour", "/fel/beamline"]) {
    const redir = await callGate(`https://universalfoundries.org${dir}`, {
      headers: { Cookie: cookiePair },
    });
    assert.equal(redir.nextCalled, false);
    assert.equal(redir.res.status, 302);
    assert.equal(redir.res.headers.get("Location"), `${dir}/`);
  }

  // Changing FEL_PASSWORD invalidates existing cookies automatically
  const rotated = await callGate("https://universalfoundries.org/fel/", {
    headers: { Cookie: cookiePair },
    env: { FEL_PASSWORD: "rotated-new-password" },
  });
  assert.equal(rotated.nextCalled, false);
  assert.equal(rotated.res.status, 401);
});

test("wrong password and cross-origin POST are rejected", async () => {
  const wrong = await callGate("https://universalfoundries.org/fel/__auth", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ password: "wrong-password", next: "/fel/beamline/" }),
  });
  assert.equal(wrong.nextCalled, false);
  assert.equal(wrong.res.status, 401);
  const body = await wrong.res.text();
  assert.match(body, /role="alert"/);
  assert.match(body, /value="\/fel\/beamline\/"/);

  const crossOrigin = await callGate("https://universalfoundries.org/fel/__auth", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Origin: "https://evil.example",
    },
    body: new URLSearchParams({ password: TEST_SECRET, next: "/fel/" }),
  });
  assert.equal(crossOrigin.nextCalled, false);
  assert.equal(crossOrigin.res.status, 403);
});

test("magic link ?k=, ?pw=, and ?password= set cookie and strip secret from Location", async () => {
  for (const param of ["k", "pw", "password"]) {
    const { res, nextCalled } = await callGate(
      `https://universalfoundries.org/fel/tour?${param}=${encodeURIComponent(TEST_SECRET)}&view=scanner`
    );
    assert.equal(nextCalled, false);
    assert.equal(res.status, 303);
    assert.equal(res.headers.get("Location"), "/fel/tour/?view=scanner");
    assert.match(res.headers.get("Set-Cookie") || "", /^uf_fel_auth=[0-9a-f]{64};/);
  }

  const badMagic = await callGate("https://universalfoundries.org/fel/?k=nope");
  assert.equal(badMagic.nextCalled, false);
  assert.equal(badMagic.res.status, 401);
  assert.doesNotMatch(await badMagic.res.text(), /nope/);
});

test("sanitizeFelDest and inspectPath block open redirects and path traversal", () => {
  assert.equal(sanitizeFelDest("//evil.example/fel/"), "/fel/");
  assert.equal(sanitizeFelDest("/\\evil.example"), "/fel/");
  assert.equal(sanitizeFelDest("https://evil.example/fel/"), "/fel/");
  assert.equal(sanitizeFelDest("/"), "/fel/");
  assert.equal(sanitizeFelDest("/fab-tour.html"), "/fel/");
  assert.equal(sanitizeFelDest("/fel/__auth"), "/fel/");
  assert.equal(sanitizeFelDest("/fel/.."), "/fel/");
  assert.equal(sanitizeFelDest("/fel?k=secret"), "/fel/");
  assert.equal(sanitizeFelDest("/fel/beamline/sims?mode=1&pw=secret"), "/fel/beamline/sims?mode=1");

  assert.equal(inspectPath("/foo?/../../fel/model.json").isFel, true);
  assert.equal(inspectPath("/fellowship").isFel, false);
});

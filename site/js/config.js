// SPDX-License-Identifier: Apache-2.0
// Central configuration for universalfoundries.org landing page.
// "/api/interest" posts to the Cloudflare Pages Function (functions/api/interest.js)
// backed by a private D1 database. Set to "" for static-only GitHub Issue fallback.

export const SITE_CONFIG = {
  FORM_ENDPOINT: "/api/interest",
  GITHUB_REPO: "https://github.com/universalfoundries/universalfoundries",
  GITHUB_NEW_ISSUE_URL:
    "https://github.com/universalfoundries/universalfoundries/issues/new",
  WHITEPAPER_PDF: "./downloads/Universal-Foundries-Whitepaper.pdf",
};

-- SPDX-License-Identifier: Apache-2.0
-- Schema for universalfoundries-interest Cloudflare D1 database.

CREATE TABLE IF NOT EXISTS submissions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  organization TEXT NOT NULL DEFAULT '',
  roles_json TEXT NOT NULL DEFAULT '[]',
  message TEXT NOT NULL DEFAULT '',
  country TEXT NOT NULL DEFAULT '',
  user_agent TEXT NOT NULL DEFAULT ''
);

CREATE INDEX IF NOT EXISTS idx_submissions_created_at ON submissions (created_at DESC);

-- Hosted review interviews at /review (functions/api/review/*.js). One row per interview,
-- written as the conversation happens: transcript_json after every turn, memo_draft when
-- the model writes the memo, memo_final/contact/submitted_at when the reviewer sends it.
CREATE TABLE IF NOT EXISTS review_sessions (
  id TEXT PRIMARY KEY,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  handle TEXT NOT NULL DEFAULT '',
  background TEXT NOT NULL DEFAULT '',
  contact TEXT NOT NULL DEFAULT '',
  turns INTEGER NOT NULL DEFAULT 0,
  transcript_json TEXT NOT NULL DEFAULT '[]',
  memo_draft TEXT NOT NULL DEFAULT '',
  memo_final TEXT NOT NULL DEFAULT '',
  submitted_at TEXT NOT NULL DEFAULT '',
  whitepaper_rev TEXT NOT NULL DEFAULT '',
  model TEXT NOT NULL DEFAULT '',
  country TEXT NOT NULL DEFAULT '',
  user_agent TEXT NOT NULL DEFAULT ''
);

CREATE INDEX IF NOT EXISTS idx_review_sessions_updated_at ON review_sessions (updated_at DESC);

-- Daily request counters that cap model spend (functions/_lib/review.js). Keys hold a
-- salted daily hash of the client IP, never the address itself.
CREATE TABLE IF NOT EXISTS review_usage (
  day TEXT NOT NULL,
  key TEXT NOT NULL,
  count INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (day, key)
);

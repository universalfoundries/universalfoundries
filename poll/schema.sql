-- SPDX-License-Identifier: Apache-2.0
-- Cloudflare D1 schema addition for the parked on-site speed-vs.-chips poll (poll/api-poll.js).
-- Append to functions/schema.sql and apply via `wrangler d1 execute <db> --remote --file=poll/schema.sql`
-- when activating the on-site poll.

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
);

CREATE INDEX IF NOT EXISTS idx_speed_poll_created_at ON speed_poll_votes (created_at DESC);

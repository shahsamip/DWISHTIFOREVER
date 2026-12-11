CREATE TABLE IF NOT EXISTS rsvps (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  first_name TEXT NOT NULL,
  attendance TEXT NOT NULL CHECK(attendance IN ('yes','no')),
  guests INTEGER NOT NULL CHECK(guests BETWEEN 0 AND 20),
  wish TEXT NOT NULL DEFAULT '',
  publish INTEGER NOT NULL DEFAULT 0,
  approved INTEGER NOT NULL DEFAULT 0,
  ip_hash TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS rsvps_rate ON rsvps(ip_hash, created_at);

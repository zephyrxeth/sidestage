-- SIDESTAGE schema (SQLite). Portable SQL; migration path to Postgres is straightforward.

CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  display_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,          -- scrypt: salt:hash hex
  role TEXT NOT NULL DEFAULT 'scout',   -- scout | admin
  pseudonym_ok INTEGER NOT NULL DEFAULT 1,
  one_month_grant INTEGER NOT NULL DEFAULT 0,  -- one-time 1-month letter option
  grant_deliver_date TEXT,                     -- one-time letter for this exact date (YYYY-MM-DD)
  custom_date_grant INTEGER NOT NULL DEFAULT 0, -- one-time custom delivery date
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS cities (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  region TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS venues (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  city_id INTEGER NOT NULL REFERENCES cities(id),
  name TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS genres (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS artists (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  genre_id INTEGER REFERENCES genres(id)
);

CREATE TABLE IF NOT EXISTS events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL DEFAULT '',
  type TEXT NOT NULL DEFAULT 'gig',     -- gig | concert | festival
  starts_at TEXT NOT NULL,              -- ISO 8601 UTC
  ends_at TEXT,
  city_id INTEGER NOT NULL REFERENCES cities(id),
  venue_id INTEGER REFERENCES venues(id),
  venue_text TEXT NOT NULL DEFAULT '',  -- free text fallback (small gigs may lack venue record)
  poster_path TEXT,                     -- /uploads/<file> or null
  ticket_url TEXT,                      -- official link; placeholder until real agreement
  price_info TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending_review',
    -- pending_review | verified | updated | cancelled | rejected
  verification_status TEXT NOT NULL DEFAULT 'unverified', -- unverified | source_checked | official
  created_by INTEGER REFERENCES users(id),
  submitted_by_role TEXT NOT NULL DEFAULT 'scout',        -- scout | promoter | community
  duplicate_of INTEGER REFERENCES events(id),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_events_city_status ON events(city_id, status, starts_at);

CREATE TABLE IF NOT EXISTS event_sources (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  event_id INTEGER NOT NULL REFERENCES events(id),
  source_url TEXT NOT NULL,
  source_type TEXT NOT NULL DEFAULT 'other', -- instagram | x | tiktok | website | ticketing | other
  evidence_path TEXT,
  submitted_by INTEGER REFERENCES users(id),
  checked_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS event_artists (
  event_id INTEGER NOT NULL REFERENCES events(id),
  artist_id INTEGER NOT NULL REFERENCES artists(id),
  lineup_order INTEGER NOT NULL DEFAULT 0,
  role TEXT NOT NULL DEFAULT 'performer',
  PRIMARY KEY (event_id, artist_id)
);

CREATE TABLE IF NOT EXISTS event_genres (
  event_id INTEGER NOT NULL REFERENCES events(id),
  genre_id INTEGER NOT NULL REFERENCES genres(id),
  PRIMARY KEY (event_id, genre_id)
);

CREATE TABLE IF NOT EXISTS event_interest (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id),
  event_id INTEGER NOT NULL REFERENCES events(id),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (user_id, event_id)
);

CREATE TABLE IF NOT EXISTS artist_requests (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id),
  artist_id INTEGER NOT NULL REFERENCES artists(id),
  city_id INTEGER NOT NULL REFERENCES cities(id),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (user_id, artist_id, city_id)
);

CREATE TABLE IF NOT EXISTS moderation_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  target_type TEXT NOT NULL,   -- event | artist_request | report
  target_id INTEGER NOT NULL,
  moderator_id INTEGER NOT NULL REFERENCES users(id),
  action TEXT NOT NULL,        -- approve | reject | edit | merge | cancel | resolve_report
  reason TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS reports (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  event_id INTEGER NOT NULL REFERENCES events(id),
  reporter_email TEXT NOT NULL DEFAULT '',  -- optional; reports can be anonymous
  reason TEXT NOT NULL,                      -- wrong_date | cancelled | duplicate | suspicious_link | other
  detail TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'open',       -- open | resolved
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS scout_contributions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id),
  event_id INTEGER NOT NULL REFERENCES events(id),
  contribution_type TEXT NOT NULL,           -- submitted | corrected
  validation_status TEXT NOT NULL DEFAULT 'pending', -- pending | validated | rejected
  reputation_points INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS rate_limits (
  k TEXT NOT NULL,
  ts TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_rate_limits_k_ts ON rate_limits(k, ts);

CREATE TABLE IF NOT EXISTS sessions (
  token TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  expires_at TEXT NOT NULL
);

-- ── Letter Capsule ── letters written now, delivered by email at deliver_at.
-- Letter content lives only in letter_payloads, AES-256-GCM encrypted (src/lib/letters.ts).
CREATE TABLE IF NOT EXISTS letters (
  id TEXT PRIMARY KEY,                         -- uuid
  sender_id INTEGER NOT NULL REFERENCES users(id),
  recipient_email TEXT NOT NULL,
  sender_display TEXT,                         -- NULL = anonymous
  status TEXT NOT NULL DEFAULT 'scheduled',    -- scheduled | processing | sent | failed | cancelled
  deliver_at TEXT NOT NULL,                    -- ISO 8601 UTC
  next_attempt_at TEXT,                        -- ISO 8601 UTC, set after a failed attempt
  attempts INTEGER NOT NULL DEFAULT 0,
  version INTEGER NOT NULL DEFAULT 1,          -- optimistic concurrency
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  sent_at TEXT
);
CREATE INDEX IF NOT EXISTS idx_letters_status_deliver ON letters(status, deliver_at);
CREATE INDEX IF NOT EXISTS idx_letters_sender ON letters(sender_id);

CREATE TABLE IF NOT EXISTS letter_payloads (
  letter_id TEXT PRIMARY KEY REFERENCES letters(id),
  payload_enc TEXT NOT NULL,                   -- base64 ciphertext+tag
  payload_iv TEXT NOT NULL,                    -- base64 iv
  jpeg_enc TEXT,
  jpeg_iv TEXT
);

CREATE TABLE IF NOT EXISTS delivery_attempts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  letter_id TEXT NOT NULL,
  attempted_at TEXT NOT NULL,
  result TEXT NOT NULL,                        -- sent | failed
  error TEXT
);

CREATE TABLE IF NOT EXISTS letter_audit (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  letter_id TEXT,
  actor TEXT NOT NULL,                         -- user:<id> | worker
  action TEXT NOT NULL,                        -- created | updated | cancelled | delivered | delivery_failed
  at TEXT NOT NULL
);

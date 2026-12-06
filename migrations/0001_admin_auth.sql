CREATE TABLE IF NOT EXISTS admin_users (
  uid    TEXT PRIMARY KEY,
  nama   TEXT NOT NULL,
  email  TEXT NOT NULL UNIQUE,
  role   TEXT NOT NULL DEFAULT 'admin',
  status TEXT NOT NULL DEFAULT 'aktif'
);

CREATE TABLE IF NOT EXISTS admin_sessions (
  token_hash      TEXT PRIMARY KEY,
  uid             TEXT NOT NULL,
  user_agent_hash TEXT NOT NULL,
  expires_at      INTEGER NOT NULL,
  revoked_at      INTEGER
);

CREATE INDEX IF NOT EXISTS idx_admin_sessions_uid ON admin_sessions(uid);
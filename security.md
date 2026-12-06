Keamanan	                    Implementasi
Password	                    Firebase Authentication
Anti-bot	                    Cloudflare Turnstile
Verifikasi token	            Firebase JWT + Google public key
Session	                        Random 256-bit token
Penyimpanan session	            Hash SHA-256 di D1
XSS terhadap cookie         	HttpOnly
HTTPS	                        Secure cookie
CSRF	                        SameSite Strict + Origin validation
Session replay              	Token dicabut saat logout
Deteksi browser berbeda	        User-Agent binding
Session expiration	            8 jam
Role authorization	            D1 admin_users
Email	                        Harus terverifikasi


SCHEMA TABEL SEQURITY

CREATE TABLE IF NOT EXISTS admin_users (
    uid TEXT PRIMARY KEY,
    nama TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    role TEXT NOT NULL DEFAULT 'admin'
        CHECK (role = 'admin'),
    status TEXT NOT NULL DEFAULT 'aktif'
        CHECK (status IN ('aktif', 'nonaktif')),
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS admin_sessions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    uid TEXT NOT NULL,
    token_hash TEXT NOT NULL UNIQUE,
    user_agent_hash TEXT NOT NULL,
    created_at INTEGER NOT NULL,
    expires_at INTEGER NOT NULL,
    revoked_at INTEGER,
    FOREIGN KEY (uid) REFERENCES admin_users(uid)
        ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_admin_sessions_uid
ON admin_sessions(uid);

CREATE INDEX IF NOT EXISTS idx_admin_sessions_expiry
ON admin_sessions(expires_at);
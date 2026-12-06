CREATE TABLE IF NOT EXISTS articles (
    id TEXT PRIMARY KEY,

    title TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,

    excerpt TEXT,
    content TEXT NOT NULL,

    cover_image TEXT,
    cover_key TEXT,

    category TEXT,
    author TEXT NOT NULL DEFAULT 'Admin',

    status TEXT NOT NULL DEFAULT 'draft'
        CHECK (status IN ('draft', 'published')),

    views INTEGER NOT NULL DEFAULT 0,

    published_at INTEGER,

    created_at INTEGER NOT NULL DEFAULT (unixepoch()),
    updated_at INTEGER NOT NULL DEFAULT (unixepoch())
);

CREATE INDEX IF NOT EXISTS idx_articles_status
ON articles(status);

CREATE INDEX IF NOT EXISTS idx_articles_published
ON articles(published_at DESC);

CREATE INDEX IF NOT EXISTS idx_articles_created
ON articles(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_articles_slug
ON articles(slug);
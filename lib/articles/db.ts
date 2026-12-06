import "server-only";

import { getCloudflareContext } from "@opennextjs/cloudflare";

export async function getArticleDB() {
  const { env } = await getCloudflareContext({ async: true });
  return env.DB;
}

export async function getArticleBucket() {
  const { env } = await getCloudflareContext({ async: true });
  return env.R2_ARTICLES;
}

export type Article = {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  cover_image: string | null;
  cover_key: string | null;
  category: string | null;
  author: string;
  status: "draft" | "published";
  views: number;
  published_at: number | null;
  created_at: number;
  updated_at: number;
};

export async function getPublishedArticles(limit = 20) {
  const db = await getArticleDB();

  const result = await db
    .prepare(`
      SELECT
        id, title, slug, excerpt,
        cover_image, category, author,
        status, views, published_at,
        created_at, updated_at
      FROM articles
      WHERE status = 'published'
      ORDER BY published_at DESC, created_at DESC
      LIMIT ?
    `)
    .bind(limit)
    .all();

  return result.results as Article[];
}

export async function getArticleBySlug(slug: string) {
  const db = await getArticleDB();

  return db
    .prepare(`
      SELECT *
      FROM articles
      WHERE slug = ?
        AND status = 'published'
      LIMIT 1
    `)
    .bind(slug)
    .first<Article>();
}

export async function getArticleById(id: string) {
  const db = await getArticleDB();

  return db
    .prepare(`
      SELECT *
      FROM articles
      WHERE id = ?
      LIMIT 1
    `)
    .bind(id)
    .first<Article>();
}
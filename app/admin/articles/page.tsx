import { requireAdmin } from "@/lib/auth/session";
import { getArticleDB } from "@/lib/articles/db";
import ArticleList from "@/components/artcles/ArticleList";

// export const dynamic = "force-dynamic";

export default async function AdminArticlesPage() {
  await requireAdmin();

  const db = await getArticleDB();

  const result = await db
    .prepare(`
      SELECT
        id, title, slug, category,
        status, views, created_at
      FROM articles
      ORDER BY created_at DESC
    `)
    .all();

  return (
    <main className="min-h-screen bg-gray-50 p-4 dark:bg-gray-950 sm:p-8">
      <div className="mx-auto max-w-7xl">
        <ArticleList initialArticles={result.results as any[]} />
      </div>
    </main>
  );
}
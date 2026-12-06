import { notFound } from "next/navigation";

import { requireAdmin } from "@/lib/auth/session";
import { getArticleById } from "@/lib/articles/db";
import ArticleForm from "@/components/artcles/ArticleForm";

// export const dynamic = "force-dynamic";

export default async function EditArticlePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();

  const { id } = await params;

  const article = await getArticleById(id);

  if (!article) notFound();

  return (
    <main className="min-h-screen bg-gray-50 p-4 dark:bg-gray-950 sm:p-8">
      <div className="mx-auto max-w-6xl rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900 sm:p-8">
        <ArticleForm
          initialData={{
            id: article.id,
            title: article.title,
            excerpt: article.excerpt,
            content: article.content,
            category: article.category,
            status: article.status,
            cover_image: article.cover_image,
          }}
        />
      </div>
    </main>
  );
}
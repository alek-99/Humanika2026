import { requireAdmin } from "@/lib/auth/session";
import ArticleForm from "@/components/artcles/ArticleForm";

// export const dynamic = "force-dynamic";

export default async function AddArticlePage() {
  await requireAdmin();

  return (
    <main className="min-h-screen bg-gray-50 p-4 dark:bg-gray-950 sm:p-8">
      <div className="mx-auto max-w-6xl rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900 sm:p-8">
        <ArticleForm />
      </div>
    </main>
  );
}
import type { Metadata } from "next";
import Link from "next/link";

import ArticleCard from "@/components/artcles/ArticleCard";
import { getPublishedArticles } from "@/lib/articles/db";

export const metadata: Metadata = {
  title: "Artikel dan Informasi",
  description: "Daftar artikel dan informasi terbaru.",
};

// export const dynamic = "force-dynamic";

export default async function ArticlesPage() {
  const articles = await getPublishedArticles(100);

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-16 dark:bg-gray-950 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-12">
          <Link
            href="/"
            className="text-sm text-blue-600 hover:underline"
          >
            ← Kembali ke Beranda
          </Link>

          <p className="mt-8 text-sm font-bold uppercase tracking-widest text-blue-600">
            Artikel & Informasi
          </p>

          <h1 className="mt-3 text-4xl font-extrabold text-gray-900 dark:text-white sm:text-5xl">
            Semua Artikel
          </h1>

          <p className="mt-4 max-w-2xl text-gray-600 dark:text-gray-400">
            Jelajahi berbagai informasi, berita, dan artikel terbaru
            dari kami.
          </p>
        </div>

        {articles.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-300 p-16 text-center dark:border-gray-700">
            Belum ada artikel yang dipublikasikan.
          </div>
        ) : (
          <>
            <p className="mb-6 text-sm text-gray-500">
              Menampilkan {articles.length} artikel
            </p>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {articles.map((article) => (
                <ArticleCard
                  key={article.id}
                  article={article}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </main>
  );
}
import Link from "next/link";

import ArticleCard from "./ArticleCard";
import { getPublishedArticles } from "@/lib/articles/db";

export default async function LatestArticles() {
  const articles = await getPublishedArticles(6);

  return (
    <section className="bg-gray-50 px-4 py-20 dark:bg-gray-950 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <span className="text-sm font-bold uppercase tracking-[0.2em] text-blue-600">
              Informasi & Berita
            </span>

            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white sm:text-4xl">
              Artikel Terbaru
            </h2>

            <p className="mt-3 max-w-xl text-gray-600 dark:text-gray-400">
              Temukan informasi, berita, dan berbagai artikel terbaru
              dari kami.
            </p>
          </div>

          <Link
            href="/artikel"
            className="inline-flex w-fit items-center gap-2 rounded-xl border border-gray-300 px-5 py-3 text-sm font-semibold transition hover:border-blue-600 hover:bg-blue-600 hover:text-white dark:border-gray-700"
          >
            Semua Artikel
            <span>→</span>
          </Link>
        </div>

        {articles.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-300 bg-white py-16 text-center dark:border-gray-700 dark:bg-gray-900">
            <p className="font-semibold text-gray-700 dark:text-gray-300">
              Belum ada artikel.
            </p>
            <p className="mt-2 text-sm text-gray-500">
              Artikel terbaru akan ditampilkan di sini.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {articles.map((article) => (
              <ArticleCard
                key={article.id}
                article={article}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
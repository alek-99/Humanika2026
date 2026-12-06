import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { getArticleBySlug } from "@/lib/articles/db";

type Props = {
  params: Promise<{ slug: string }>;
};

// export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: Props): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);

  if (!article) {
    return { title: "Artikel Tidak Ditemukan" };
  }

  return {
    title: article.title,
    description: article.excerpt || article.title,
    openGraph: {
      title: article.title,
      description: article.excerpt || article.title,
      images: article.cover_image
        ? [article.cover_image]
        : [],
      type: "article",
    },
  };
}

export default async function ArticleDetailPage({
  params,
}: Props) {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);

  if (!article) notFound();

  const date = article.published_at
    ? new Date(article.published_at * 1000)
    : new Date(article.created_at * 1000);

  return (
    <main className="min-h-screen bg-white dark:bg-gray-950">
      <article className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <Link
          href="/artikel"
          className="text-sm font-medium text-blue-600 hover:underline"
        >
          ← Semua Artikel
        </Link>

        <header className="mb-10 mt-10">
          {article.category && (
            <span className="rounded-full bg-blue-50 px-4 py-2 text-xs font-bold text-blue-700 dark:bg-blue-950 dark:text-blue-300">
              {article.category}
            </span>
          )}

          <h1 className="mt-6 text-3xl font-extrabold leading-tight text-gray-900 dark:text-white sm:text-5xl">
            {article.title}
          </h1>

          {article.excerpt && (
            <p className="mt-6 text-lg leading-8 text-gray-600 dark:text-gray-400">
              {article.excerpt}
            </p>
          )}

          <div className="mt-6 flex flex-wrap gap-3 text-sm text-gray-500">
            <span>{article.author}</span>
            <span>•</span>
            <time dateTime={date.toISOString()}>
              {date.toLocaleDateString("id-ID", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </time>
          </div>
        </header>

        {article.cover_image && (
          <div className="relative mb-10 aspect-video overflow-hidden rounded-2xl bg-gray-100">
            <Image
              src={article.cover_image}
              alt={article.title}
              fill
              priority
              sizes="(max-width: 768px) 100vw, 896px"
              className="object-cover"
            />
          </div>
        )}

        {/* Konten berupa teks biasa, bukan HTML mentah */}
        <div className="whitespace-pre-wrap break-words text-base leading-8 text-gray-700 dark:text-gray-300">
          {article.content}
        </div>

        <div className="mt-16 border-t border-gray-200 pt-8 dark:border-gray-800">
          <Link
            href="/artikel"
            className="font-semibold text-blue-600 hover:underline"
          >
            ← Baca artikel lainnya
          </Link>
        </div>
      </article>
    </main>
  );
}
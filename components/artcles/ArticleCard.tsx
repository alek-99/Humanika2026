import Image from "next/image";
import Link from "next/link";

type Article = {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  cover_image: string | null;
  category: string | null;
  author: string;
  published_at: number | null;
};

export default function ArticleCard({
  article,
}: {
  article: Article;
}) {
  const date = article.published_at
    ? new Date(article.published_at * 1000)
    : null;

  return (
    <article className="group overflow-hidden rounded-2xl border border-gray-200 bg-white transition-all duration-300 hover:-translate-y-1 hover:shadow-xl dark:border-gray-800 dark:bg-gray-900">
      <Link
        href={`/articles/${encodeURIComponent(article.slug)}`}
        className="block"
      >
        <div className="relative aspect-[16/10] overflow-hidden bg-gray-100 dark:bg-gray-800">
          {article.cover_image ? (
            <Image
              src={article.cover_image}
              alt={article.title}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-center justify-center">
              <span className="text-sm text-gray-400">
                Tidak ada gambar
              </span>
            </div>
          )}

          {article.category && (
            <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-gray-800 shadow">
              {article.category}
            </span>
          )}
        </div>
      </Link>

      <div className="p-5">
        <div className="mb-3 flex items-center gap-2 text-xs text-gray-500">
          {date && (
            <time dateTime={date.toISOString()}>
              {date.toLocaleDateString("id-ID", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </time>
          )}
          <span>•</span>
          <span>{article.author}</span>
        </div>

        <Link href={`/articles/${encodeURIComponent(article.slug)}`}>
          <h3 className="line-clamp-2 text-lg font-bold leading-snug text-gray-900 transition-colors group-hover:text-blue-600 dark:text-white">
            {article.title}
          </h3>
        </Link>

        <p className="mt-3 line-clamp-3 text-sm leading-6 text-gray-600 dark:text-gray-400">
          {article.excerpt || "Baca artikel selengkapnya."}
        </p>

        <Link
          href={`/articles/${encodeURIComponent(article.slug)}`}
          className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-blue-600 transition-all hover:gap-3"
        >
          Baca selengkapnya
          <span aria-hidden="true">→</span>
        </Link>
      </div>
    </article>
  );
}
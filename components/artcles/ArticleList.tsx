"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Plus,
  Pencil,
  Trash2,
  Eye,
  FileText,
  Loader2,
  ExternalLink,
} from "lucide-react";

type Article = {
  id: string;
  title: string;
  slug: string;
  category: string | null;
  status: "draft" | "published";
  views: number;
  created_at: number;
};

export default function ArticleList({
  initialArticles,
}: {
  initialArticles: Article[];
}) {
  const [articles, setArticles] = useState(initialArticles);
  const [loading, setLoading] = useState<string | null>(null);

  async function loadArticles() {
    const response = await fetch("/api/admin/articles", {
      cache: "no-store",
    });

    const result = await response.json();

    if (response.ok && result.success) {
      setArticles(result.data);
    }
  }

  useEffect(() => {
    loadArticles();
  }, []);

  async function deleteArticle(id: string) {
    const confirmed = window.confirm(
      "Yakin ingin menghapus artikel ini? Gambar cover juga akan dihapus."
    );

    if (!confirmed) return;

    setLoading(id);

    try {
      const response = await fetch(`/api/admin/articles/${id}`, {
        method: "DELETE",
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || "Gagal menghapus artikel.");
      }

      setArticles((previous) =>
        previous.filter((article) => article.id !== id)
      );
    } catch (error) {
      alert(
        error instanceof Error
          ? error.message
          : "Terjadi kesalahan."
      );
    } finally {
      setLoading(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Manajemen Artikel
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Kelola seluruh artikel website.
          </p>
        </div>

        <Link
          href="/admin/articles/tambah"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
        >
          <Plus size={18} />
          Tambah Artikel
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
          <FileText className="mb-3 text-blue-600" />
          <p className="text-sm text-gray-500">Total Artikel</p>
          <p className="mt-1 text-2xl font-bold">
            {articles.length}
          </p>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
          <Eye className="mb-3 text-green-600" />
          <p className="text-sm text-gray-500">Dipublikasikan</p>
          <p className="mt-1 text-2xl font-bold">
            {articles.filter((a) => a.status === "published").length}
          </p>
        </div>

        <div className="col-span-2 rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900 lg:col-span-1">
          <FileText className="mb-3 text-orange-500" />
          <p className="text-sm text-gray-500">Draft</p>
          <p className="mt-1 text-2xl font-bold">
            {articles.filter((a) => a.status === "draft").length}
          </p>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[650px] text-left text-sm">
            <thead className="bg-gray-50 text-gray-500 dark:bg-gray-800">
              <tr>
                <th className="px-5 py-4">Artikel</th>
                <th className="px-5 py-4">Kategori</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4">Tanggal</th>
                <th className="px-5 py-4 text-right">Aksi</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {articles.map((article) => (
                <tr key={article.id}>
                  <td className="px-5 py-4">
                    <p className="font-semibold text-gray-900 dark:text-white">
                      {article.title}
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      /articles/{article.slug}
                    </p>
                  </td>

                  <td className="px-5 py-4">
                    {article.category || "-"}
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        article.status === "published"
                          ? "bg-green-100 text-green-700"
                          : "bg-orange-100 text-orange-700"
                      }`}
                    >
                      {article.status === "published"
                        ? "Published"
                        : "Draft"}
                    </span>
                  </td>

                  <td className="px-5 py-4 text-gray-500">
                    {new Date(article.created_at * 1000).toLocaleDateString(
                      "id-ID"
                    )}
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex justify-end gap-2">
                      {article.status === "published" && (
                        <Link
                          href={`/artikel/${encodeURIComponent(article.slug)}`}
                          target="_blank"
                          aria-label="Lihat artikel"
                          className="rounded-lg border p-2 hover:bg-gray-100 dark:border-gray-700 dark:hover:bg-gray-800"
                        >
                          <ExternalLink size={16} />
                        </Link>
                      )}

                      <Link
                        href={`/admin/articles/${article.id}/edit`}
                        aria-label="Edit artikel"
                        className="rounded-lg border p-2 text-blue-600 hover:bg-blue-50 dark:border-gray-700"
                      >
                        <Pencil size={16} />
                      </Link>

                      <button
                        type="button"
                        disabled={loading === article.id}
                        onClick={() => deleteArticle(article.id)}
                        aria-label="Hapus artikel"
                        className="rounded-lg border p-2 text-red-600 hover:bg-red-50 disabled:opacity-50 dark:border-gray-700"
                      >
                        {loading === article.id ? (
                          <Loader2 size={16} className="animate-spin" />
                        ) : (
                          <Trash2 size={16} />
                        )}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {articles.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-16 text-center text-gray-500"
                  >
                    Belum ada artikel. Silakan tambahkan artikel baru.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
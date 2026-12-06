"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ImagePlus,
  Loader2,
  Save,
  ArrowLeft,
} from "lucide-react";
import Link from "next/link";

type InitialArticle = {
  id: string;
  title: string;
  excerpt: string | null;
  content: string;
  category: string | null;
  status: "draft" | "published";
  cover_image: string | null;
};

export default function ArticleForm({
  initialData,
}: {
  initialData?: InitialArticle;
}) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState(initialData?.title ?? "");
  const [excerpt, setExcerpt] = useState(initialData?.excerpt ?? "");
  const [content, setContent] = useState(initialData?.content ?? "");
  const [category, setCategory] = useState(initialData?.category ?? "");
  const [status, setStatus] = useState(
    initialData?.status ?? "draft"
  );

  const [preview, setPreview] = useState(
    initialData?.cover_image ?? ""
  );

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function handleImage(file?: File) {
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Gunakan gambar JPG, PNG, atau WebP.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Ukuran gambar maksimal 5 MB.");
      return;
    }

    setError("");

    setPreview(URL.createObjectURL(file));
  }

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const formData = new FormData();

      formData.append("title", title);
      formData.append("excerpt", excerpt);
      formData.append("content", content);
      formData.append("category", category);
      formData.append("status", status);

      const file = fileRef.current?.files?.[0];

      if (file) {
        formData.append("cover", file);
      }

      const url = initialData
        ? `/api/admin/articles/${initialData.id}`
        : "/api/admin/articles";

      const response = await fetch(url, {
        method: initialData ? "PATCH" : "POST",
        credentials: "same-origin",
        body: formData,
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.error || "Gagal menyimpan artikel."
        );
      }

      router.push("/admin/articles");
      router.refresh();

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-7">
      <div>
        <Link
          href="/admin/articles"
          className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-blue-600"
        >
          <ArrowLeft size={16} />
          Kembali ke artikel
        </Link>

        <h1 className="mt-5 text-2xl font-bold text-gray-900 dark:text-white">
          {initialData ? "Edit Artikel" : "Tambah Artikel"}
        </h1>

        <p className="mt-2 text-sm text-gray-500">
          Lengkapi informasi artikel yang ingin diterbitkan.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      <div className="grid gap-7 lg:grid-cols-[1fr_300px]">
        <div className="space-y-5">
          <div>
            <label className="mb-2 block text-sm font-semibold">
              Judul Artikel
            </label>
            <input
              required
              maxLength={200}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Masukkan judul artikel"
              className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-900"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold">
              Ringkasan
            </label>
            <textarea
              rows={3}
              maxLength={500}
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              placeholder="Ringkasan singkat artikel..."
              className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-900"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold">
              Konten Artikel
            </label>
            <textarea
              required
              rows={18}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Tulis konten artikel di sini..."
              className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 leading-7 outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-900"
            />
            <p className="mt-2 text-xs text-gray-500">
              Format saat ini berupa teks biasa. Baris baru akan dipertahankan.
            </p>
          </div>
        </div>

        <aside className="space-y-5">
          <div className="rounded-2xl border border-gray-200 p-5 dark:border-gray-800">
            <label className="mb-3 block text-sm font-semibold">
              Cover Artikel
            </label>

            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="relative flex aspect-video w-full flex-col items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 text-gray-500 hover:border-blue-500 dark:border-gray-700 dark:bg-gray-900"
            >
              {preview ? (
                <img
                  src={preview}
                  alt="Preview cover"
                  className="absolute inset-0 h-full w-full object-cover"
                />
              ) : (
                <>
                  <ImagePlus size={30} />
                  <span className="mt-2 text-xs">
                    Pilih gambar
                  </span>
                </>
              )}
            </button>

            <input
              ref={fileRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={(e) => handleImage(e.target.files?.[0])}
            />

            <p className="mt-3 text-xs text-gray-500">
              JPG, PNG, WebP. Maksimal 5 MB.
            </p>
          </div>

          <div className="rounded-2xl border border-gray-200 p-5 dark:border-gray-800">
            <label className="mb-2 block text-sm font-semibold">
              Kategori
            </label>
            <input
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              maxLength={100}
              placeholder="Contoh: Berita"
              className="w-full rounded-xl border border-gray-200 px-3 py-3 outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-900"
            />

            <label className="mb-2 mt-5 block text-sm font-semibold">
              Status Artikel
            </label>

            <select
              value={status}
              onChange={(e) =>
                setStatus(e.target.value as "draft" | "published")
              }
              className="w-full rounded-xl border border-gray-200 px-3 py-3 outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-900"
            >
              <option value="draft">Draft</option>
              <option value="published">Publikasikan</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? (
              <Loader2 size={18} className="animate-spin" />
            ) : (
              <Save size={18} />
            )}

            {loading ? "Menyimpan..." : "Simpan Artikel"}
          </button>
        </aside>
      </div>
    </form>
  );
}
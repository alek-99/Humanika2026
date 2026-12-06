export function createSlug(value: string) {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 150);
}

export function validateArticle(data: {
  title: string;
  content: string;
  excerpt?: string;
  category?: string;
  status: string;
}) {
  const title = data.title?.trim();
  const content = data.content?.trim();

  if (!title || title.length > 200) {
    throw new Error("Judul artikel wajib diisi dan maksimal 200 karakter.");
  }

  if (!content) {
    throw new Error("Konten artikel wajib diisi.");
  }

  if (content.length > 500_000) {
    throw new Error("Konten artikel terlalu panjang.");
  }

  if (!["draft", "published"].includes(data.status)) {
    throw new Error("Status artikel tidak valid.");
  }

  if ((data.excerpt?.length ?? 0) > 500) {
    throw new Error("Ringkasan maksimal 500 karakter.");
  }

  if ((data.category?.length ?? 0) > 100) {
    throw new Error("Kategori maksimal 100 karakter.");
  }
}
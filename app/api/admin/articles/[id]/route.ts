import { NextResponse } from "next/server";
import { getCloudflareContext } from "@opennextjs/cloudflare";

import { requireAdminApi } from "@/lib/auth/require-admin";
import { getArticleById } from "@/lib/articles/db";
import {
  createSlug,
  validateArticle,
} from "@/lib/articles/validation";

// export const runtime = "edge";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

type Context = {
  params: Promise<{ id: string }>;
};

async function generateSlug(
  db: D1Database,
  title: string,
  currentId: string
) {
  const base = createSlug(title);

  if (!base) throw new Error("Judul tidak valid.");

  let slug = base;
  let count = 1;

  while (true) {
    const existing = await db
      .prepare(`
        SELECT id FROM articles
        WHERE slug = ? AND id != ?
        LIMIT 1
      `)
      .bind(slug, currentId)
      .first();

    if (!existing) return slug;

    count++;
    slug = `${base}-${count}`;
  }
}

export async function PATCH(
  request: Request,
  { params }: Context
) {
  let uploadedKey: string | null = null;

  try {
    const auth = await requireAdminApi(request);

    if (auth.error) return auth.error;

    const { id } = await params;

    const { env } = await getCloudflareContext({ async: true });

    const existing = await getArticleById(id);

    if (!existing) {
      return NextResponse.json(
        { success: false, error: "Artikel tidak ditemukan." },
        { status: 404 }
      );
    }

    const formData = await request.formData();

    const title = String(formData.get("title") ?? "");
    const excerpt = String(formData.get("excerpt") ?? "");
    const content = String(formData.get("content") ?? "");
    const category = String(formData.get("category") ?? "");
    const status = String(formData.get("status") ?? "draft");

    validateArticle({
      title,
      excerpt,
      content,
      category,
      status,
    });

    const slug = await generateSlug(env.DB, title, id);

    let coverKey = existing.cover_key;
    let coverImage = existing.cover_image;

    const image = formData.get("cover");

    if (image instanceof File && image.size > 0) {
      if (!ALLOWED_TYPES.includes(image.type)) {
        return NextResponse.json(
          { success: false, error: "Format gambar tidak valid." },
          { status: 400 }
        );
      }

      if (image.size > MAX_IMAGE_SIZE) {
        return NextResponse.json(
          { success: false, error: "Ukuran gambar maksimal 5 MB." },
          { status: 400 }
        );
      }

      const extension = {
        "image/jpeg": "jpg",
        "image/png": "png",
        "image/webp": "webp",
      }[image.type];

      uploadedKey = `articles/${id}/${crypto.randomUUID()}.${extension}`;

      await env.R2_ARTICLES.put(
        uploadedKey,
        await image.arrayBuffer(),
        {
          httpMetadata: {
            contentType: image.type,
            cacheControl: "public, max-age=31536000, immutable",
          },
        }
      );

      coverKey = uploadedKey;
      coverImage = `/api/media/${uploadedKey}`;
    }

    const now = Math.floor(Date.now() / 1000);

    // Pertahankan tanggal publikasi awal ketika artikel tetap terbit.
    const publishedAt =
      status === "published"
        ? existing.published_at ?? now
        : null;

    await env.DB
      .prepare(`
        UPDATE articles
        SET
          title = ?,
          slug = ?,
          excerpt = ?,
          content = ?,
          cover_image = ?,
          cover_key = ?,
          category = ?,
          status = ?,
          published_at = ?,
          updated_at = ?
        WHERE id = ?
      `)
      .bind(
        title.trim(),
        slug,
        excerpt.trim() || null,
        content,
        coverImage,
        coverKey,
        category.trim() || null,
        status,
        publishedAt,
        now,
        id
      )
      .run();

    // Hapus cover lama setelah update database berhasil.
    if (uploadedKey && existing.cover_key) {
      try {
        await env.R2_ARTICLES.delete(existing.cover_key);
      } catch (error) {
        console.error("OLD COVER DELETE FAILED:", error);
      }
    }

    return NextResponse.json({
      success: true,
      message: "Artikel berhasil diperbarui.",
      data: { id, slug },
    });

  } catch (error) {
    console.error("ADMIN ARTICLES PATCH:", error);

    // Bersihkan upload baru jika proses update gagal.
    if (uploadedKey) {
      try {
        const { env } = await getCloudflareContext({ async: true });
        await env.R2_ARTICLES.delete(uploadedKey);
      } catch {}
    }

    return NextResponse.json(
      { success: false, error: "Gagal memperbarui artikel." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: Context
) {
  try {
    const auth = await requireAdminApi(request);

    if (auth.error) return auth.error;

    const { id } = await params;

    const { env } = await getCloudflareContext({ async: true });

    const article = await getArticleById(id);

    if (!article) {
      return NextResponse.json(
        { success: false, error: "Artikel tidak ditemukan." },
        { status: 404 }
      );
    }

    await env.DB
      .prepare("DELETE FROM articles WHERE id = ?")
      .bind(id)
      .run();

    if (article.cover_key) {
      try {
        await env.R2_ARTICLES.delete(article.cover_key);
      } catch (error) {
        console.error("R2 DELETE FAILED:", error);
      }
    }

    return NextResponse.json({
      success: true,
      message: "Artikel berhasil dihapus.",
    });

  } catch (error) {
    console.error("ADMIN ARTICLES DELETE:", error);

    return NextResponse.json(
      { success: false, error: "Gagal menghapus artikel." },
      { status: 500 }
    );
  }
}
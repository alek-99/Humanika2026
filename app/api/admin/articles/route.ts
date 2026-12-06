import { NextResponse } from "next/server";
import { getCloudflareContext } from "@opennextjs/cloudflare";

import { requireAdminApi } from "@/lib/auth/require-admin";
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

function jsonError(message: string, status = 400) {
  return NextResponse.json(
    { success: false, error: message },
    { status }
  );
}

async function generateUniqueSlug(
  db: D1Database,
  title: string
) {
  const base = createSlug(title);

  if (!base) {
    throw new Error("Judul tidak dapat dijadikan slug.");
  }

  let slug = base;
  let counter = 1;

  while (true) {
    const exists = await db
      .prepare("SELECT id FROM articles WHERE slug = ? LIMIT 1")
      .bind(slug)
      .first();

    if (!exists) return slug;

    counter++;
    slug = `${base}-${counter}`;
  }
}

export async function GET(request: Request) {
  try {
    const auth = await requireAdminApi(request);

    if (auth.error) return auth.error;

    const { env } = await getCloudflareContext({ async: true });

    const result = await env.DB
      .prepare(`
        SELECT *
        FROM articles
        ORDER BY created_at DESC
      `)
      .all();

    return NextResponse.json({
      success: true,
      data: result.results,
    });
  } catch (error) {
    console.error("ADMIN ARTICLES GET:", error);
    return jsonError("Gagal mengambil artikel.", 500);
  }
}

export async function POST(request: Request) {
  try {
    const auth = await requireAdminApi(request);

    if (auth.error) return auth.error;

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

    const { env } = await getCloudflareContext({ async: true });

    const id = crypto.randomUUID();
    const slug = await generateUniqueSlug(env.DB, title);

    const image = formData.get("cover");

    let coverKey: string | null = null;
    let coverImage: string | null = null;

    if (image instanceof File && image.size > 0) {
      if (!ALLOWED_TYPES.includes(image.type)) {
        return jsonError("Format gambar harus JPG, PNG, atau WebP.");
      }

      if (image.size > MAX_IMAGE_SIZE) {
        return jsonError("Ukuran gambar maksimal 5 MB.");
      }

      const extension = {
        "image/jpeg": "jpg",
        "image/png": "png",
        "image/webp": "webp",
      }[image.type];

      coverKey = `articles/${id}/${crypto.randomUUID()}.${extension}`;

      await env.R2_ARTICLES.put(
        coverKey,
        await image.arrayBuffer(),
        {
          httpMetadata: {
            contentType: image.type,
            cacheControl: "public, max-age=31536000, immutable",
          },
        }
      );

      coverImage = `/api/media/${coverKey}`;
    }

    const now = Math.floor(Date.now() / 1000);

    const publishedAt =
      status === "published" ? now : null;

    await env.DB
      .prepare(`
        INSERT INTO articles (
          id,
          title,
          slug,
          excerpt,
          content,
          cover_image,
          cover_key,
          category,
          author,
          status,
          published_at,
          created_at,
          updated_at
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `)
      .bind(
        id,
        title.trim(),
        slug,
        excerpt.trim() || null,
        content,
        coverImage,
        coverKey,
        category.trim() || null,
        "Admin",
        status,
        publishedAt,
        now,
        now
      )
      .run();

    return NextResponse.json({
      success: true,
      message: "Artikel berhasil dibuat.",
      data: {
        id,
        slug,
      },
    }, { status: 201 });

  } catch (error) {
    console.error("ADMIN ARTICLES POST:", error);
    return jsonError(
      error instanceof Error ? error.message : "Gagal membuat artikel.",
      500
    );
  }
}
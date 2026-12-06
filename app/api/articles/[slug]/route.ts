import { NextResponse } from "next/server";
import { getArticleDB } from "@/lib/articles/db";

// export const runtime = "edge";

type Context = {
  params: Promise<{ slug: string }>;
};

export async function GET(
  request: Request,
  { params }: Context
) {
  try {
    const { slug } = await params;

    const db = await getArticleDB();

    const article = await db
      .prepare(`
        SELECT
          id, title, slug, excerpt, content,
          cover_image, category, author,
          views, published_at, created_at
        FROM articles
        WHERE slug = ?
          AND status = 'published'
        LIMIT 1
      `)
      .bind(slug)
      .first();

    if (!article) {
      return NextResponse.json(
        { success: false, error: "Artikel tidak ditemukan." },
        { status: 404 }
      );
    }

    // Increment view secara terpisah agar tidak menghambat pembacaan.
    await db
      .prepare(`
        UPDATE articles
        SET views = views + 1
        WHERE slug = ? AND status = 'published'
      `)
      .bind(slug)
      .run();

    return NextResponse.json({
      success: true,
      data: {
        ...article,
        views: Number(article.views ?? 0) + 1,
      },
    });

  } catch (error) {
    console.error("PUBLIC ARTICLE DETAIL:", error);

    return NextResponse.json(
      { success: false, error: "Gagal mengambil artikel." },
      { status: 500 }
    );
  }
}
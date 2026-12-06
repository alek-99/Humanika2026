import { NextResponse } from "next/server";
import { getArticleDB } from "@/lib/articles/db";

// export const runtime = "edge";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);

    const page = Math.max(
      1,
      Number(searchParams.get("page")) || 1
    );

    const limit = Math.min(
      30,
      Math.max(1, Number(searchParams.get("limit")) || 12)
    );

    const offset = (page - 1) * limit;
    const search = (searchParams.get("search") ?? "").trim();
    const category = (searchParams.get("category") ?? "").trim();

    const db = await getArticleDB();

    const conditions = ["status = 'published'"];
    const bindings: (string | number)[] = [];

    if (search) {
      conditions.push("(title LIKE ? OR excerpt LIKE ?)");
      bindings.push(`%${search}%`, `%${search}%`);
    }

    if (category) {
      conditions.push("category = ?");
      bindings.push(category);
    }

    const where = conditions.join(" AND ");

    const [articles, count] = await Promise.all([
      db.prepare(`
        SELECT
          id, title, slug, excerpt,
          cover_image, category, author,
          views, published_at, created_at
        FROM articles
        WHERE ${where}
        ORDER BY published_at DESC, created_at DESC
        LIMIT ? OFFSET ?
      `)
        .bind(...bindings, limit, offset)
        .all(),

      db.prepare(`
        SELECT COUNT(*) AS total
        FROM articles
        WHERE ${where}
      `)
        .bind(...bindings)
        .first<{ total: number }>(),
    ]);

    const total = count?.total ?? 0;

    return NextResponse.json(
      {
        success: true,
        data: articles.results,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      },
      {
        headers: {
          "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
        },
      }
    );

  } catch (error) {
    console.error("PUBLIC ARTICLES:", error);

    return NextResponse.json(
      { success: false, error: "Gagal mengambil artikel." },
      { status: 500 }
    );
  }
}
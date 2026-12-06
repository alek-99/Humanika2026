import { NextResponse } from "next/server";
import { getAdminSession, getServerConfig } from "@/lib/auth/session";

type Result = { error: NextResponse; uid?: undefined } | { error?: undefined; uid: string };

/**
 * Penjaga untuk API route admin (mengembalikan JSON 401/403, bukan redirect).
 * Memakai getAdminSession() dari session.ts: cookie HttpOnly, hash token di D1,
 * status aktif, role admin, dan cek User-Agent sudah ditangani di sana.
 */
export async function requireAdminApi(request: Request): Promise<Result> {
  // Proteksi CSRF: request yang mengubah data harus berasal dari origin aplikasi.
  if (!["GET", "HEAD"].includes(request.method)) {
    const { appOrigin } = await getServerConfig();
    const expected = appOrigin || new URL(request.url).origin;
    if (request.headers.get("origin") !== expected) {
      return { error: NextResponse.json({ error: "Origin tidak valid." }, { status: 403 }) };
    }
  }

  const user = await getAdminSession();
  if (!user) return { error: NextResponse.json({ error: "Belum login." }, { status: 401 }) };
  return { uid: user.uid };
}

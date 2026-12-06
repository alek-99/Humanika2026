import { NextRequest, NextResponse } from "next/server";

import {
  getDB,
  getServerConfig,
  hashValue,
  SESSION_COOKIE,
} from "@/lib/auth/session";

export async function POST(request: NextRequest) {
  const { appOrigin } = await getServerConfig();

  if (!appOrigin) {
    return NextResponse.json(
      { message: "Konfigurasi APP_ORIGIN di server belum diatur." },
      { status: 500 }
    );
  }

  const origin = request.headers.get("origin");

  if (!origin || origin !== new URL(appOrigin).origin) {
    return NextResponse.json(
      { message: "Origin tidak valid." },
      { status: 403 }
    );
  }

  const token = request.cookies.get(SESSION_COOKIE)?.value;

  if (token) {
    const db = await getDB();
    const tokenHash = await hashValue(token);

    await db
      .prepare(`
        UPDATE admin_sessions
        SET revoked_at = ?
        WHERE token_hash = ?
          AND revoked_at IS NULL
      `)
      .bind(Math.floor(Date.now() / 1000), tokenHash)
      .run();
  }

  const response = NextResponse.json({
    success: true,
    message: "Logout berhasil.",
  });

  response.cookies.set({
    name: SESSION_COOKIE,
    value: "",
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: 0,
  });

  response.headers.set("Cache-Control", "no-store");

  return response;
}
// app/api/auth/session/route.ts  (GANTI total route lama)
import { NextRequest, NextResponse } from "next/server";

import {
  SESSION_COOKIE,
  SESSION_DURATION_SECONDS,
  generateSessionToken,
  getDB,
  getServerConfig,
  hashValue,
} from "@/lib/auth/session";
import {
  AuthVerificationError,
  verifyFirebaseToken,
  verifyTurnstile,
} from "@/lib/auth/verify";

function fail(code: string, status: number) {
  return NextResponse.json({ success: false, code }, { status });
}

export async function POST(request: NextRequest) {
  try {
    // 0. Proteksi Origin / CSRF (sama seperti route logout)
    const { appOrigin } = await getServerConfig();

    if (!appOrigin) return fail("APP_ORIGIN_CONFIG_ERROR", 500);

    let allowedOrigin: string;
    try {
      allowedOrigin = new URL(
        /^https?:\/\//i.test(appOrigin) ? appOrigin : `https://${appOrigin}`
      ).origin;
    } catch {
      return fail("APP_ORIGIN_CONFIG_ERROR", 500);
    }

    if (request.headers.get("origin") !== allowedOrigin) {
      return fail("INVALID_ORIGIN", 403);
    }

    if (!request.headers.get("content-type")?.includes("application/json")) {
      return fail("BAD_REQUEST", 400);
    }

    const body = await request.json().catch(() => null);
    const idToken = typeof body?.idToken === "string" ? body.idToken : "";
    const turnstileToken =
      typeof body?.turnstileToken === "string" ? body.turnstileToken : "";

    if (
      !idToken ||
      !turnstileToken ||
      idToken.length > 10000 ||
      turnstileToken.length > 2048
    ) {
      return fail("BAD_REQUEST", 400);
    }

    // 1. Turnstile  2. Token Firebase (jose, tanpa firebase-admin)
    await verifyTurnstile(
      turnstileToken,
      request.headers.get("cf-connecting-ip") ?? undefined
    );
    const identity = await verifyFirebaseToken(idToken);

    // 3. UID / role / status di D1 (role ditentukan server, bukan browser)
    const db = await getDB();

    const admin = await db
      .prepare(
        `SELECT uid FROM admin_users
          WHERE (uid = ? OR lower(email) = ?)
            AND role = 'admin' AND status = 'aktif'
          LIMIT 1`
      )
      .bind(identity.uid, identity.email)
      .first<{ uid: string }>();

    if (!admin) {
      console.error("[AUTH] admin tidak ditemukan/nonaktif:", identity.email);
      return fail("ACCESS_DENIED", 403);
    }

    // 4. Session token acak, hanya hash-nya disimpan di D1
    const token = await generateSessionToken();
    const tokenHash = await hashValue(token);
    const userAgentHash = await hashValue(
      request.headers.get("user-agent") ?? ""
    );
    const now = Math.floor(Date.now() / 1000);

    await db.batch([
      db.prepare(`DELETE FROM admin_sessions WHERE expires_at < ?`).bind(now),
      db
        .prepare(
          `INSERT INTO admin_sessions (token_hash, uid, user_agent_hash, expires_at)
           VALUES (?, ?, ?, ?)`
        )
        .bind(tokenHash, admin.uid, userAgentHash, now + SESSION_DURATION_SECONDS),
    ]);

    // 5. Cookie HttpOnly (nama & atribut sama dengan logout / getAdminSession)
    const response = NextResponse.json({
      success: true,
      message: "Login berhasil.",
    });

    response.cookies.set({
      name: SESSION_COOKIE,
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      maxAge: SESSION_DURATION_SECONDS,
    });

    response.headers.set("Cache-Control", "no-store");
    return response;
  } catch (error) {
    if (error instanceof AuthVerificationError) {
      return fail(error.code, error.statusCode);
    }
    console.error("[AUTH] Session creation failed:", error);
    return fail("SERVER_ERROR", 500);
  }
}
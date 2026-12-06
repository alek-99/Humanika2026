import "server-only";

import { getCloudflareContext } from "@opennextjs/cloudflare";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const SESSION_DURATION = 8 * 60 * 60;

export const SESSION_COOKIE =
  process.env.NODE_ENV === "production"
    ? "__Host-admin_session"
    : "admin_session";

export type AdminUser = {
  uid: string;
  nama: string;
  email: string;
  role: "admin";
};

export async function getDB() {
  const { env } = await getCloudflareContext({ async: true });
  return env.DB;
}

export async function getEnv() {
  const { env } = await getCloudflareContext({ async: true });
  return env;
}

export type ServerAuthConfig = {
  firebaseProjectId: string;
  turnstileSecretKey: string;
  appOrigin: string;
};

function readConfigValue(
  env: CloudflareEnv,
  key: "FIREBASE_PROJECT_ID" | "TURNSTILE_SECRET_KEY" | "APP_ORIGIN"
): string {
  const value = env[key] || process.env[key];
  return typeof value === "string" ? value.trim() : "";
}

export async function getServerConfig(): Promise<ServerAuthConfig> {
  const env = await getEnv();

  return {
    firebaseProjectId: readConfigValue(env, "FIREBASE_PROJECT_ID"),
    turnstileSecretKey: readConfigValue(env, "TURNSTILE_SECRET_KEY"),
    appOrigin: readConfigValue(env, "APP_ORIGIN"),
  };
}

function toBase64Url(bytes: Uint8Array) {
  let binary = "";

  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }

  return btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=/g, "");
}

export async function generateSessionToken() {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  return toBase64Url(bytes);
}

export async function hashValue(value: string) {
  const encoded = new TextEncoder().encode(value);

  const digest = await crypto.subtle.digest(
    "SHA-256",
    encoded
  );

  return toBase64Url(new Uint8Array(digest));
}

export async function getAdminSession(): Promise<AdminUser | null> {
  const cookieStore = await cookies();

  const token = cookieStore.get(SESSION_COOKIE)?.value;

  if (!token) return null;

  const db = await getDB();

  const tokenHash = await hashValue(token);

  // Hash User-Agent dari request aktual.
  const { headers } = await import("next/headers");
  const requestHeaders = await headers();

  const currentUserAgent = await hashValue(
    requestHeaders.get("user-agent") ?? ""
  );

  const session = await db
    .prepare(`
      SELECT
        s.uid,
        s.user_agent_hash,
        u.nama,
        u.email,
        u.role
      FROM admin_sessions s
      INNER JOIN admin_users u ON u.uid = s.uid
      WHERE s.token_hash = ?
        AND s.expires_at > ?
        AND s.revoked_at IS NULL
        AND u.status = 'aktif'
        AND u.role = 'admin'
      LIMIT 1
    `)
    .bind(tokenHash, Math.floor(Date.now() / 1000))
    .first<{
      uid: string;
      nama: string;
      email: string;
      role: string;
      user_agent_hash: string;
    }>();

  if (!session) return null;

  // Deteksi pemakaian session dari browser berbeda.
  if (session.user_agent_hash !== currentUserAgent) {
    await db
      .prepare(`
        UPDATE admin_sessions
        SET revoked_at = ?
        WHERE token_hash = ?
      `)
      .bind(Math.floor(Date.now() / 1000), tokenHash)
      .run();

    return null;
  }

  return {
    uid: session.uid,
    nama: session.nama,
    email: session.email,
    role: "admin",
  };
}

export async function requireAdmin() {
  const user = await getAdminSession();

  if (!user) {
    redirect("/login");
  }

  return user;
}

export const SESSION_DURATION_SECONDS = SESSION_DURATION;
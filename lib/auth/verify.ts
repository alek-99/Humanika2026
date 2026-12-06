import "server-only";

import { createRemoteJWKSet, jwtVerify } from "jose";

import { getServerConfig } from "./session";

const CLOUDFLARE_TURNSTILE_TEST_SECRET = "1x0000000000000000000000000000000AA";

const firebaseKeys = createRemoteJWKSet(
  new URL(
    "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com"
  )
);

export class AuthVerificationError extends Error {
  readonly statusCode: number;
  readonly code: string;

  constructor(message: string, statusCode = 401, code = "AUTH_ERROR") {
    super(message);
    this.name = "AuthVerificationError";
    this.statusCode = statusCode;
    this.code = code;
  }
}

function isPlaceholderConfig(value: string) {
  return /^(ISI_|YOUR_|GANTI_DENGAN_|PLACEHOLDER)/i.test(value.trim());
}

// APP_ORIGIN boleh ditulis "https://domain.com", "domain.com", atau "localhost:3000".
// Sebelumnya new URL("domain.com") melempar TypeError -> 500 -> "Login gagal".
function parseHostname(value: string): string | null {
  try {
    const withScheme = /^https?:\/\//i.test(value) ? value : `https://${value}`;
    return new URL(withScheme).hostname.toLowerCase();
  } catch {
    return null;
  }
}

export async function verifyFirebaseToken(idToken: string) {
  const { firebaseProjectId: projectId } = await getServerConfig();

  if (!projectId || isPlaceholderConfig(projectId)) {
    throw new AuthVerificationError(
      "Konfigurasi FIREBASE_PROJECT_ID di server belum valid.",
      500,
      "FIREBASE_CONFIG_ERROR"
    );
  }

  let payload: Awaited<ReturnType<typeof jwtVerify>>["payload"];

  try {
    ({ payload } = await jwtVerify(idToken, firebaseKeys, {
      issuer: `https://securetoken.google.com/${projectId}`,
      audience: projectId,
      algorithms: ["RS256"],
      clockTolerance: 30,
    }));
  } catch (error) {
    console.error("FIREBASE JWT VERIFY FAILED:", error);
    throw new AuthVerificationError(
      "Token Firebase tidak valid atau sudah kedaluwarsa.",
      401,
      "INVALID_FIREBASE_TOKEN"
    );
  }

  if (
    typeof payload.sub !== "string" ||
    !payload.sub ||
    typeof payload.email !== "string" ||
    !payload.email
  ) {
    throw new AuthVerificationError(
      "Identitas akun Firebase tidak lengkap.",
      401,
      "INVALID_FIREBASE_CLAIMS"
    );
  }

  if (payload.email_verified !== true) {
    throw new AuthVerificationError(
      "Email akun Firebase belum diverifikasi.",
      403,
      "EMAIL_NOT_VERIFIED"
    );
  }

  const now = Math.floor(Date.now() / 1000);

  if (
    typeof payload.auth_time !== "number" ||
    now - payload.auth_time > 600 ||
    payload.auth_time > now + 60
  ) {
    throw new AuthVerificationError(
      "Sesi autentikasi Firebase sudah kedaluwarsa. Silakan login ulang.",
      401,
      "AUTH_TIME_EXPIRED"
    );
  }

  return {
    uid: payload.sub,
    email: payload.email.toLowerCase(),
  };
}

// Melempar AuthVerificationError (berkode) jika gagal, agar penyebabnya
// bisa dibedakan di client & log. Return true jika lolos.
export async function verifyTurnstile(token: string, ip?: string) {
  const { turnstileSecretKey, appOrigin } = await getServerConfig();

  if (!turnstileSecretKey || isPlaceholderConfig(turnstileSecretKey)) {
    console.error("TURNSTILE_SECRET_KEY belum diisi / masih placeholder.");
    throw new AuthVerificationError(
      "Konfigurasi TURNSTILE_SECRET_KEY di server belum valid.",
      500,
      "TURNSTILE_CONFIG_ERROR"
    );
  }

  const isProd = process.env.NODE_ENV === "production";
  const isDevTestSecret =
    !isProd && turnstileSecretKey === CLOUDFLARE_TURNSTILE_TEST_SECRET;

  const expectedHostname = appOrigin ? parseHostname(appOrigin) : null;

  if (!isDevTestSecret && !expectedHostname) {
    throw new AuthVerificationError(
      "APP_ORIGIN belum diatur atau formatnya tidak valid.",
      500,
      "APP_ORIGIN_CONFIG_ERROR"
    );
  }

  const body = new URLSearchParams({
    secret: turnstileSecretKey,
    response: token,
  });

  if (ip) body.set("remoteip", ip);

  let result: {
    success: boolean;
    hostname?: string;
    action?: string;
    "error-codes"?: string[];
  };

  try {
    const response = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body,
        cache: "no-store",
      }
    );

    if (!response.ok) {
      console.error("TURNSTILE HTTP ERROR:", response.status);
      throw new Error(`HTTP ${response.status}`);
    }

    result = await response.json();
  } catch (error) {
    console.error("TURNSTILE REQUEST FAILED:", error);
    throw new AuthVerificationError(
      "Tidak dapat memverifikasi captcha.",
      502,
      "TURNSTILE_UNAVAILABLE"
    );
  }

  if (result.success !== true) {
    console.error("TURNSTILE VERIFY FAILED:", {
      errorCodes: result["error-codes"],
      hostname: result.hostname,
      action: result.action,
    });
    throw new AuthVerificationError(
      "Verifikasi keamanan gagal.",
      400,
      "TURNSTILE_FAILED"
    );
  }

  // Test secret resmi Cloudflare (dev) mengembalikan hostname "example.com".
  if (isDevTestSecret) return true;

  const actualHostname = result.hostname?.toLowerCase();
  const hostnameOk =
    actualHostname === expectedHostname ||
    (!isProd &&
      (actualHostname === "localhost" || actualHostname === "127.0.0.1"));

  if (!hostnameOk) {
    console.error("TURNSTILE HOSTNAME MISMATCH:", {
      expectedHostname,
      actualHostname,
    });
    throw new AuthVerificationError(
      "Hostname captcha tidak cocok.",
      400,
      "TURNSTILE_HOSTNAME_MISMATCH"
    );
  }

  if (result.action !== "admin_login") {
    console.error("TURNSTILE ACTION MISMATCH:", {
      expectedAction: "admin_login",
      actualAction: result.action,
    });
    throw new AuthVerificationError(
      "Action captcha tidak cocok.",
      400,
      "TURNSTILE_ACTION_MISMATCH"
    );
  }

  return true;
}
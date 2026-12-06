"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import {
  signInWithEmailAndPassword,
  setPersistence,
  inMemoryPersistence,
  signOut,
  reload,
  sendEmailVerification,
} from "firebase/auth";

import { auth, firebaseConfigError } from "@/lib/firebase/client";

import { Turnstile } from "@marsidev/react-turnstile";

import {
  ShieldCheck,
  LockKeyhole,
  Mail,
  Eye,
  EyeOff,
  Loader2,
  AlertCircle,
  ArrowRight,
} from "lucide-react";

export default function LoginForm() {
  const router = useRouter();

  const turnstileSiteKey =
    process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() ?? "";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [captcha, setCaptcha] = useState("");
  const [widgetKey, setWidgetKey] = useState(0);

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const [error, setError] = useState(
    firebaseConfigError ||
      (!turnstileSiteKey
        ? "Konfigurasi keamanan belum tersedia."
        : "")
  );

  const [success, setSuccess] = useState("");

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();

    if (loading) return;

    setError("");
    setSuccess("");

    if (firebaseConfigError) {
      setError("Layanan autentikasi belum tersedia.");
      return;
    }

    if (!captcha) {
      setError("Selesaikan verifikasi keamanan terlebih dahulu.");
      return;
    }

    setLoading(true);

    try {
      // 1. Autentikasi hanya di memori
      await setPersistence(auth, inMemoryPersistence);

      // 2. Login Firebase
      const credential = await signInWithEmailAndPassword(
        auth,
        email.trim(),
        password
      );

      // 3. Refresh status akun dari Firebase
      await reload(credential.user);

      // 4. Verifikasi email
      if (!credential.user.emailVerified) {
        try {
          await sendEmailVerification(credential.user);

          await signOut(auth);

          setSuccess(
            "Email belum terverifikasi. Link verifikasi baru telah dikirim ke email kamu. Silakan buka inbox atau folder spam."
          );

          return;
        } catch {
          await signOut(auth).catch(() => {});

          throw new Error("EMAIL_VERIFICATION_FAILED");
        }
      }

      // 5. Ambil token terbaru
      const idToken = await credential.user.getIdToken(true);

      // 6. Kirim token ke backend
      const response = await fetch("/api/auth/session", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "same-origin",
        cache: "no-store",
        body: JSON.stringify({
          idToken,
          turnstileToken: captcha,
        }),
      });

      // Jangan menampilkan detail respons backend
      if (!response.ok) {
        if (response.status === 403) {
          throw new Error("ACCESS_DENIED");
        }

        throw new Error("LOGIN_FAILED");
      }

      // 7. Hapus autentikasi Firebase sementara
      await signOut(auth);

      // 8. Masuk dashboard menggunakan session cookie
      router.replace("/admin");
      router.refresh();

    } catch (err) {
      const message =
        err instanceof Error ? err.message : "";

      if (message === "EMAIL_VERIFICATION_FAILED") {
        setError(
          "Email verifikasi belum dapat dikirim. Silakan coba beberapa saat lagi."
        );
      } else if (message === "ACCESS_DENIED") {
        setError(
          "Akun tidak memiliki izin untuk mengakses dashboard."
        );
      } else if (
        message.includes("auth/invalid-credential") ||
        message.includes("auth/user-not-found") ||
        message.includes("auth/wrong-password") ||
        message.includes("auth/invalid-email")
      ) {
        setError("Email atau password salah.");
      } else if (message.includes("auth/too-many-requests")) {
        setError(
          "Terlalu banyak percobaan login. Silakan coba lagi nanti."
        );
      } else if (
        message.includes("auth/network-request-failed")
      ) {
        setError(
          "Tidak dapat terhubung ke layanan autentikasi. Periksa koneksi internet."
        );
      } else if (message.includes("auth/api-key-not-valid")) {
        setError(
          "Layanan autentikasi belum dapat digunakan."
        );
      } else {
        setError(
          "Login gagal. Periksa kembali akun dan coba lagi."
        );
      }

      // Bersihkan autentikasi sementara
      await signOut(auth).catch(() => {});
    } finally {
      setCaptcha("");
      setWidgetKey((key) => key + 1);
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#080d19] flex items-center justify-center p-5 relative overflow-hidden">

      {/* Background */}
      <div className="absolute w-96 h-96 bg-blue-600/20 blur-[120px] rounded-full -top-32 -left-20 pointer-events-none" />

      <div className="absolute w-96 h-96 bg-violet-600/20 blur-[120px] rounded-full -bottom-32 -right-20 pointer-events-none" />

      <div className="relative w-full max-w-md">

        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-blue-600 flex items-center justify-center mx-auto mb-5 shadow-lg shadow-blue-600/30">
            <ShieldCheck className="w-9 h-9 text-white" />
          </div>

          <h1 className="text-3xl font-bold text-white">
            Masuk ke Humanika CMS
          </h1>

          <p className="text-slate-400 mt-2 text-sm">
            Panel pengelolaan konten Humanika
          </p>
        </div>

        {/* Login Card */}
        <div className="bg-[#111827] border border-white/10 rounded-3xl p-7 shadow-2xl">

          <div className="mb-7">
            <h2 className="text-xl font-semibold text-white">
              Selamat datang
            </h2>

            <p className="text-sm text-slate-400 mt-1">
              Masukkan akun administrator Anda.
            </p>
          </div>

          {/* Error */}
          {error && (
            <div className="mb-5 p-3 rounded-xl bg-red-500/10 border border-red-500/20 flex gap-3 items-start">
              <AlertCircle className="w-5 h-5 text-red-400 shrink-0" />

              <p className="text-sm text-red-300">
                {error}
              </p>
            </div>
          )}

          {/* Success */}
          {success && (
            <div className="mb-5 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex gap-3 items-start">
              <Mail className="w-5 h-5 text-emerald-400 shrink-0" />

              <p className="text-sm text-emerald-300">
                {success}
              </p>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-5">

            {/* Email */}
            <div>
              <label className="text-sm text-slate-300 block mb-2">
                Email administrator
              </label>

              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />

                <input
                  type="email"
                  required
                  autoComplete="username"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@example.com"
                  disabled={loading}
                  className="w-full h-12 pl-12 pr-4 rounded-xl bg-[#0b1220] border border-white/10 text-white outline-none focus:border-blue-500 transition disabled:opacity-50"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="text-sm text-slate-300 block mb-2">
                Password
              </label>

              <div className="relative">
                <LockKeyhole className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />

                <input
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan password"
                  disabled={loading}
                  className="w-full h-12 pl-12 pr-12 rounded-xl bg-[#0b1220] border border-white/10 text-white outline-none focus:border-blue-500 transition disabled:opacity-50"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white"
                  aria-label="Tampilkan password"
                >
                  {showPassword ? (
                    <EyeOff size={19} />
                  ) : (
                    <Eye size={19} />
                  )}
                </button>
              </div>
            </div>

            {/* Turnstile */}
            <div>
              <label className="text-sm text-slate-300 block mb-3">
                Verifikasi keamanan
              </label>

              <div className="min-h-[65px] flex justify-center items-center bg-[#0b1220] rounded-xl border border-white/10 p-2 overflow-hidden">
                {turnstileSiteKey ? (
                  <Turnstile
                    key={widgetKey}
                    siteKey={turnstileSiteKey}
                    options={{
                      theme: "dark",
                      action: "admin_login",
                    }}
                    onSuccess={(token) => {
                      setCaptcha(token);
                      setError("");
                    }}
                    onExpire={() => setCaptcha("")}
                    onError={() => {
                      setCaptcha("");
                      setError(
                        "Verifikasi keamanan gagal. Silakan coba kembali."
                      );
                    }}
                  />
                ) : (
                  <p className="text-xs text-red-300">
                    Layanan keamanan belum dikonfigurasi.
                  </p>
                )}
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={
                loading ||
                !captcha ||
                Boolean(firebaseConfigError)
              }
              className="w-full h-12 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold flex items-center justify-center gap-2 transition shadow-lg shadow-blue-600/20"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Memverifikasi...
                </>
              ) : (
                <>
                  Masuk Dashboard
                  <ArrowRight size={19} />
                </>
              )}
            </button>

          </form>

          {/* Footer */}
          <div className="mt-6 pt-5 border-t border-white/10 text-center">
            <p className="text-xs text-slate-500 flex items-center justify-center gap-2">
              <LockKeyhole size={13} />
              Secure Administrator Authentication
            </p>
          </div>

        </div>

        <p className="text-center text-xs text-slate-600 mt-7">
          © 2026 Humanika CMS
        </p>

      </div>
    </main>
  );
}
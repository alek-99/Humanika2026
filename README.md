# Humanika CMS

## Menjalankan aplikasi

```powershell
npm install
npm run dev
```

## Konfigurasi Firebase Authentication

Login menggunakan Firebase Authentication sebelum server membuat session
administrator. Isi `.env.local` di root proyek dengan konfigurasi web dari
Firebase Console → Project settings → General → Your apps:

```dotenv
NEXT_PUBLIC_FIREBASE_API_KEY=GANTI_DENGAN_WEB_API_KEY
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=humanika-2a48e.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=humanika-2a48e
NEXT_PUBLIC_FIREBASE_APP_ID=App_ID_dari_project_Firebase
```

Gunakan Web API key aktif dari project yang sama; teks contoh bukan key yang
valid. Setelah mengubah `.env.local`, mulai ulang `npm run dev`. Untuk deployment,
atur variabel `NEXT_PUBLIC_*` sebelum build karena Next.js memasukkannya ke bundle
browser saat build. Pastikan Email/Password Authentication aktif dan domain
aplikasi terdaftar di Authorized domains Firebase.

Login juga memerlukan konfigurasi Cloudflare Turnstile, variabel server Firebase,
serta binding Cloudflare D1 yang dipakai oleh alur autentikasi.

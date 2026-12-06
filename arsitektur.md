1. Firebase Authentication
            ||
   Login email dan password serta verifikasi identitas pengguna.
2. Cloudflare Turnstile
            ||
   Mencegah bot dan percobaan login otomatis.
3. Verifikasi server
            ||
   Server memvalidasi token Firebase dan token Turnstile. Browser tidak boleh menentukan sendiri role admin.
4. Session berbasis token acak
            ||
   Session disimpan di D1, sedangkan browser hanya menerima cookie HttpOnly.
5. Proteksi session hijacking dan CSRF
            ||
   Cookie Secure, HttpOnly, SameSite Strict, token session yang tidak bisa ditebak, validasi Origin, serta logout yang mencabut session.
            ||
Frontend            Authentication  Session dan role  Anti-bot  

Next.js App Router  Firebase Auth    Cloudflare D1    Cloudflare Turnstile


///PACKAGE 
npm install firebase jose @marsidev/react-turnstile
npm install @opennextjs/cloudflare
npm install firebase jose @marsidev/react-turnstile
npm install lucide-react
npm install recharts
npm install jose
npm install @tiptap/react @tiptap/starter-kit
npm install @tiptap/extension-link
npm install @tiptap/extension-image
npm install @tiptap/extension-underline
npm install @tiptap/extension-placeholder
npm install @tiptap/extension-text-align
npm install -D @tailwindcss/typography


ALUR LOGIN //
Admin membuka halaman login
    >>
Email + Password Firebase
>>
Cloudflare Turnstile
>>
Server verifikasi token Firebase
>>
Periksa UID, role, dan status di D1
>>
Buat session HttpOnly
Login berhasil
Redirect ke /admin











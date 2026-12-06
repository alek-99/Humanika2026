import { initializeApp, getApps } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY!,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN!,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID!,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID!,
};

const missingConfig = Object.entries(firebaseConfig)
  .filter(([, value]) => !value?.trim())
  .map(([key]) => key);

const apiKeyIsPlaceholder =
  /^(ISI_|YOUR_|GANTI_DENGAN_|PLACEHOLDER)/i.test(firebaseConfig.apiKey);

export const firebaseConfigError =
  missingConfig.length > 0 || apiKeyIsPlaceholder
    ? "Konfigurasi Firebase belum lengkap. Isi NEXT_PUBLIC_FIREBASE_API_KEY dengan Web API key aktif dari Firebase Console, lalu mulai ulang aplikasi."
    : "";

const app =
  getApps().length > 0
    ? getApps()[0]
    : initializeApp(firebaseConfig);

export const auth = getAuth(app);
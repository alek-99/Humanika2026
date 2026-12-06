interface CloudflareEnv {
  DB: D1Database;

  // Firebase
  FIREBASE_PROJECT_ID: string;

  // Cloudflare Turnstile
  TURNSTILE_SECRET_KEY: string;

  // Application
  APP_ORIGIN: string;
     DB: D1Database;
  R2_ARTICLES: R2Bucket;

  FIREBASE_PROJECT_ID: string;
  APP_ORIGIN: string;

  TURNSTILE_SECRET_KEY: string;
  // Google Drive Service Account
  GOOGLE_SERVICE_ACCOUNT_EMAIL: string;
  GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY: string;
  GOOGLE_DRIVE_FOLDER_ID: string;
}
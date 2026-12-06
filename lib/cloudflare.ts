import { getCloudflareContext } from "@opennextjs/cloudflare";

export interface CloudflareEnvBindings {
  DB: D1Database;
  R2_ARTICLES: R2Bucket;
  R2_PUBLIC_URL?: string; // contoh: https://cdn.domainanda.com
}

export async function getBindings(): Promise<CloudflareEnvBindings> {
  const { env } = await getCloudflareContext({ async: true });
  return env as unknown as CloudflareEnvBindings;
}
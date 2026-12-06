import { getCloudflareContext } from "@opennextjs/cloudflare";

export async function getAppEnv(): Promise<CloudflareEnv> {
  const { env } = await getCloudflareContext({
    async: true,
  });

  return env as CloudflareEnv;
}
import { getCloudflareContext } from "@opennextjs/cloudflare";

const MIME_TYPES: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
};

export async function GET(
  request: Request,
  { params }: { params: Promise<{ key: string[] }> }
) {
  try {
    const { key } = await params;

    const objectKey = key.join("/");

    // Batasi hanya objek gambar artikel.
    if (
      !objectKey.startsWith("articles/") ||
      objectKey.includes("..") ||
      objectKey.includes("\\")
    ) {
      return new Response("Not found", { status: 404 });
    }

    const { env } = await getCloudflareContext({ async: true });

    const object = await env.R2_ARTICLES.get(objectKey);

    if (!object) {
      return new Response("Not found", { status: 404 });
    }

    const extension = objectKey.split(".").pop()?.toLowerCase() ?? "";

    const contentType = MIME_TYPES[extension];

    if (!contentType) {
      return new Response("Unsupported media", { status: 415 });
    }

    return new Response(object.body, {
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });

  } catch (error) {
    console.error("R2 MEDIA:", error);
    return new Response("Internal server error", { status: 500 });
  }
}
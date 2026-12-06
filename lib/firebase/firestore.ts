import { getAppEnv } from "@/lib/cloudflare/env";
import { getGoogleAccessToken } from "./google-token";

const SCOPE =
  "https://www.googleapis.com/auth/datastore";

type FirestoreValue =
  | { stringValue: string }
  | { booleanValue: boolean }
  | { integerValue: string }
  | { doubleValue: number }
  | { timestampValue: string }
  | { nullValue: null }
  | { mapValue: { fields: Record<string, FirestoreValue> } }
  | { arrayValue: { values: FirestoreValue[] } };

export type Article = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: Record<string, unknown>;
  cover: {
    fileId: string;
    url: string;
    name: string;
  } | null;
  status: "draft" | "published";
  authorId: string;
  createdAt: string;
  updatedAt: string;
  publishedAt: string | null;
};

function encode(value: unknown): FirestoreValue {
  if (value === null || value === undefined) {
    return { nullValue: null };
  }

  if (typeof value === "string") {
    return { stringValue: value };
  }

  if (typeof value === "boolean") {
    return { booleanValue: value };
  }

  if (typeof value === "number") {
    return Number.isInteger(value)
      ? { integerValue: String(value) }
      : { doubleValue: value };
  }

  if (Array.isArray(value)) {
    return {
      arrayValue: {
        values: value.map(encode),
      },
    };
  }

  if (typeof value === "object") {
    const object = value as Record<string, unknown>;

    return {
      mapValue: {
        fields: Object.fromEntries(
          Object.entries(object).map(([key, val]) => [
            key,
            encode(val),
          ])
        ),
      },
    };
  }

  throw new Error("Unsupported Firestore value");
}

function decode(value: FirestoreValue): unknown {
  if ("stringValue" in value) return value.stringValue;
  if ("booleanValue" in value) return value.booleanValue;
  if ("integerValue" in value) return Number(value.integerValue);
  if ("doubleValue" in value) return value.doubleValue;
  if ("timestampValue" in value) return value.timestampValue;
  if ("nullValue" in value) return null;

  if ("mapValue" in value) {
    return Object.fromEntries(
      Object.entries(value.mapValue.fields).map(([key, val]) => [
        key,
        decode(val),
      ])
    );
  }

  if ("arrayValue" in value) {
    return (value.arrayValue.values ?? []).map(decode);
  }

  return null;
}

function getBaseUrl(projectId: string) {
  return (
    "https://firestore.googleapis.com/v1/projects/" +
    `${projectId}/databases/(default)/documents`
  );
}

async function firestoreRequest(
  path: string,
  init: RequestInit = {}
) {
  const env = await getAppEnv();
  const token = await getGoogleAccessToken([SCOPE]);

  const response = await fetch(
    `${getBaseUrl(env.FIREBASE_PROJECT_ID)}${path}`,
    {
      ...init,
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        ...init.headers,
      },
      cache: "no-store",
    }
  );

  if (!response.ok) {
    const error = await response.text();

    console.error("Firestore error:", error);

    throw new Error("Firestore operation failed");
  }

  if (response.status === 204) return null;

  return response.json();
}

function toDocumentFields(
  data: Record<string, unknown>
) {
  return Object.fromEntries(
    Object.entries(data).map(([key, value]) => [
      key,
      encode(value),
    ])
  );
}

function fromDocument(doc: any): Article {
  const fields = Object.fromEntries(
    Object.entries(doc.fields ?? {}).map(([key, value]) => [
      key,
      decode(value as FirestoreValue),
    ])
  );

  return {
    id: doc.name.split("/").pop(),
    ...fields,
  } as Article;
}

export async function getArticles(
  pageSize = 20,
  pageToken?: string
) {
  const params = new URLSearchParams({
    pageSize: String(pageSize),
    orderBy: "updatedAt desc",
  });

  if (pageToken) {
    params.set("pageToken", pageToken);
  }

  const result = await firestoreRequest(
    `/articles?${params.toString()}`
  ) as {
    documents?: any[];
    nextPageToken?: string;
  };

  return {
    data: (result.documents ?? []).map(fromDocument),
    nextPageToken: result.nextPageToken ?? null,
  };
}

export async function getArticle(id: string) {
  try {
    const result = await firestoreRequest(
      `/articles/${encodeURIComponent(id)}`
    );

    return fromDocument(result);
  } catch {
    return null;
  }
}

export async function createArticle(
  id: string,
  data: Omit<Article, "id">
) {
  await firestoreRequest(
    `/articles?documentId=${encodeURIComponent(id)}`,
    {
      method: "POST",
      body: JSON.stringify({
        fields: toDocumentFields(data),
      }),
    }
  );

  return id;
}

export async function updateArticle(
  id: string,
  data: Partial<Omit<Article, "id">>
) {
  const fields = toDocumentFields(
    data as Record<string, unknown>
  );

  const params = new URLSearchParams();

  for (const key of Object.keys(data)) {
    params.append("updateMask.fieldPaths", key);
  }

  await firestoreRequest(
    `/articles/${encodeURIComponent(id)}?${params}`,
    {
      method: "PATCH",
      body: JSON.stringify({ fields }),
    }
  );
}

export async function deleteArticle(id: string) {
  await firestoreRequest(
    `/articles/${encodeURIComponent(id)}`,
    {
      method: "DELETE",
    }
  );
}
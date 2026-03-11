
/**
 * API client helpers.
 *
 * All user-facing data (auth, users, invites, contacts) is now served by
 * Next.js API routes at `/api/...`. There is no separate backend token to
 * inject — the NextAuth session cookie handles authentication.
 *
 * The `NEXT_PUBLIC_API_URL` env var is kept for the Python ingestion-admin
 * endpoints (POST /api/v1/admin/ingest/trigger) which remain in FastAPI.
 */

/** Base URL for the Python ingestion admin API (internal use only). */
export const INGESTION_API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

/**
 * Typed fetch wrapper for the Next.js `/api` routes.
 *
 * Usage (Client Component):
 *   const data = await apiFetch("/api/users/me");
 *
 * Usage (Server Component / Route Handler):
 *   const data = await apiFetch("/api/users/me/saved");
 *   // Session cookie is forwarded automatically on server-side calls.
 */
export async function apiFetch<T = unknown>(
  path: string,
  init?: RequestInit
): Promise<T> {
  const res = await fetch(path, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`${res.status} ${res.statusText}: ${body}`);
  }

  return res.json() as Promise<T>;
}

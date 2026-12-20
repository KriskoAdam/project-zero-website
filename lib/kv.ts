/**
 * Shared Vercel KV / Upstash Redis access (REST API, no SDK needed).
 *
 * Works automatically once a KV store is connected to the Vercel
 * project; Vercel then injects KV_REST_API_URL and KV_REST_API_TOKEN
 * (or the UPSTASH_REDIS_REST_* equivalents). Server-side only —
 * never import this from a client component.
 */

const KV_URL =
  process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL ?? '';
const KV_TOKEN =
  process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN ?? '';

export const kvConfigured = Boolean(KV_URL && KV_TOKEN);

export async function kv(command: (string | number)[]): Promise<unknown> {
  const res = await fetch(KV_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${KV_TOKEN}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(command),
    cache: 'no-store',
  });
  if (!res.ok) throw new Error(`KV ${res.status}`);
  const data = (await res.json()) as { result?: unknown };
  return data.result;
}

/** Read a whole hash as a plain object. Returns {} when empty. */
export async function kvHash(key: string): Promise<Record<string, string>> {
  const flat = (await kv(['HGETALL', key])) as string[] | null;
  const out: Record<string, string> = {};
  if (Array.isArray(flat)) {
    for (let i = 0; i + 1 < flat.length; i += 2) out[flat[i]] = flat[i + 1];
  }
  return out;
}

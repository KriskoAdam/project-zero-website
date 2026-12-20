import { NextResponse } from 'next/server';

/**
 * Shared task-claim storage.
 *
 * Works automatically once a Vercel KV / Upstash Redis store is
 * connected to the Vercel project (Storage tab -> create KV store,
 * free tier is enough). Vercel then injects KV_REST_API_URL and
 * KV_REST_API_TOKEN (or the UPSTASH_REDIS_REST_* equivalents).
 * Until then this route reports shared: false and the UI falls
 * back to the assignee in lib/tasks.ts + a browser-local claim.
 */

const KV_URL =
  process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL ?? '';
const KV_TOKEN =
  process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN ?? '';
const KEY = 'pz:task-claims';

async function kv(command: (string | number)[]): Promise<unknown> {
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

export async function GET() {
  if (!KV_URL || !KV_TOKEN) {
    return NextResponse.json({ shared: false, claims: {} });
  }
  try {
    const flat = (await kv(['HGETALL', KEY])) as string[] | null;
    const claims: Record<string, string> = {};
    if (Array.isArray(flat)) {
      for (let i = 0; i + 1 < flat.length; i += 2) claims[flat[i]] = flat[i + 1];
    }
    return NextResponse.json({ shared: true, claims });
  } catch {
    return NextResponse.json({ shared: false, claims: {} });
  }
}

export async function POST(request: Request) {
  if (!KV_URL || !KV_TOKEN) {
    return NextResponse.json({ shared: false, assignee: null }, { status: 501 });
  }
  let body: { taskId?: string; name?: string; action?: string };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: 'bad json' }, { status: 400 });
  }
  const taskId = String(body.taskId ?? '').slice(0, 80);
  const name = String(body.name ?? '').trim().slice(0, 40);
  if (!taskId || !name || (body.action !== 'claim' && body.action !== 'release')) {
    return NextResponse.json({ error: 'bad request' }, { status: 400 });
  }
  try {
    if (body.action === 'claim') {
      await kv(['HSETNX', KEY, taskId, name]);
    } else {
      const current = (await kv(['HGET', KEY, taskId])) as string | null;
      if (current === name) await kv(['HDEL', KEY, taskId]);
    }
    const assignee = (await kv(['HGET', KEY, taskId])) as string | null;
    return NextResponse.json({ shared: true, assignee: assignee ?? null });
  } catch {
    return NextResponse.json({ shared: false, assignee: null }, { status: 502 });
  }
}

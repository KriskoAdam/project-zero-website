import { NextResponse } from 'next/server';
import { kv, kvConfigured, kvHash } from '@/lib/kv';
import { withTaskStoreLock } from '@/lib/task-store-lock';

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

const KEY = 'pz:task-claims';

export async function GET() {
  if (!kvConfigured) {
    return NextResponse.json({ shared: false, claims: {} });
  }
  try {
    const claims = await kvHash(KEY);
    return NextResponse.json({ shared: true, claims });
  } catch {
    return NextResponse.json({ shared: false, claims: {} });
  }
}

export async function POST(request: Request) {
  if (!kvConfigured) {
    return NextResponse.json({ shared: false, assignee: null }, { status: 501 });
  }
  let body: { taskId?: string; name?: string; assignee?: string; action?: string };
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
    const assignee = await withTaskStoreLock(async () => {
      const current = (await kv(['HGET', KEY, taskId])) as string | null;
      if (body.action === 'claim') {
        if (!current) await kv(['HSET', KEY, taskId, name]);
      } else if (current === name || (!current && body.assignee === name)) {
        // '' = released, overrides any assignee seeded in lib/tasks.ts/admin.
        await kv(['HSET', KEY, taskId, '']);
      }
      return (await kv(['HGET', KEY, taskId])) as string | null;
    });
    return NextResponse.json({ shared: true, assignee: assignee || null });
  } catch {
    return NextResponse.json({ shared: false, assignee: null }, { status: 503 });
  }
}

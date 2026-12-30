import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import {
  ADMIN_COOKIE,
  adminConfigured,
  verifySessionToken,
} from '@/lib/admin-auth';
import { kvConfigured } from '@/lib/kv';
import { withTaskStoreLock } from '@/lib/task-store-lock';
import {
  getClaims,
  getSubmissions,
  getTasks,
  resetClaim,
  resetSubmission,
  resetTasks,
  validateTaskList,
  saveTasks,
} from '@/lib/tasks-store';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

async function authorized(): Promise<boolean> {
  if (!adminConfigured) return false;
  const store = await cookies();
  return verifySessionToken(store.get(ADMIN_COOKIE)?.value);
}

function denied() {
  return NextResponse.json(
    { error: adminConfigured ? 'unauthorized' : 'not_configured' },
    { status: adminConfigured ? 401 : 501 },
  );
}

/** Current tasks + claims + submissions for the admin panel. */
export async function GET() {
  if (!(await authorized())) return denied();
  const [tasks, claims, submissions] = await Promise.all([
    getTasks(),
    getClaims(),
    getSubmissions(),
  ]);
  return NextResponse.json({ tasks, claims, submissions, kv: kvConfigured });
}

/** Save the whole edited task list to KV. Applies immediately. */
export async function PUT(request: Request) {
  if (!(await authorized())) return denied();
  if (!kvConfigured) {
    return NextResponse.json({ error: 'kv_not_configured' }, { status: 501 });
  }
  let body: { tasks?: unknown };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: 'bad_json' }, { status: 400 });
  }
  const { tasks, errors } = validateTaskList(body.tasks);
  if (!tasks) {
    return NextResponse.json(
      { error: 'invalid_tasks', errors },
      { status: 400 },
    );
  }
  try {
    const saved = await withTaskStoreLock(() => saveTasks(tasks));
    return NextResponse.json({ ok: true, tasks: saved });
  } catch {
    return NextResponse.json({ error: 'save_failed' }, { status: 502 });
  }
}

/** Reset one claim / submission. Body: { action, taskId }. */
export async function POST(request: Request) {
  if (!(await authorized())) return denied();
  let body: { action?: string; taskId?: string };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: 'bad_json' }, { status: 400 });
  }
  const taskId = String(body.taskId ?? '').slice(0, 80);
  if (!taskId || (body.action !== 'reset-claim' && body.action !== 'reset-submission')) {
    return NextResponse.json({ error: 'bad_request' }, { status: 400 });
  }
  try {
    await withTaskStoreLock(async () => {
      if (body.action === 'reset-claim') await resetClaim(taskId);
      else await resetSubmission(taskId);
    });
  } catch {
    return NextResponse.json({ error: 'reset_failed' }, { status: 502 });
  }
  const [claims, submissions] = await Promise.all([
    getClaims(),
    getSubmissions(),
  ]);
  return NextResponse.json({ ok: true, claims, submissions });
}

/** Delete the KV copy; tasks go back to the lib/tasks.ts seed. */
export async function DELETE() {
  if (!(await authorized())) return denied();
  try {
    await withTaskStoreLock(() => resetTasks());
  } catch {
    return NextResponse.json({ error: 'reset_failed' }, { status: 502 });
  }
  return NextResponse.json({ ok: true, tasks: await getTasks() });
}

import { timingSafeEqual } from 'node:crypto';
import { NextResponse } from 'next/server';
import { getTasks, saveTasks } from '@/lib/tasks-store';
import { withTaskStoreLock } from '@/lib/task-store-lock';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function authorized(request: Request): boolean {
  const configured = process.env.DISCORD_BOT_ADMIN_KEY;
  const header = request.headers.get('authorization') ?? '';
  if (!configured || !header.startsWith('Bearer ')) return false;
  const supplied = Buffer.from(header.slice(7));
  const expected = Buffer.from(configured);
  return supplied.length === expected.length && timingSafeEqual(supplied, expected);
}

/** Narrow bot-only operation: set one existing task's Reviewed flag. */
export async function POST(request: Request) {
  if (!authorized(request)) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  let body: { taskId?: unknown };
  try { body = (await request.json()) as typeof body; }
  catch { return NextResponse.json({ error: 'bad_json' }, { status: 400 }); }
  const taskId = typeof body.taskId === 'string' ? body.taskId.trim().slice(0, 80) : '';
  if (!taskId) return NextResponse.json({ error: 'task_id_required' }, { status: 400 });
  try {
    const result = await withTaskStoreLock(async () => {
      const tasks = await getTasks(true);
      const index = tasks.findIndex((task) => task.id === taskId);
      if (index < 0) return 'not_found' as const;
      if (tasks[index].reviewed) return 'already' as const;
      await saveTasks(tasks.map((task, i) => i === index ? { ...task, reviewed: true } : task));
      return 'done' as const;
    });
    if (result === 'not_found') return NextResponse.json({ error: 'task_not_found' }, { status: 404 });
    return NextResponse.json({ ok: true, alreadyReviewed: result === 'already', taskId });
  } catch { return NextResponse.json({ error: 'save_failed' }, { status: 502 }); }
}
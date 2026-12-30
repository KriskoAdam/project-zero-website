import { createPublicKey, verify } from 'node:crypto';
import { NextResponse } from 'next/server';
import { getTasks, saveTasks } from '@/lib/tasks-store';
import { withTaskStoreLock } from '@/lib/task-store-lock';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const PREFIX = Buffer.from('302a300506032b6570032100', 'hex');

type DiscordOption = { name?: string; value?: unknown };
type DiscordInteraction = {
  type?: number;
  data?: { name?: string; options?: DiscordOption[] };
  member?: { user?: { id?: string } };
  user?: { id?: string };
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function valid(raw: string, timestamp: string, signature: string): boolean {
  const hex = process.env.DISCORD_PUBLIC_KEY ?? '';
  if (!/^[0-9a-f]{64}$/i.test(hex) || !/^[0-9a-f]{128}$/i.test(signature) || !timestamp) return false;
  try {
    const key = createPublicKey({
      key: Buffer.concat([PREFIX, Buffer.from(hex, 'hex')]),
      format: 'der',
      type: 'spki',
    });
    return verify(null, Buffer.from(timestamp + raw), key, Buffer.from(signature, 'hex'));
  } catch {
    return false;
  }
}

export async function POST(request: Request) {
  const raw = await request.text();
  if (!valid(
    raw,
    request.headers.get('x-signature-timestamp') ?? '',
    request.headers.get('x-signature-ed25519') ?? '',
  )) {
    return NextResponse.json({ error: 'invalid_signature' }, { status: 401 });
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: 'bad_json' }, { status: 400 });
  }
  if (!isRecord(parsed)) return NextResponse.json({ error: 'bad_payload' }, { status: 400 });
  const body = parsed as DiscordInteraction;

  if (body.type === 1) return NextResponse.json({ type: 1 });
  if (body.type !== 2 || body.data?.name !== 'review-task') {
    return NextResponse.json({ type: 4, data: { content: 'Unsupported command.', flags: 64 } });
  }

  const userId = body.member?.user?.id ?? body.user?.id ?? '';
  const allowed = new Set(
    (process.env.DISCORD_REVIEWER_USER_IDS ?? '')
      .split(',')
      .map((value) => value.trim())
      .filter(Boolean),
  );
  if (!allowed.size || !allowed.has(userId)) {
    return NextResponse.json({
      type: 4,
      data: { content: 'You are not allowed to mark tasks as reviewed.', flags: 64 },
    });
  }

  const option = body.data.options?.find((item) => item.name === 'task_id');
  const taskId = typeof option?.value === 'string' ? option.value.trim().slice(0, 80) : '';
  if (!taskId) {
    return NextResponse.json({ type: 4, data: { content: 'A task ID is required.', flags: 64 } });
  }

  let alreadyReviewed = false;
  try {
    const result = await withTaskStoreLock(async () => {
      const tasks = await getTasks(true);
      const index = tasks.findIndex((task) => task.id === taskId);
      if (index < 0) return 'not_found' as const;
      if (tasks[index].reviewed) return 'already' as const;
      await saveTasks(tasks.map((task, i) => i === index ? { ...task, reviewed: true } : task));
      return 'done' as const;
    });
    if (result === 'not_found') {
      return NextResponse.json({ type: 4, data: { content: 'Task ID not found.', flags: 64 } });
    }
    alreadyReviewed = result === 'already';
  } catch {
    return NextResponse.json({
      type: 4,
      data: { content: 'Could not update the task.', flags: 64 },
    });
  }

  return NextResponse.json({
    type: 4,
    data: {
      content: alreadyReviewed ? `Task ${taskId} was already Reviewed.` : `Task ${taskId} marked Reviewed.`,
      flags: 64,
    },
  });
}

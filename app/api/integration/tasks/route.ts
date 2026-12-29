import { NextResponse } from 'next/server';
import {
  addIntegrationTask,
  integrationAuthorized,
  integrationErrorResponse,
  listIntegrationTasks,
} from '@/lib/integration-tasks';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function unauthorized() {
  return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
}

export async function GET(request: Request) {
  if (!(await integrationAuthorized(request))) return unauthorized();
  try {
    const tasks = await listIntegrationTasks();
    return NextResponse.json({ tasks, count: tasks.length });
  } catch {
    return NextResponse.json({ error: 'task_store_unavailable' }, { status: 503 });
  }
}

export async function POST(request: Request) {
  if (!(await integrationAuthorized(request))) return unauthorized();
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'bad_json' }, { status: 400 });
  }
  try {
    const task = await addIntegrationTask(body);
    return NextResponse.json({ ok: true, task }, { status: 201 });
  } catch (error) {
    const result = integrationErrorResponse(error);
    return NextResponse.json({ error: result.code }, { status: result.status });
  }
}

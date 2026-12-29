import { appendTask, createTaskCandidate, removeTask, secureTokenEqual } from '@/lib/integration-task-core.mjs';
import { cookies } from 'next/headers';
import {
  ADMIN_COOKIE,
  adminConfigured,
  verifySessionToken,
} from '@/lib/admin-auth';
import { kv, kvConfigured } from '@/lib/kv';
import { getTasks, saveTasks, sanitizeTasks } from '@/lib/tasks-store';
import { withTaskStoreLock } from '@/lib/task-store-lock';
import type { ResearchTask } from '@/lib/tasks';

const API_TOKEN = process.env.PROJECT_ZERO_ADMIN_API_TOKEN ?? '';
const CLAIMS_KEY = 'pz:task-claims';
const SUBMISSIONS_KEY = 'pz:task-submissions';

export async function integrationAuthorized(request: Request): Promise<boolean> {
  const authorization = request.headers.get('authorization') ?? '';
  const match = /^Bearer ([A-Za-z0-9._~-]{32,512})$/.exec(authorization);
  if (API_TOKEN && match && secureTokenEqual(match[1], API_TOKEN)) return true;
  if (!adminConfigured) return false;
  const store = await cookies();
  return verifySessionToken(store.get(ADMIN_COOKIE)?.value);
}

export class IntegrationError extends Error {
  constructor(public readonly status: number, public readonly code: string) {
    super(code);
  }
}

function parseTask(input: unknown, currentCount: number): ResearchTask {
  const result = createTaskCandidate(input, currentCount);
  if (!result.ok) throw new IntegrationError(result.status, result.code);
  const sanitized = sanitizeTasks([result.task]);
  if (!sanitized?.[0]) throw new IntegrationError(400, 'invalid_task');
  return sanitized[0];
}

export async function listIntegrationTasks(): Promise<ResearchTask[]> {
  return getTasks(true);
}

export async function addIntegrationTask(input: unknown): Promise<ResearchTask> {
  if (!kvConfigured) throw new IntegrationError(503, 'kv_not_configured');
  return withTaskStoreLock(async () => {
    const current = await getTasks(true);
    const candidate = parseTask(input, current.length);
    const result = appendTask(current, candidate);
    if (!result.ok) throw new IntegrationError(result.status, result.code);
    await saveTasks(result.tasks);
    return candidate;
  }).catch((error: unknown) => {
    if (error instanceof IntegrationError) throw error;
    if (error instanceof Error && error.message === 'task_store_busy') {
      throw new IntegrationError(409, 'task_store_busy');
    }
    throw new IntegrationError(503, 'task_store_unavailable');
  });
}

export async function removeIntegrationTask(id: string): Promise<void> {
  if (!kvConfigured) throw new IntegrationError(503, 'kv_not_configured');
  if (!/^mcp-[a-z0-9]+(?:-[a-z0-9]+){0,8}$/.test(id) || id.length > 80) {
    throw new IntegrationError(400, 'invalid_id');
  }
  return withTaskStoreLock(async () => {
    const current = await getTasks(true);
    const [claim, submission] = await Promise.all([
      kv(['HGET', CLAIMS_KEY, id]),
      kv(['HGET', SUBMISSIONS_KEY, id]),
    ]);
    const result = removeTask(current, id, claim, submission);
    if (!result.ok) throw new IntegrationError(result.status, result.code);
    await saveTasks(result.tasks);
  }).catch((error: unknown) => {
    if (error instanceof IntegrationError) throw error;
    if (error instanceof Error && error.message === 'task_store_busy') {
      throw new IntegrationError(409, 'task_store_busy');
    }
    throw new IntegrationError(503, 'task_store_unavailable');
  });
}

export function integrationErrorResponse(error: unknown): { status: number; code: string } {
  if (error instanceof IntegrationError) {
    return { status: error.status, code: error.code };
  }
  return { status: 500, code: 'internal_error' };
}

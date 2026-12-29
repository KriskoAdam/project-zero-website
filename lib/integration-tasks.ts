import { createHash, timingSafeEqual } from 'crypto';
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

function constantTimeEqual(a: string, b: string): boolean {
  const left = createHash('sha256').update(a).digest();
  const right = createHash('sha256').update(b).digest();
  return timingSafeEqual(left, right) && a.length === b.length;
}

export async function integrationAuthorized(request: Request): Promise<boolean> {
  const authorization = request.headers.get('authorization') ?? '';
  const match = /^Bearer ([A-Za-z0-9._~-]{32,512})$/.exec(authorization);
  if (API_TOKEN && match && constantTimeEqual(match[1], API_TOKEN)) return true;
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
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new IntegrationError(400, 'invalid_task');
  }
  const body = input as Record<string, unknown>;
  const id = typeof body.id === 'string' ? body.id.trim().toLowerCase() : '';
  const title = typeof body.title === 'string' ? body.title.trim() : '';
  const description =
    typeof body.description === 'string' ? body.description.trim() : '';
  if (!/^mcp-[a-z0-9]+(?:-[a-z0-9]+){0,8}$/.test(id) || id.length > 80) {
    throw new IntegrationError(400, 'invalid_id');
  }
  if (!title || title.length > 160 || !description || description.length > 600) {
    throw new IntegrationError(400, 'invalid_title_or_description');
  }
  if (body.prompt !== undefined && (typeof body.prompt !== 'string' || body.prompt.length > 30000)) {
    throw new IntegrationError(400, 'invalid_prompt');
  }
  if (body.output !== undefined && (typeof body.output !== 'string' || body.output.length > 120)) {
    throw new IntegrationError(400, 'invalid_output');
  }
  const checklist = body.checklist === undefined ? [] : body.checklist;
  if (!Array.isArray(checklist) || checklist.length > 20 ||
      checklist.some((item) => typeof item !== 'string' || item.trim().length > 300)) {
    throw new IntegrationError(400, 'invalid_checklist');
  }
  const task = {
    id,
    number: `${currentCount + 1}.0`,
    icon: 'network',
    color: '#38c8f0',
    priority: body.priority === 'high' || body.priority === 'low' ? body.priority : 'medium',
    status: 'active',
    reviewed: false,
    assignee: null,
    title,
    output: typeof body.output === 'string' && body.output.trim()
      ? body.output.trim().replace(/[^a-zA-Z0-9_. -]/g, '').slice(0, 120)
      : 'REPORT.md',
    prompt: typeof body.prompt === 'string' ? body.prompt : '',
    text: {
      en: { description, checklist: checklist.map((item) => item.trim()) },
      sk: { description, checklist: checklist.map((item) => item.trim()) },
    },
  };
  const sanitized = sanitizeTasks([task]);
  if (!sanitized?.[0]) throw new IntegrationError(400, 'invalid_task');
  return sanitized[0];
}

export async function listIntegrationTasks(): Promise<ResearchTask[]> {
  return getTasks();
}

export async function addIntegrationTask(input: unknown): Promise<ResearchTask> {
  if (!kvConfigured) throw new IntegrationError(503, 'kv_not_configured');
  return withTaskStoreLock(async () => {
    const current = await getTasks();
    const candidate = parseTask(input, current.length);
    if (current.some((task) => task.id === candidate.id)) {
      throw new IntegrationError(409, 'duplicate_id');
    }
    await saveTasks([...current, candidate]);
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
    const current = await getTasks();
    if (!current.some((task) => task.id === id)) {
      throw new IntegrationError(404, 'task_not_found');
    }
    const [claim, submission] = await Promise.all([
      kv(['HGET', CLAIMS_KEY, id]),
      kv(['HGET', SUBMISSIONS_KEY, id]),
    ]);
    if ((typeof claim === 'string' && claim.length > 0) || submission) {
      throw new IntegrationError(409, 'task_has_claim_or_submission');
    }
    await saveTasks(current.filter((task) => task.id !== id));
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

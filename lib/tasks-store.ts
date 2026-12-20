import { locales, type Locale } from '@/lib/content';
import { kv, kvConfigured, kvHash } from '@/lib/kv';
import {
  researchTasks,
  type ResearchTask,
  type TaskIcon,
  type TaskPriority,
  type TaskStatus,
} from '@/lib/tasks';

/**
 * Shared, editable task data.
 *
 * lib/tasks.ts is the seed (the original 7 tasks). The admin
 * panel (/admin) edits a copy stored in KV under pz:tasks-data;
 * /tasks reads that copy, so changes apply immediately in all
 * languages without a redeploy. When KV has no copy (or KV is
 * not connected), the seed from lib/tasks.ts is used.
 * Resetting in the admin panel deletes the KV copy.
 *
 * Claims (pz:task-claims) and submissions (pz:task-submissions)
 * are separate hashes and are never touched by task edits.
 */

const TASKS_KEY = 'pz:tasks-data';
export const CLAIMS_KEY = 'pz:task-claims';
export const SUBMISSIONS_KEY = 'pz:task-submissions';

const ICONS: TaskIcon[] = [
  'network',
  'lock',
  'certificate',
  'layers',
  'ipc',
  'nfc',
  'i18n',
];
const STATUSES: TaskStatus[] = ['active', 'in-progress', 'done'];
const PRIORITIES: TaskPriority[] = ['high', 'medium', 'low'];

function str(value: unknown, max: number): string {
  return typeof value === 'string' ? value.slice(0, max) : '';
}

/**
 * Validate + normalize untrusted task data (from KV or from the
 * admin editor). Returns null when the shape is unusable.
 */
export function sanitizeTasks(input: unknown): ResearchTask[] | null {
  if (!Array.isArray(input) || input.length === 0 || input.length > 50) {
    return null;
  }
  const seen = new Set<string>();
  const tasks: ResearchTask[] = [];
  for (const raw of input) {
    if (!raw || typeof raw !== 'object') return null;
    const t = raw as Record<string, unknown>;
    const id = str(t.id, 80)
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '');
    const title = str(t.title, 160).trim();
    if (!id || !title || seen.has(id)) return null;
    seen.add(id);

    const rawText =
      t.text && typeof t.text === 'object'
        ? (t.text as Record<string, unknown>)
        : {};
    const text = {} as ResearchTask['text'];
    for (const locale of locales) {
      const entry =
        rawText[locale] && typeof rawText[locale] === 'object'
          ? (rawText[locale] as Record<string, unknown>)
          : {};
      const checklist = Array.isArray(entry.checklist)
        ? entry.checklist
            .map((item) => str(item, 300).trim())
            .filter(Boolean)
            .slice(0, 20)
        : [];
      text[locale as Locale] = {
        description: str(entry.description, 600).trim(),
        checklist,
      };
    }
    // Fall back to English text where a translation is empty.
    for (const locale of locales) {
      if (!text[locale].description) {
        text[locale].description = text.en.description;
      }
      if (text[locale].checklist.length === 0) {
        text[locale].checklist = text.en.checklist;
      }
    }

    const color = str(t.color, 7);
    tasks.push({
      id,
      number: str(t.number, 12).trim() || '—',
      icon: ICONS.includes(t.icon as TaskIcon)
        ? (t.icon as TaskIcon)
        : 'network',
      color: /^#[0-9a-fA-F]{6}$/.test(color) ? color : '#38c8f0',
      priority: PRIORITIES.includes(t.priority as TaskPriority)
        ? (t.priority as TaskPriority)
        : 'medium',
      status: STATUSES.includes(t.status as TaskStatus)
        ? (t.status as TaskStatus)
        : 'active',
      assignee: str(t.assignee, 40).trim() || null,
      title,
      output:
        str(t.output, 120).trim().replace(/[^\w.\- ]/g, '') ||
        'REPORT.md',
      prompt: str(t.prompt, 30000),
      text,
    });
  }
  return tasks;
}

/** Current tasks: KV copy when present, otherwise the seed. */
export async function getTasks(): Promise<ResearchTask[]> {
  if (kvConfigured) {
    try {
      const raw = (await kv(['GET', TASKS_KEY])) as string | null;
      if (raw) {
        const parsed = sanitizeTasks(JSON.parse(raw));
        if (parsed) return parsed;
      }
    } catch {
      // fall through to the seed
    }
  }
  return researchTasks;
}

export async function saveTasks(tasks: ResearchTask[]): Promise<void> {
  if (!kvConfigured) throw new Error('kv_not_configured');
  await kv(['SET', TASKS_KEY, JSON.stringify(tasks)]);
}

/** Delete the KV copy; /tasks goes back to lib/tasks.ts. */
export async function resetTasks(): Promise<void> {
  if (!kvConfigured) throw new Error('kv_not_configured');
  await kv(['DEL', TASKS_KEY]);
}

export interface TaskSubmissionInfo {
  by: string;
  path?: string;
  url?: string;
  at?: string;
}

export async function getClaims(): Promise<Record<string, string>> {
  if (!kvConfigured) return {};
  try {
    return await kvHash(CLAIMS_KEY);
  } catch {
    return {};
  }
}

export async function getSubmissions(): Promise<
  Record<string, TaskSubmissionInfo>
> {
  if (!kvConfigured) return {};
  try {
    const raw = await kvHash(SUBMISSIONS_KEY);
    const out: Record<string, TaskSubmissionInfo> = {};
    for (const [taskId, value] of Object.entries(raw)) {
      try {
        out[taskId] = JSON.parse(value) as TaskSubmissionInfo;
      } catch {
        // skip malformed entries
      }
    }
    return out;
  } catch {
    return {};
  }
}

export async function resetClaim(taskId: string): Promise<void> {
  if (!kvConfigured) throw new Error('kv_not_configured');
  await kv(['HDEL', CLAIMS_KEY, taskId]);
}

export async function resetSubmission(taskId: string): Promise<void> {
  if (!kvConfigured) throw new Error('kv_not_configured');
  await kv(['HDEL', SUBMISSIONS_KEY, taskId]);
}

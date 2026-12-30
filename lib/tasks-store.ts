import { locales } from '@/lib/content';
import { kv, kvConfigured, kvHash } from '@/lib/kv';
import { researchTasks, type ResearchTask } from '@/lib/tasks';
import { validateTasks } from '@/lib/task-validation.mjs';

/**
 * Shared, editable task data — one format, no projections.
 *
 * lib/tasks.ts is the seed. The admin panel edits a copy stored in KV
 * under pz:tasks-data:v25 as:
 *   { version: 25, updatedAt, tasks: [...active...], archived: [...] }
 *
 * Reading returns the active tasks exactly as stored: no seed tasks
 * are injected, nothing is renumbered and no legacy phase projection
 * runs. (Those projections are what repeatedly resurrected old tasks
 * and broke adding new ones.) Archived tasks are kept in the same
 * record under `archived` and are never shown on /tasks.
 *
 * Claims (pz:task-claims) and submissions (pz:task-submissions) are
 * separate hashes and are never changed here.
 */

const TASKS_KEY = 'pz:tasks-data:v25';
const TASKS_BACKUP_KEY = 'pz:tasks-data:v25:backup';
const TASKS_STAGING_KEY = 'pz:tasks-data:v25:staging';
export const TASKS_STORAGE_VERSION = 25;
const MAX_ARCHIVED = 100;
export const CLAIMS_KEY = 'pz:task-claims';
export const SUBMISSIONS_KEY = 'pz:task-submissions';

/** Every copied AI prompt must explicitly name its required output
 * file. Older seed/KV prompts listed it only in the task card, so
 * some AIs never created the report file (Ian_04, 2026-12-28). */
const GLOBAL_SELF_REVIEW = `

GLOBAL SELF-REVIEW (REQUIRED, Ian_04's idea): Before you finish, review your own work against this original prompt, point by point:
1. Re-read every requirement, scope limit, input file and required output above. Make a checklist and mark each item DONE, PARTIAL or MISSING with evidence (file, address, hash or section).
2. Verify every address, hash, count and quoted instruction in your report against the actual binary/files you analyzed. If you did not analyze the binary yourself, say so honestly instead of copying claims.
3. Check your verdict matches your evidence: no defect, bug or jailbreak claim without proof; use UNKNOWN/PARTIAL when evidence is missing.
4. Fix anything wrong or missing that you can still fix. For anything you cannot fix, list it openly in the report as missing/unknown - never hide it.
5. Add a short "Self-review" section at the end of the main report with the checklist result, then only finish.`;

/** Alfredo corrections 2026-12-28 (checked against 23.6.0).
 * Appended to affected task prompts on read so KV copies are
 * corrected too; claimants were warned on Discord first.
 * Marker prevents duplicates after an admin save. */
const ALFREDO_CORRECTIONS: Record<string, string> = {
  'bsdsocket-three-handler-input-audit':
    'bsdsocket has 143 handlers, not 114/116. Missing from the old report tables: 0x6ff00: 0; 0x71e60: 200, 201; 0xb50b0: 0; 0xd1560: 0, 1, 4; 0xe8e70: 12, 13, 15, 30, 31, 40-43, 50-52, 60-64, 100-102. PM 0xe8e70 serves both nsd:a and nsd:u.',
  'fsp-srv-three-path-handler-audit':
    'fsp-srv has 136 accepted command IDs, not 135: command 1400 also reaches 0x13620. Corrected names: 205 OpenDataStorageWithProgramIndex, 510 OpenSystemDataUpdateEventNotifier, 520 SimulateDeviceDetectionEvent; 502 is not in Atmosphere\'s list.',
  'bsdsocket-handler-input-audit':
    'bsdsocket has 143 handlers, not 114/116. Missing from the old report tables: 0x6ff00: 0; 0x71e60: 200, 201; 0xb50b0: 0; 0xd1560: 0, 1, 4; 0xe8e70: 12, 13, 15, 30, 31, 40-43, 50-52, 60-64, 100-102. PM 0xe8e70 serves both nsd:a and nsd:u.',
  'fsp-srv-handler-input-audit':
    'fsp-srv has 136 accepted command IDs, not 135: command 1400 also reaches 0x13620. Corrected names: 205 OpenDataStorageWithProgramIndex, 510 OpenSystemDataUpdateEventNotifier, 520 SimulateDeviceDetectionEvent; 502 is not in Atmosphere\'s list.',
  'nifm-client-artifact-acquisition':
    'Every handler address in the old nifm tables is 0x100 too high (subtract 0x100). PM2 is 0x81e50, not 0x81f50. The 98 total stands.',
};

function ensurePromptOutput(task: ResearchTask): ResearchTask {
  let prompt = task.prompt;
  const correction = ALFREDO_CORRECTIONS[task.id];
  if (correction && !prompt.includes('ALFREDO CORRECTION 2026-12-28')) {
    prompt = `${prompt}\n\nALFREDO CORRECTION 2026-12-28 (checked against 23.6.0, overrides older numbers in this prompt and the input reports): ${correction}`;
  }
  if (task.output && !prompt.includes(task.output)) {
    prompt = `${prompt}\n\nOUTPUT FILE (REQUIRED): Create the main report file named exactly ${task.output}. Do not only answer in chat. Upload ${task.output} together with all other generated files when you submit the task.`;
  }
  if (!prompt.includes('GLOBAL SELF-REVIEW')) {
    prompt = `${prompt}${GLOBAL_SELF_REVIEW}`;
  }
  if (prompt === task.prompt) return task;
  return { ...task, prompt };
}


/**
 * Validate + normalize untrusted task data (KV copy or admin editor).
 * Returns null when invalid; use validateTaskList for the reasons.
 */
export function sanitizeTasks(
  input: unknown,
  strict = false,
): ResearchTask[] | null {
  const { tasks, errors } = validateTasks(input, { locales, strict });
  if (errors.length > 0) return null;
  return tasks.map(ensurePromptOutput);
}

/** Same validation, with human-readable reasons for the admin panel. */
export function validateTaskList(input: unknown): {
  tasks: ResearchTask[] | null;
  errors: string[];
} {
  const { tasks, errors } = validateTasks(input, { locales, strict: true });
  return {
    tasks: errors.length > 0 ? null : tasks.map(ensurePromptOutput),
    errors,
  };
}

interface StoredTasks {
  version: number;
  tasks: ResearchTask[];
  archived: unknown[];
}

function parseStored(raw: string): StoredTasks | null {
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return null;
  }
  // Bare array: oldest format, still just the active list.
  if (Array.isArray(data)) {
    const tasks = sanitizeTasks(data);
    return tasks ? { version: 0, tasks, archived: [] } : null;
  }
  if (!data || typeof data !== 'object') return null;
  const record = data as Record<string, unknown>;
  const tasks = sanitizeTasks(record.tasks);
  if (!tasks) return null;
  return {
    version: typeof record.version === 'number' ? record.version : 0,
    tasks,
    archived: Array.isArray(record.archived) ? record.archived : [],
  };
}

/**
 * Current tasks: the KV copy exactly as stored, otherwise the seed.
 * A corrupt KV copy falls back to the seed for the public page only;
 * strict callers (admin/integration writes) get an error instead of
 * silently overwriting the store.
 */
export async function getTasks(strict = false): Promise<ResearchTask[]> {
  if (kvConfigured) {
    try {
      const raw = (await kv(['GET', TASKS_KEY])) as string | null;
      if (raw) {
        const stored = parseStored(raw);
        if (stored) return stored.tasks;
        if (strict) throw new Error('task_store_invalid');
      } else if (strict) {
        // No KV copy yet: writes start from the seed, which is valid.
        return sanitizeTasks(researchTasks, true) ?? researchTasks;
      }
    } catch (error) {
      if (strict) throw error;
      // fall through to the seed for the public UI only
    }
  }
  return sanitizeTasks(researchTasks, true) ?? researchTasks;
}

function taskIds(tasks: ResearchTask[]): string {
  return tasks.map((task) => task.id).join(',');
}

/**
 * Save the active task list.
 *
 * Safety order, so a bad write can never take the board down:
 * 1. validate strictly (unknown fields are errors, nothing truncated);
 * 2. copy the previous raw record to the backup key;
 * 3. write the new record to a staging key and read it back;
 * 4. only then replace the live record and read that back too.
 * Tasks removed from the active list move to `archived` in the same
 * record — deleting a task can no longer resurrect it or lose history.
 */
export async function saveTasks(input: ResearchTask[]): Promise<ResearchTask[]> {
  if (!kvConfigured) throw new Error('kv_not_configured');
  const { tasks, errors } = validateTaskList(input);
  if (!tasks) throw new Error(`invalid_tasks: ${errors.join('; ')}`);

  const raw = (await kv(['GET', TASKS_KEY])) as string | null;
  let archived: unknown[] = [];
  if (raw) {
    const previous = parseStored(raw);
    if (!previous) throw new Error('task_store_invalid');
    const activeIds = new Set(tasks.map((task) => task.id));
    const removed = previous.tasks.filter((task) => !activeIds.has(task.id));
    const keptArchived = previous.archived.filter((entry) => {
      const id =
        entry && typeof entry === 'object'
          ? (entry as Record<string, unknown>).id
          : null;
      return typeof id !== 'string' || !activeIds.has(id);
    });
    archived = [...keptArchived, ...removed].slice(-MAX_ARCHIVED);
    await kv(['SET', TASKS_BACKUP_KEY, raw]);
  }

  const payload = JSON.stringify({
    version: TASKS_STORAGE_VERSION,
    updatedAt: new Date().toISOString(),
    tasks,
    archived,
  });

  await kv(['SET', TASKS_STAGING_KEY, payload]);
  const staged = (await kv(['GET', TASKS_STAGING_KEY])) as string | null;
  const stagedParsed = staged ? parseStored(staged) : null;
  if (!stagedParsed || taskIds(stagedParsed.tasks) !== taskIds(tasks)) {
    throw new Error('task_store_staging_mismatch');
  }

  await kv(['SET', TASKS_KEY, payload]);
  const live = (await kv(['GET', TASKS_KEY])) as string | null;
  const liveParsed = live ? parseStored(live) : null;
  if (!liveParsed || taskIds(liveParsed.tasks) !== taskIds(tasks)) {
    throw new Error('task_store_verify_mismatch');
  }
  await kv(['DEL', TASKS_STAGING_KEY]).catch(() => undefined);
  return liveParsed.tasks;
}

/** Delete the KV copy; /tasks goes back to lib/tasks.ts. */
export async function resetTasks(): Promise<void> {
  if (!kvConfigured) throw new Error('kv_not_configured');
  const raw = (await kv(['GET', TASKS_KEY])) as string | null;
  if (raw) await kv(['SET', TASKS_BACKUP_KEY, raw]);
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

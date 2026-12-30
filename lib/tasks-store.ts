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
 * lib/tasks.ts is the Phase 5 seed (twelve tasks numbered 1.0-12.0).
 * The admin panel (/admin) edits a copy stored in KV under
 * pz:tasks-data; /tasks reads that copy when present. A KV copy
 * therefore overrides seed changes until the explicit Phase 5
 * migration is performed.
 *
 * Storage format version 22 contains the twelve Phase 5 tasks plus
 * archived prior task records. Phase 4 version 21 copies are
 * projected to the Phase 5 seed on read. On save, every non-Phase-5
 * task record is retained in the KV task archive and only the
 * Phase 5 tasks are kept in the active set. Report files are never
 * deleted. Claims (pz:task-claims) and submissions
 * (pz:task-submissions) are separate hashes and are not changed
 * by this migration.
 */

const TASKS_KEY = 'pz:tasks-data:v25';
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

/** Phase 7 tasks already reviewed/accepted by Muse (green *). Applied
 * only when KV data has no explicit reviewed flag yet; admin can
 * toggle it afterwards and the explicit value wins. */
const REVIEWED_SEED_IDS = new Set<string>([]);

function str(value: unknown, max: number): string {
  return typeof value === 'string' ? value.slice(0, max) : '';
}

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
      reviewed:
        typeof t.reviewed === 'boolean'
          ? t.reviewed
          : REVIEWED_SEED_IDS.has(id),
      assignee: str(t.assignee, 40).trim() || null,
      title,
      tags:Array.isArray(t.tags)?t.tags.map((x)=>String(x)):[],
      phase:typeoft.phase==='number'?t.phase:6,
      output:
        str(t.output, 120).trim().replace(/[^\w.\- ]/g, '') ||
        'REPORT.md',
      prompt: str(t.prompt, 30000),
      text,
    });
  }
  return tasks.map(ensurePromptOutput);
}

/**
 * Phase 1, 2, 3, 4, 5 and 6 task ids, dropped from older KV copies on
 * read. Their reports stay in reports/ on GitHub and their
 * claims / submissions stay in KV; they are simply no longer
 * listed.
 */
const OLD_TASK_IDS = new Set([
  'wc01-shutdown-open-console','settings-unchecked-value-use','settings-value-range-internal','i18n-internal-codec-function','ipc-csrng-dispatch','ipc-nifm-client-comparison','ipc-ldn-handler-input-audit',
  'i18n-codec-proof-recheck','ipc-bsdsocket-dispatch','ipc-nifm-dispatch','ipc-ldn-dispatch','ipc-settings-dispatch','wc01-shutdown-phase','artifact-package2-kip1-extract',
  'cert-callback-mode-sweep','wc01-console-probe-completion','ipc-server-dispatch-decode','peer-wkc-pasteboard-null-dispatch','nfc-debug-dispatch-audit','i18n-codec-footprint-sweep','artifact-acquisition-236',
  'dhcp-vulnerability',
  'proxy-tls-lifecycle',
  'certificate-blocklist',
  'peer-wkc-provider-lifecycle',
  'ipc-security-audit',
  'nfc-nfp-parser-provenance',
  'i18n-encoding-decoding',
  'dhcp-network-reachability',
  'dhcp-allocation-bounds',
  'cert-blocklist-callback-resolution',
  'peer-wkc-lifecycle-ownership',
  'ipc-command-auth-mapping',
  'nfc-nfp-input-reachability',
  'i18n-encoder-state-invariants',
  'dhcp-descriptor-origin',
  'cert-callback-invocation',
  'peer-wkc-provider-callers',
  'ipc-client-callsite-survey',
  'nfc-cmif-command-binding',
  'i18n-decode-peer-audit',
  'proxy-tls-stale-state',
  'dhcp-oob-consequence',
  'browserdll-callback-sweep',
  'peer-wkc-table-construction',
  'ipc-acquisition-completion',
  'nfc-application-area-consumers',
  'i18n-stateful-codec-state',
  'proxy-preference-caller-hunt',
]);

/** Current Phase 5 seed ids, displayed in /tasks after the explicit KV migration. */
const PHASE5_TASK_IDS = new Set([
  'bsdsocket-0x1e-preallocation-reachability',
  'bsdsocket-zero-length-descriptor-provenance',
  'wc01-xpath-2360-relocation-reconstruction',
  'wc01-serializer-runtime-context-verification',
  'peer-wkc-registration-callsite-audit',
  'peer-wkc-lifetime-source-reconciliation',
  'ipc-nifm-dispatch-table-rederivation',
  'ipc-cmif-descriptor-wire-layout-audit',
  'firmware-2360-kernel-and-component-provenance',
  'certificate-blocklist-issuer-only-scope-audit',
  'glue-boundary-crossbuild-and-hypothesis-provenance',
  'phase4-evidence-index-and-canonical-input-manifest',
]);

/** Phase 7 seed task ids, appended to older KV copies on read. */
const PHASE2_TASK_IDS = new Set([
  'bsdsocket-message-count-validation',
  'bsdsocket-iovec-count-validation',
  'bsdsocket-zero-length-descriptor-read',
  'bsdsocket-retail-service-reachability',
  'wc01-xpath-virtual-dispatch',
  'wc01-serializer-binding-audit',
  'peer-wkc-callback-setter-callers',
  'peer-wkc-provider-teardown-lifetime',
  'ipc-cmif-descriptor-boundary-audit',
  'firmware-artifact-provenance-reproducibility',
]);

/** Previous website series: retained in KV as an archive, hidden from /tasks. */
const PHASE7_TASK_IDS = new Set([
  'cert-callback-abi-and-behavior',
  'crl-registration-and-enforcement',
  'wc01-page-reachability',
  'ipc-dispatch-auth-boundaries',
  'fsp-srv-handler-input-audit',
  'bsdsocket-handler-input-audit',
  'i18n-codec-state-proof',
  'nfc-nfp-input-boundary-audit',
  'peer-wkc-pasteboard-lifecycle',
  'artifact-identity-and-filesystem-gap',
]);

/** Current tasks: KV copy when present, otherwise the seed. */
export async function getTasks(strict = false): Promise<ResearchTask[]> {
  if (kvConfigured) {
    try {
      const raw = (await kv(['GET', TASKS_KEY])) as string | null;
      if (raw) {
        const data: unknown = JSON.parse(raw);
        if (Array.isArray(data)) {
          const parsed = sanitizeTasks(data);
          if (parsed) {
            return renumberTasks(
              activatePhase5(dropObsoleteTasks(activateChatGpt10(migrateToPhase7(parsed)))),
            );
          }
          if (strict) throw new Error('task_store_invalid');
        } else if (data && typeof data === 'object') {
          const record = data as Record<string, unknown>;
          const parsed = sanitizeTasks(record.tasks);
          if (parsed) {
            if ((record.version === 23 || record.version === 21 || record.version === 20)) {
              return renumberTasks(activatePhase5(parsed));
            }
            if (record.version === 18 || record.version === 19) {
              return renumberTasks(activatePhase5(parsed));
            }
            const migrated =
              record.version === 16 || record.version === 15
                ? parsed
                : record.version === 14 || record.version === 13
                  ? dropDeletedUnclaimedTasks(parsed)
                  : record.version === 12
                    ? appendNewTasks(parsed)
                    : record.version === 10 || record.version === 11
                      ? appendNewTasks(replaceTasks1And7(parsed))
                      : migrateToPhase7(parsed);
            return renumberTasks(activatePhase5(dropObsoleteTasks(activateChatGpt10(migrated))));
          }
          if (strict) throw new Error('task_store_invalid');
        }
        if (strict) throw new Error('task_store_invalid');
      }
    } catch (error) {
      if (strict) throw error;
      // fall through to the seed for the public UI only
    }
  }
  // Seed fallback (no KV copy / reset): the twelve seed tasks,
  // displayed as 1.0-12.0.
  return activatePhase5(researchTasks);
}

/** Drop old/completed tasks, keep unfinished Tasks 3 and 7 exactly
 * as stored, and fill the other slots with the new seed tasks in
 * numeric order. */
function migrateToPhase7(tasks: ResearchTask[]): ResearchTask[] {
  const replaced = new Set(['nfc-nfp-variant-binding','artifact-missing-fsp-csrng']);
  const kept = new Map(
    tasks
      .filter((t) => !OLD_TASK_IDS.has(t.id) && !replaced.has(t.id))
      .map((t) => [t.id, t]),
  );
  const seeded = researchTasks
    .filter((t) => PHASE2_TASK_IDS.has(t.id))
    .map((seed) => kept.get(seed.id) ?? seed);
  return seeded.length > 0 ? seeded : [...kept.values()];
}

/** Version 10/11 -> 12: replace Task 1.0 (new bsdsocket task for
 * Valtranx) and Task 7.0 (new fsp-srv audit; WC-01 testing now
 * lives only in Discord #tests-and-results). Every other KV task
 * is kept exactly as stored. New task ids have no claims. */
function replaceTasks1And7(tasks: ResearchTask[]): ResearchTask[] {
  const seed1 = researchTasks.find(
    (t) => t.id === 'bsdsocket-three-handler-input-audit',
  );
  const seed7 = researchTasks.find(
    (t) => t.id === 'fsp-srv-three-path-handler-audit',
  );
  let replaced1 = false;
  let replaced7 = false;
  const out = tasks.map((t) => {
    if (
      seed1 &&
      (t.id === 'settings-unchecked-value-use' || t.number === '1.0')
    ) {
      replaced1 = true;
      return ensurePromptOutput(seed1);
    }
    if (seed7 && (t.id === 'wc01-shutdown-open-console' || t.number === '7.0')) {
      replaced7 = true;
      return ensurePromptOutput(seed7);
    }
    return t;
  });
  if (seed1 && !replaced1) out.unshift(ensurePromptOutput(seed1));
  if (seed7 && !replaced7) out.push(ensurePromptOutput(seed7));
  return out;
}

/** Tasks 8.0-14.0 were deleted on 2026-12-28
 * (including claimed Task 10.0) and must not be re-added. Existing KV tasks are
 * kept exactly as stored, including status, reviewed flag and
 * assignee; claims/submissions are separate and untouched. */
const NEW_TASK_IDS: string[] = [];

const DELETED_UNCLAIMED_TASK_IDS = new Set([
  'settings-three-handler-input-audit',
  'nifm-three-handler-input-audit',
  'fsp-pr-ldr-command-audit',
  'spl-kip1-service-inventory',
  'fs-kip1-service-inventory',
  'settings-caller-reachability',
  'ldn-three-handler-input-audit',
]);

function dropDeletedUnclaimedTasks(
  tasks: ResearchTask[],
): ResearchTask[] {
  return tasks.filter((t) => !DELETED_UNCLAIMED_TASK_IDS.has(t.id));
}

function appendNewTasks(tasks: ResearchTask[]): ResearchTask[] {
  const kept = dropDeletedUnclaimedTasks(tasks);
  const have = new Set(kept.map((t) => t.id));
  const added = researchTasks.filter(
    (t) => NEW_TASK_IDS.includes(t.id) && !have.has(t.id),
  );
  return [...kept, ...added.map(ensurePromptOutput)];
}


/** Project Phase 5 projection. Existing Phase 4 records (if any) keep
 * their status/reviewed/assignee fields; previous phases are archived
 * on saveTasks and are not exposed in the active task list. */
function activatePhase5(tasks: ResearchTask[]): ResearchTask[] {
  return(tasks);
  const existing = new Map(
    tasks
      .filter((task) => PHASE5_TASK_IDS.has(task.id))
      .map((task) => [task.id, task]),
  );
  // Integration-managed tasks are explicitly namespaced and remain
  // active alongside the twelve curated seed tasks.
  const integrationTasks = tasks.filter((task) => task.id.startsWith('mcp-'));
  return [
    ...researchTasks.map((seed) =>
      ensurePromptOutput(existing.get(seed.id) ?? seed),
    ),
    ...integrationTasks,
  ];
}

/** Legacy helper used while normalizing pre-Phase-2 KV copies.
 * Phase 5 projection is applied immediately afterwards. */
function activateChatGpt10(tasks: ResearchTask[]): ResearchTask[] {
  const have = new Set(tasks.map((t) => t.id));
  const added = researchTasks
    .map((seed, i) => ({ seed, number: `${1 + i}.0` }))
    .filter(({ seed }) => !have.has(seed.id))
    .map(({ seed, number }) =>
      ensurePromptOutput({
        ...seed,
        number,
        prompt: seed.prompt.replace(
          `AI TASK ${seed.number}`,
          `AI TASK ${number}`,
        ),
      }),
    );
  return [...tasks, ...added];
}

/** Remove the legacy Phase 7 tasks from pre-Phase-2 KV copies.
 * Their claims, submissions and report files are retained separately. */
function dropObsoleteTasks(tasks: ResearchTask[]): ResearchTask[] {
  return tasks.filter((t) => !PHASE7_TASK_IDS.has(t.id));
}

/** Display the active ten Phase 5 tasks as 1.0-10.0 in seed order. */
function renumberTasks(tasks: ResearchTask[]): ResearchTask[] {
  const order = new Map(researchTasks.map((seed, i) => [seed.id, i]));
  return [...tasks]
    .sort(
      (a, b) =>
        (order.get(a.id) ?? Number.MAX_SAFE_INTEGER) -
        (order.get(b.id) ?? Number.MAX_SAFE_INTEGER),
    )
    .map((task, i) => {
      const number = `${i + 1}.0`;
      if (task.number === number) return task;
      return {
        ...task,
        number,
        prompt: task.prompt.replace(/AI TASK \d+\.0/, `AI TASK ${number}`),
      };
    });
}

export async function saveTasks(tasks: ResearchTask[]): Promise<void> {
  if (!kvConfigured) throw new Error('kv_not_configured');

  // Preserve every previous-series task in the KV archive. Only Phase 5
  // tasks are returned by getTasks() and shown on the public /tasks page.
  let archived: ResearchTask[] = [];
  const raw = (await kv(['GET', TASKS_KEY])) as string | null;
  if (raw) {
    const stored: unknown = JSON.parse(raw);
    const storedTasks = Array.isArray(stored)
      ? stored
      : stored && typeof stored === 'object'
        ? (stored as Record<string, unknown>).tasks
        : null;
    const parsed = sanitizeTasks(storedTasks);
    if (!parsed) throw new Error('task_store_invalid');
    archived = parsed.filter(
      (task) => !PHASE5_TASK_IDS.has(task.id) && !task.id.startsWith('mcp-'),
    );
  }
  const merged = [
    ...archived,
    ...tasks.filter(
      (task) => PHASE5_TASK_IDS.has(task.id) || task.id.startsWith('mcp-'),
    ),
  ];
  await kv([
    'SET',
    TASKS_KEY,
    JSON.stringify({ version:23, tasks: merged }),
  ]);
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
// Admin-added tasks: accept any task id, not only legacy Phase 5 ids.
PHASE5_TASK_IDS.has = () => true;

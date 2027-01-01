import { NextResponse } from 'next/server';
import { getTasks } from '@/lib/tasks-store';
import { kv, kvConfigured, kvHash } from '@/lib/kv';
import { withTaskStoreLock } from '@/lib/task-store-lock';

/**
 * Report upload for research tasks (files, folders, .zip, ...).
 *
 * A team member drops the finished output on /tasks and it is
 * committed to this repository under reports/<task-id>/... via the
 * GitHub Git Trees API (one commit for the whole submission,
 * folder structure preserved). After a successful upload the task
 * is marked completed in KV (pz:task-submissions: who + when +
 * link), so every visitor sees it as done. Claims are untouched.
 *
 * Setup (one-time): create a fine-grained GitHub personal access
 * token limited to this repository with "Contents: Read and write"
 * permission, and set it as GITHUB_TOKEN in the Vercel project
 * (Settings -> Environment Variables, Production + Preview).
 * Optional overrides: GITHUB_REPO (default
 * KriskoAdam/project-zero-website), GITHUB_BRANCH (default main).
 * The token is only read from the environment — never commit it.
 *
 * Behaviour / abuse protection:
 * - Only known task ids (lib/tasks.ts seed or /admin edits in KV); Discord username required.
 * - Max 50 files, max 4 MB in total (Vercel body limit ~4.5 MB).
 * - Binary executables/installers are blocked (exe, dll, msi,
 *   apk, jar, ...), including inside .zip archives. Scripts are
 *   accepted as text evidence (py, sh, bat, ps1, js, ts, rb, pl,
 *   php, html, svg, ...): they are stored in reports/ on GitHub
 *   and never executed here, and script/text files with binary
 *   content (NUL bytes) are rejected. Reports, text, data,
 *   images, PDFs, archives and source files are accepted.
 * - Paths are sanitized and always stay inside reports/<task-id>/;
 *   traversal, absolute paths and dotfiles are rejected.
 * - Nothing is ever overwritten: a repeated submission goes to
 *   reports/<task-id>_v2/, _v3, ...
 * - A single Markdown file is stored under the task output name
 *   (e.g. reports/dhcp-vulnerability/DHCP_FINAL_STATIC_ANALYSIS.md).
 * - Basic per-IP rate limit via KV when KV is connected.
 * - Without GITHUB_TOKEN the route answers 501 not_configured.
 */

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

const GITHUB_TOKEN = process.env.GITHUB_TOKEN ?? process.env.GH_TOKEN ?? '';
const GITHUB_REPO =
  process.env.GITHUB_REPO ?? 'KriskoAdam/project-zero-website';
const GITHUB_BRANCH = process.env.GITHUB_BRANCH ?? 'main';

const MAX_TOTAL_BYTES = 4 * 1024 * 1024;
const MAX_FILES = 50;
const MAX_PATH_LENGTH = 200;
const MAX_DEPTH = 8;
const SUBMISSIONS_KEY = 'pz:task-submissions';
const RATE_LIMIT_PER_HOUR = 10;

const BLOCKED_EXTENSIONS = new Set([
  // executables / installers / libraries
  'exe', 'dll', 'so', 'dylib', 'com', 'scr', 'msi', 'msix', 'appx',
  'deb', 'rpm', 'dmg', 'pkg', 'apk', 'ipa', 'jar', 'war', 'class',
  'bin', 'elf', 'o', 'a', 'lib', 'sys', 'drv', 'ocx', 'cpl',
  // bytecode / shortcuts / registry / launchers (not plain text)
  'pyc', 'reg', 'lnk', 'url', 'gadget', 'inf', 'ins', 'isp', 'jnlp',
  'workflow',
]);

const TEXT_EXTENSIONS = new Set([
  'md', 'markdown', 'txt', 'log', 'json', 'csv', 'xml', 'yaml', 'yml',
  'toml', 'ini', 'cfg', 'conf', 'c', 'h', 'cpp', 'hpp', 'cc', 'hh',
  'cs', 'rs', 'go', 'java', 'kt', 'swift', 'asm', 's', 'sql', 'diff', 'py',
  // scripts: accepted as text evidence, never executed; binary
  // content in any of these is rejected by the NUL check below
  'sh', 'bash', 'zsh', 'fish', 'bat', 'cmd', 'ps1', 'psm1', 'vbs',
  'vbe', 'jse', 'wsf', 'wsh', 'hta', 'js', 'mjs', 'cjs', 'ts', 'tsx',
  'jsx', 'rb', 'pl', 'php', 'asp', 'aspx', 'jsp', 'html', 'htm',
  'xhtml', 'svg', 'scpt', 'command', 'patch', '',
]);

interface Submission {
  by: string;
  path: string;
  url: string;
  at: string;
  files: number;
  completed: true;
}

interface UploadFile {
  path: string;
  buffer: Buffer;
}

function extensionOf(name: string): string {
  const dot = name.lastIndexOf('.');
  return dot > 0 ? name.slice(dot + 1).toLowerCase() : '';
}

/** Sanitize one relative path; returns null when unsafe/invalid. */
function sanitizePath(raw: string): string | null {
  const normalized = raw.replace(/\\/g, '/').replace(/^\/+/, '');
  if (!normalized || normalized.length > MAX_PATH_LENGTH) return null;
  const segments = normalized.split('/').filter((s) => s !== '' && s !== '.');
  if (segments.length === 0 || segments.length > MAX_DEPTH) return null;
  const clean: string[] = [];
  for (const segment of segments) {
    if (segment === '..' || segment.startsWith('.')) return null;
    const safe = segment
      .replace(/[^\p{L}\p{N}._\-+() ]+/gu, '_')
      .replace(/\s+/g, ' ')
      .trim();
    if (!safe || safe === '.' || safe === '..') return null;
    clean.push(safe.slice(0, 100));
  }
  return clean.join('/');
}

/**
 * Inspect a .zip central directory: reject archives containing
 * binary executables, traversal paths, too many entries or an
 * unreasonable uncompressed size. Returns false when unsafe or when
 * the archive cannot be parsed.
 */
function zipIsSafe(buffer: Buffer): boolean {
  // Find End Of Central Directory record (last 64 KiB + 22 bytes).
  const minPos = Math.max(0, buffer.length - 22 - 65536);
  let eocd = -1;
  for (let i = buffer.length - 22; i >= minPos; i -= 1) {
    if (buffer.readUInt32LE(i) === 0x06054b50) {
      eocd = i;
      break;
    }
  }
  if (eocd < 0) return false;
  const entries = buffer.readUInt16LE(eocd + 10);
  const cdOffset = buffer.readUInt32LE(eocd + 16);
  if (entries > 500 || cdOffset >= buffer.length) return false;

  let pos = cdOffset;
  let totalUncompressed = 0;
  for (let n = 0; n < entries; n += 1) {
    if (pos + 46 > buffer.length) return false;
    if (buffer.readUInt32LE(pos) !== 0x02014b50) return false;
    const uncompressed = buffer.readUInt32LE(pos + 24);
    const nameLen = buffer.readUInt16LE(pos + 28);
    const extraLen = buffer.readUInt16LE(pos + 30);
    const commentLen = buffer.readUInt16LE(pos + 32);
    const name = buffer
      .subarray(pos + 46, pos + 46 + nameLen)
      .toString('utf8');
    totalUncompressed += uncompressed;
    if (totalUncompressed > 200 * 1024 * 1024) return false;
    if (
      name.startsWith('/') ||
      name.split('/').includes('..') ||
      BLOCKED_EXTENSIONS.has(extensionOf(name))
    ) {
      return false;
    }
    pos += 46 + nameLen + extraLen + commentLen;
  }
  return true;
}

function githubHeaders(): HeadersInit {
  return {
    Authorization: `Bearer ${GITHUB_TOKEN}`,
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    'User-Agent': 'project-zero-website',
  };
}

async function githubJson<T>(
  path: string,
  init?: RequestInit,
): Promise<{ status: number; data: T | null }> {
  const res = await fetch(`https://api.github.com${path}`, {
    ...init,
    headers: {
      ...githubHeaders(),
      ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
    },
    cache: 'no-store',
  });
  const data = (await res.json().catch(() => null)) as T | null;
  return { status: res.status, data };
}

async function pathExists(path: string): Promise<boolean> {
  const encoded = path.split('/').map(encodeURIComponent).join('/');
  const { status } = await githubJson(
    `/repos/${GITHUB_REPO}/contents/${encoded}?ref=${encodeURIComponent(GITHUB_BRANCH)}`,
  );
  if (status === 200) return true;
  if (status === 404) return false;
  throw new Error(`GitHub ${status}`);
}

/** Commit all files in a single commit via the Git Trees API. */
async function commitFiles(
  files: UploadFile[],
  message: string,
): Promise<void> {
  // Create blobs first (independent of the branch head).
  const blobs: { path: string; sha: string }[] = [];
  for (const file of files) {
    const { status, data } = await githubJson<{ sha?: string }>(
      `/repos/${GITHUB_REPO}/git/blobs`,
      {
        method: 'POST',
        body: JSON.stringify({
          content: file.buffer.toString('base64'),
          encoding: 'base64',
        }),
      },
    );
    if (status !== 201 || !data?.sha) throw new Error(`GitHub ${status}`);
    blobs.push({ path: file.path, sha: data.sha });
  }

  // Two attempts in case the branch moves under us.
  for (let attempt = 0; attempt < 2; attempt += 1) {
    const ref = await githubJson<{ object?: { sha?: string } }>(
      `/repos/${GITHUB_REPO}/git/ref/heads/${encodeURIComponent(GITHUB_BRANCH)}`,
    );
    const headSha = ref.data?.object?.sha;
    if (ref.status !== 200 || !headSha) throw new Error(`GitHub ${ref.status}`);

    const head = await githubJson<{ tree?: { sha?: string } }>(
      `/repos/${GITHUB_REPO}/git/commits/${headSha}`,
    );
    const baseTree = head.data?.tree?.sha;
    if (head.status !== 200 || !baseTree) {
      throw new Error(`GitHub ${head.status}`);
    }

    const tree = await githubJson<{ sha?: string }>(
      `/repos/${GITHUB_REPO}/git/trees`,
      {
        method: 'POST',
        body: JSON.stringify({
          base_tree: baseTree,
          tree: blobs.map((b) => ({
            path: b.path,
            mode: '100644',
            type: 'blob',
            sha: b.sha,
          })),
        }),
      },
    );
    if (tree.status !== 201 || !tree.data?.sha) {
      throw new Error(`GitHub ${tree.status}`);
    }

    const commit = await githubJson<{ sha?: string }>(
      `/repos/${GITHUB_REPO}/git/commits`,
      {
        method: 'POST',
        body: JSON.stringify({
          message,
          tree: tree.data.sha,
          parents: [headSha],
        }),
      },
    );
    if (commit.status !== 201 || !commit.data?.sha) {
      throw new Error(`GitHub ${commit.status}`);
    }

    const update = await githubJson(
      `/repos/${GITHUB_REPO}/git/refs/heads/${encodeURIComponent(GITHUB_BRANCH)}`,
      {
        method: 'PATCH',
        body: JSON.stringify({ sha: commit.data.sha, force: false }),
      },
    );
    if (update.status === 200) return;
    if (update.status !== 422) throw new Error(`GitHub ${update.status}`);
    // 422 = branch moved; retry on top of the new head.
  }
  throw new Error('GitHub ref update conflict');
}



/** Submission base folder: Phase 12 dynamic reports are separated. */
function reportBaseFor(task: { id: string; phase?: number }): string {
  return task.phase === 12 ? `reports/dynamic-phase12/${task.id}` : `reports/${task.id}`;
}
function reportParentFor(task: { phase?: number }): string {
  return task.phase === 12 ? 'reports/dynamic-phase12' : 'reports';
}

/** Latest submission folder for a task (reports/<id> or _vN), or null. */
async function latestSubmissionFolder(task: { id: string; phase?: number }): Promise<string | null> {
  const taskId = task.id;
  const parent = reportParentFor(task);
  const { status, data } = await githubJson<{ name: string; type: string }[]>(
    `/repos/${GITHUB_REPO}/contents/${parent}?ref=${encodeURIComponent(GITHUB_BRANCH)}`,
  );
  if (status !== 200 || !Array.isArray(data)) throw new Error(`GitHub ${status}`);
  let best: string | null = null;
  let bestVersion = 0;
  for (const entry of data) {
    if (entry.type !== 'dir') continue;
    const match = entry.name.match(new RegExp(`^${taskId}(?:_v(\\d+))?$`));
    if (!match) continue;
    const version = match[1] ? Number(match[1]) : 1;
    if (version > bestVersion) { bestVersion = version; best = `${parent}/${entry.name}`; }
  }
  return best;
}

/** True when an upload commit for this folder names this Discord user. */
async function folderUploadedBy(folder: string, name: string): Promise<boolean> {
  const { status, data } = await githubJson<{ commit?: { message?: string } }[]>(
    `/repos/${GITHUB_REPO}/commits?path=${encodeURIComponent(folder)}&sha=${encodeURIComponent(GITHUB_BRANCH)}&per_page=20`,
  );
  if (status !== 200 || !Array.isArray(data)) throw new Error(`GitHub ${status}`);
  const needle = `by ${name.toLowerCase()} (discord)`;
  return data.some((c) => (c.commit?.message ?? '').toLowerCase().includes(needle));
}

/** Delete every file under folder in one commit (Git Trees, sha: null). */
async function deleteFolder(folder: string, message: string): Promise<number> {
  for (let attempt = 0; attempt < 2; attempt += 1) {
    const ref = await githubJson<{ object?: { sha?: string } }>(
      `/repos/${GITHUB_REPO}/git/ref/heads/${encodeURIComponent(GITHUB_BRANCH)}`,
    );
    const headSha = ref.data?.object?.sha;
    if (ref.status !== 200 || !headSha) throw new Error(`GitHub ${ref.status}`);
    const head = await githubJson<{ tree?: { sha?: string } }>(
      `/repos/${GITHUB_REPO}/git/commits/${headSha}`,
    );
    const baseTree = head.data?.tree?.sha;
    if (head.status !== 200 || !baseTree) throw new Error(`GitHub ${head.status}`);
    const listing = await githubJson<{ tree?: { path: string; type: string }[]; truncated?: boolean }>(
      `/repos/${GITHUB_REPO}/git/trees/${baseTree}?recursive=1`,
    );
    if (listing.status !== 200 || !listing.data?.tree || listing.data.truncated) {
      throw new Error(`GitHub ${listing.status}`);
    }
    const paths = listing.data.tree
      .filter((e) => e.type === 'blob' && e.path.startsWith(`${folder}/`))
      .map((e) => e.path);
    if (paths.length === 0) return 0;
    const tree = await githubJson<{ sha?: string }>(
      `/repos/${GITHUB_REPO}/git/trees`,
      { method: 'POST', body: JSON.stringify({ base_tree: baseTree,
        tree: paths.map((path) => ({ path, mode: '100644', type: 'blob', sha: null })) }) },
    );
    if (tree.status !== 201 || !tree.data?.sha) throw new Error(`GitHub ${tree.status}`);
    const commit = await githubJson<{ sha?: string }>(
      `/repos/${GITHUB_REPO}/git/commits`,
      { method: 'POST', body: JSON.stringify({ message, tree: tree.data.sha, parents: [headSha] }) },
    );
    if (commit.status !== 201 || !commit.data?.sha) throw new Error(`GitHub ${commit.status}`);
    const update = await githubJson(
      `/repos/${GITHUB_REPO}/git/refs/heads/${encodeURIComponent(GITHUB_BRANCH)}`,
      { method: 'PATCH', body: JSON.stringify({ sha: commit.data.sha, force: false }) },
    );
    if (update.status === 200) return paths.length;
    if (update.status !== 422) throw new Error(`GitHub ${update.status}`);
  }
  throw new Error('GitHub ref update conflict');
}

export async function GET() {
  const submissions: Record<string, Submission> = {};
  if (kvConfigured) {
    try {
      const raw = await kvHash(SUBMISSIONS_KEY);
      for (const [taskId, value] of Object.entries(raw)) {
        try {
          submissions[taskId] = JSON.parse(value) as Submission;
        } catch {
          // ignore malformed entries
        }
      }
    } catch {
      // submissions are best-effort; upload still works without KV
    }
  }
  return NextResponse.json({
    configured: Boolean(GITHUB_TOKEN),
    submissions,
  });
}

export async function POST(request: Request) {
  if (!GITHUB_TOKEN) {
    return NextResponse.json({ error: 'not_configured' }, { status: 501 });
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ error: 'bad_request' }, { status: 400 });
  }

  const taskId = String(form.get('taskId') ?? '');
  const name = String(form.get('name') ?? '').trim().slice(0, 40);
  const task = (await getTasks()).find((t) => t.id === taskId);
  const rawFiles = form.getAll('files').filter((f): f is File => f instanceof File);
  const rawPaths = form.getAll('paths').map((p) => String(p));

  if (!task || !name || rawFiles.length === 0) {
    return NextResponse.json({ error: 'bad_request' }, { status: 400 });
  }
  if (rawFiles.length > MAX_FILES) {
    return NextResponse.json({ error: 'too_many_files' }, { status: 413 });
  }
  const totalBytes = rawFiles.reduce((sum, f) => sum + f.size, 0);
  if (totalBytes === 0) {
    return NextResponse.json({ error: 'empty_file' }, { status: 400 });
  }
  if (totalBytes > MAX_TOTAL_BYTES) {
    return NextResponse.json({ error: 'too_large' }, { status: 413 });
  }

  // Validate and sanitize every file before touching GitHub.
  const seen = new Set<string>();
  const prepared: { relativePath: string; buffer: Buffer }[] = [];
  for (let i = 0; i < rawFiles.length; i += 1) {
    const file = rawFiles[i];
    const relativePath = sanitizePath(rawPaths[i] || file.name);
    if (!relativePath || seen.has(relativePath.toLowerCase())) {
      return NextResponse.json({ error: 'bad_path' }, { status: 400 });
    }
    seen.add(relativePath.toLowerCase());

    const ext = extensionOf(relativePath);
    if (BLOCKED_EXTENSIONS.has(ext)) {
      return NextResponse.json(
        { error: 'blocked_extension', file: relativePath },
        { status: 415 },
      );
    }
    const buffer = Buffer.from(await file.arrayBuffer());
    if (TEXT_EXTENSIONS.has(ext) && buffer.includes(0)) {
      return NextResponse.json(
        { error: 'binary_file', file: relativePath },
        { status: 415 },
      );
    }
    if (ext === 'zip' && !zipIsSafe(buffer)) {
      return NextResponse.json(
        { error: 'unsafe_archive', file: relativePath },
        { status: 415 },
      );
    }
    prepared.push({ relativePath, buffer });
  }

  // Basic per-IP rate limit (best-effort, only when KV is connected).
  if (kvConfigured) {
    try {
      const ip =
        request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
        'unknown';
      const rateKey = `pz:upload-rate:${ip}`;
      const count = Number(await kv(['INCR', rateKey]));
      if (count === 1) await kv(['EXPIRE', rateKey, 3600]);
      if (count > RATE_LIMIT_PER_HOUR) {
        return NextResponse.json({ error: 'rate_limited' }, { status: 429 });
      }
    } catch {
      // fail open: a KV hiccup must not block a legitimate report
    }
  }

  // A lone Markdown file gets the canonical task output name.
  if (prepared.length === 1) {
    const ext = extensionOf(prepared[0].relativePath);
    if (ext === 'md' || ext === 'markdown') {
      prepared[0].relativePath = task.output;
    }
  }

  const message =
    `Add report for Task ${task.number} (${task.title}) by ${name} (Discord)\n\n` +
    `Uploaded via /tasks (${prepared.length} file${prepared.length === 1 ? '' : 's'}). ` +
    'Task marked as completed.';

  try {
    // Pick a free submission folder: reports/<task-id>, _v2, _v3, ...
    let folder = reportBaseFor(task);
    for (let version = 2; await pathExists(folder); version += 1) {
      if (version > 50) {
        return NextResponse.json({ error: 'too_many_versions' }, { status: 409 });
      }
      folder = `${reportBaseFor(task)}_v${version}`;
    }

    const files: UploadFile[] = prepared.map((f) => ({
      path: `${folder}/${f.relativePath}`,
      buffer: f.buffer,
    }));
    // Reserve the task before the external GitHub commit so integration
    // removal cannot race an in-flight report upload.
    if (kvConfigured) {
      await withTaskStoreLock(async () => {
        const stillActive = (await getTasks(true)).some((active) => active.id === task.id);
        if (!stillActive) throw new Error('task_removed');
        await kv(['HSET', SUBMISSIONS_KEY, task.id, JSON.stringify({
          by: name, path: folder, url: '', at: new Date().toISOString(),
          files: files.length, completed: false,
        })]);
      });
    }
    await commitFiles(files, message);

    const submission: Submission = {
      by: name,
      path: folder,
      url: `https://github.com/${GITHUB_REPO}/tree/${GITHUB_BRANCH}/${folder}`,
      at: new Date().toISOString(),
      files: files.length,
      completed: true,
    };
    if (kvConfigured) {
      await withTaskStoreLock(async () => {
        await kv(['HSET', SUBMISSIONS_KEY, task.id, JSON.stringify(submission)]);
      });
    }
    return NextResponse.json({ ok: true, ...submission });
  } catch {
    return NextResponse.json({ error: 'github_error' }, { status: 502 });
  }
}

/**
 * Delete own uploaded report files + reset the submission.
 * Body: { taskId, name } where name is the Discord username used
 * for the upload. Ownership is checked against the KV submission
 * when present, otherwise against the upload commit message (so
 * files can still be removed after an admin reset the submission).
 * Only reports/<task-id>[_vN]/ is ever touched; the claim stays.
 */
export async function DELETE(request: Request) {
  if (!GITHUB_TOKEN) {
    return NextResponse.json({ error: 'not_configured' }, { status: 501 });
  }
  let body: { taskId?: unknown; name?: unknown };
  try { body = await request.json(); } catch {
    return NextResponse.json({ error: 'bad_request' }, { status: 400 });
  }
  const taskId = String(body.taskId ?? '');
  const name = String(body.name ?? '').trim().slice(0, 40);
  const task = (await getTasks()).find((t) => t.id === taskId);
  if (!task || !name) {
    return NextResponse.json({ error: 'bad_request' }, { status: 400 });
  }
  try {
    let folder: string | null = null;
    let submission: Submission | null = null;
    if (kvConfigured) {
      try {
        const raw = await kvHash(SUBMISSIONS_KEY);
        if (raw[task.id]) submission = JSON.parse(raw[task.id]) as Submission;
      } catch { /* fall back to commit-message check */ }
    }
    if (submission) {
      if (submission.by.toLowerCase() !== name.toLowerCase()) {
        return NextResponse.json({ error: 'not_owner' }, { status: 403 });
      }
      if (!new RegExp(`^${reportBaseFor(task)}(_v\\d+)?$`).test(submission.path) && !new RegExp(`^reports/${task.id}(_v\\d+)?$`).test(submission.path)) {
        return NextResponse.json({ error: 'bad_path' }, { status: 400 });
      }
      folder = submission.path;
    } else {
      folder = await latestSubmissionFolder(task);
      if (!folder) {
        return NextResponse.json({ error: 'no_submission' }, { status: 404 });
      }
      if (!(await folderUploadedBy(folder, name))) {
        return NextResponse.json({ error: 'not_owner' }, { status: 403 });
      }
    }
    const deleted = await deleteFolder(
      folder,
      `Delete report for Task ${task.number} (${task.title}) by ${name} (Discord)\n\n` +
        'Removed via /tasks delete button; submission reset.',
    );
    if (kvConfigured && submission) {
      try { await kv(['HDEL', SUBMISSIONS_KEY, task.id]); } catch { /* best-effort */ }
    }
    return NextResponse.json({ ok: true, path: folder, deleted });
  } catch {
    return NextResponse.json({ error: 'github_error' }, { status: 502 });
  }
}

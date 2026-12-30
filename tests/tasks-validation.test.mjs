import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { validateTasks } from '../lib/task-validation.mjs';

const read = (path) => readFile(new URL(path, import.meta.url), 'utf8');
const LOCALES = ['en', 'sk', 'es', 'de', 'fr', 'pt', 'ja'];

function validTask(overrides = {}) {
  return {
    id: 'phase8-9-example-audit',
    number: '9',
    title: 'Example audit',
    summary: 'Inspect the target.',
    prompt: 'TASK: inspect the target and cite exact evidence in the report.',
    output: 'PHASE8_09_EXAMPLE_AUDIT.md',
    priority: 'high',
    phase: 8,
    tags: ['WC-01', 'WebKit'],
    icon: 'layers',
    color: '#7c5cff',
    status: 'active',
    reviewed: false,
    assignee: null,
    text: {
      en: { description: 'Inspect the target.', checklist: ['Read the prompt', 'Cite evidence'] },
    },
    ...overrides,
  };
}

const validate = (input, strict = true) =>
  validateTasks(input, { locales: LOCALES, strict });

test('a valid new task passes and is normalized', () => {
  const { tasks, errors } = validate([validTask()]);
  assert.deepEqual(errors, []);
  assert.equal(tasks[0].number, '9.0');
  assert.equal(tasks[0].phase, 8);
  assert.deepEqual(tasks[0].tags, ['WC-01', 'WebKit']);
  // Missing locales fall back to English instead of rendering empty.
  assert.equal(tasks[0].text.sk.description, 'Inspect the target.');
  assert.deepEqual(tasks[0].text.ja.checklist, ['Read the prompt', 'Cite evidence']);
});

test('adding a task next to existing ones keeps both, in order', () => {
  const first = validTask({ id: 'phase8-1-a', number: 1, output: 'A.md' });
  const second = validTask({ id: 'phase8-2-b', number: '2.0', output: 'B.md' });
  const { tasks, errors } = validate([first, second]);
  assert.deepEqual(errors, []);
  assert.deepEqual(tasks.map((t) => t.id), ['phase8-1-a', 'phase8-2-b']);
  assert.deepEqual(tasks.map((t) => t.number), ['1.0', '2.0']);
});

test('duplicate id, number and output are rejected with reasons', () => {
  const a = validTask();
  const sameId = validTask({ number: '10', output: 'OTHER.md' });
  assert.match(validate([a, sameId]).errors.join(' '), /duplicate.*phase8-9-example-audit/);

  const sameNumber = validTask({ id: 'other-task', number: '9.0', output: 'OTHER.md' });
  assert.match(validate([a, sameNumber]).errors.join(' '), /duplicate.*9\.0/);

  const sameOutput = validTask({
    id: 'other-task', number: '10', output: 'phase8_09_example_audit.md',
  });
  assert.match(validate([a, sameOutput]).errors.join(' '), /duplicate.*output/i);
});

test('the failures that broke the board before are rejected', () => {
  // tags as objects crashed React rendering
  assert.match(validate([validTask({ tags: [{ bad: true }] })]).errors.join(' '), /tags\[0\]/);
  // phase NaN / string garbage
  assert.match(validate([validTask({ phase: 'six' })]).errors.join(' '), /phase/);
  assert.match(validate([validTask({ phase: Number.NaN })]).errors.join(' '), /phase/);
  // empty prompt / description / checklist
  assert.match(validate([validTask({ prompt: '' })]).errors.join(' '), /prompt/);
  assert.match(
    validate([validTask({ text: { en: { description: '', checklist: ['x'] } } })]).errors.join(' '),
    /description/,
  );
  assert.match(
    validate([validTask({ text: { en: { description: 'x', checklist: [] } } })]).errors.join(' '),
    /checklist/,
  );
  // output path traversal / spaces
  assert.match(validate([validTask({ output: '../evil.md' })]).errors.join(' '), /output/);
  assert.match(validate([validTask({ output: 'my report.md' })]).errors.join(' '), /output/);
  // unknown enum values
  assert.match(validate([validTask({ icon: 'rocket' })]).errors.join(' '), /icon/);
  assert.match(validate([validTask({ status: 'whatever' })]).errors.join(' '), /status/);
  assert.match(validate([validTask({ priority: 'urgent' })]).errors.join(' '), /priority/);
  assert.match(validate([validTask({ color: 'red' })]).errors.join(' '), /color/);
  // bad id shape
  assert.match(validate([validTask({ id: 'Bad ID!' })]).errors.join(' '), /id/);
});

test('strict mode rejects unknown fields and over-long values', () => {
  assert.match(validate([validTask({ surprise: true })]).errors.join(' '), /unknown field/);
  assert.match(validate([validTask({ title: 'x'.repeat(161) })]).errors.join(' '), /maximum is 160/);
  // Lenient mode (reading an old KV copy) drops unknown fields instead.
  const lenient = validate([validTask({ surprise: true })], false);
  assert.deepEqual(lenient.errors, []);
  assert.equal('surprise' in lenient.tasks[0], false);
});

test('empty, oversized and non-array boards are rejected', () => {
  assert.ok(validate([]).errors.length > 0);
  assert.ok(validate('nope').errors.length > 0);
  const many = Array.from({ length: 51 }, (_, i) =>
    validTask({ id: `task-${i}`, number: String(i + 1), output: `R${i}.md` }));
  assert.match(validate(many).errors.join(' '), /maximum is 50/);
});

test('optional fields survive a round trip', () => {
  const task = validTask({
    summary: 'Keep me', due: '2027-03-31', reviewed: true,
    assignee: 'ian_bs', status: 'review',
  });
  const { tasks, errors } = validate([task]);
  assert.deepEqual(errors, []);
  assert.equal(tasks[0].summary, 'Keep me');
  assert.equal(tasks[0].due, '2027-03-31');
  assert.equal(tasks[0].reviewed, true);
  assert.equal(tasks[0].status, 'review');
  const again = validate(tasks);
  assert.deepEqual(again.errors, []);
  assert.deepEqual(again.tasks, tasks);
});

test('seed tasks and data/tasks.json mirror agree', async () => {
  const seed = await read('../lib/tasks.ts');
  const mirror = JSON.parse(await read('../data/tasks.json'));
  const seedTasks = [...seed.matchAll(/task\((\d+),"([^"]+)","([^"]+)","[a-z]+","#[0-9a-fA-F]{6}",\[[^\]]*\],"([^"]+)"/g)]
    .map((m) => ({ number: Number(m[1]), id: m[2], title: m[3], output: m[4] }));
  // Board: still-open Phase 7 Tasks 2, 7, 8 kept unchanged, plus the
  // five new Phase 8 tasks replacing accepted Phase 7 Tasks 1, 3, 4, 5, 6.
  // This count assertion is the gate: it only passes once all five
  // PHASE8_SLOT insertions in lib/tasks.ts are filled.
  assert.equal(seedTasks.length, 8, 'seed must contain exactly the 3 kept Phase 7 tasks plus 5 Phase 8 tasks');
  assert.deepEqual(seedTasks.map((t) => t.number), [1, 2, 3, 4, 5, 6, 7, 8]);
  for (const keptId of [
    'phase7-2-tls-missing-crl-activation-closure',
    'phase7-7-peer-wkc-concurrency-unload-closure',
    'phase7-8-usb-hid-report-descriptor-path-audit',
  ]) {
    assert.ok(seedTasks.some((t) => t.id === keptId), `kept task ${keptId} must stay on the board`);
  }
  assert.equal(seedTasks.filter((t) => t.id.startsWith('phase8-')).length, 5);
  assert.equal(mirror.version, 27);
  assert.equal(new Set(seedTasks.map((t) => t.id)).size, 8);
  assert.equal(new Set(seedTasks.map((t) => t.output)).size, 8);
  assert.deepEqual(
    mirror.tasks.map(({ number, id, title, output }) => ({ number, id, title, output })),
    seedTasks,
  );
  for (const task of seedTasks) {
    // Output file is named in the task line and again in the prompt.
    assert.ok(seed.split(task.output).length >= 3, `${task.output} must be in the prompt too`);
  }
});

test('every ui.* key used by components exists in lib/tasks.ts', async () => {
  const seed = await read('../lib/tasks.ts');
  assert.ok(!seed.includes('Object.assign(ui'), 'UI strings must be one typed object');
  const sources = await Promise.all([
    read('../components/TaskCard.tsx'),
    read('../components/TasksPage.tsx'),
    read('../components/SiteHeader.tsx'),
    read('../app/[locale]/tasks/page.tsx'),
  ]);
  const used = new Set();
  for (const source of sources) {
    for (const match of source.matchAll(/\bui\.([A-Za-z][A-Za-z0-9]*)/g)) {
      used.add(match[1]);
    }
  }
  // Keys that belong to other ui objects (site header / home labels).
  const foreign = new Set([
    'backToProjectZero', 'continueGuide', 'continueReading', 'footerDisclaimer',
    'galleryCaptions', 'home', 'independentResearch', 'readResearchNote',
    'researchNotesKicker', 'updatedPrefix',
  ]);
  for (const key of used) {
    if (foreign.has(key)) continue;
    assert.match(seed, new RegExp(`\\b${key}:`), `ui.${key} is used but not defined`);
  }
});

test('task store has no projection or seed-injection hacks left', async () => {
  const store = await read('../lib/tasks-store.ts');
  assert.ok(!store.includes('PHASE5_TASK_IDS'), 'legacy phase projection must be gone');
  assert.ok(!store.includes('activateChatGpt10'), 'seed injection must be gone');
  assert.ok(!store.includes('renumberTasks'), 'renumbering on read must be gone');
  assert.match(store, /pz:tasks-data:v27:backup/);
  assert.match(store, /pz:tasks-data:v27:staging/);
  assert.match(store, /archived/);
  assert.match(store, /TASKS_STORAGE_VERSION = 27/);
});

test('admin panel creates complete tasks and validates before saving', async () => {
  const admin = await read('../components/AdminPanel.tsx');
  assert.match(admin, /phase: 8/);
  assert.match(admin, /tags: \[\]/);
  assert.match(admin, /validateClient\(tasks\)/);
  assert.match(admin, /data\.errors/);
});

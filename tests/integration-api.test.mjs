import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import {
  appendTask,
  createTaskCandidate,
  removeTask,
  secureTokenEqual,
} from '../lib/integration-task-core.mjs';

const read = (path) => readFile(new URL(path, import.meta.url), 'utf8');

const validInput = {
  id: 'mcp-example-audit',
  title: 'Example audit',
  description: 'Inspect the target and document evidence.',
  checklist: ['Inspect code', 'Record evidence'],
};

test('integration API requires authentication and exposes only GET/POST/DELETE', async () => {
  const route = await read('../app/api/integration/tasks/route.ts');
  const remove = await read('../app/api/integration/tasks/[id]/route.ts');
  assert.match(route, /integrationAuthorized\(request\)/);
  assert.match(route, /status: 401/);
  assert.match(route, /export async function GET/);
  assert.match(route, /export async function POST/);
  assert.match(remove, /export async function DELETE/);
  assert.match(remove, /integrationAuthorized\(request\)/);
});

test('bearer token comparison is constant-time and admin sessions remain supported', async () => {
  const service = await read('../lib/integration-tasks.ts');
  const core = await read('../lib/integration-task-core.mjs');
  assert.match(core, /timingSafeEqual/);
  assert.match(service, /PROJECT_ZERO_ADMIN_API_TOKEN/);
  assert.match(service, /verifySessionToken/);
});

test('task mutations are locked and remove checks claims and submissions', async () => {
  const service = await read('../lib/integration-tasks.ts');
  const lock = await read('../lib/task-store-lock.ts');
  assert.match(service, /withTaskStoreLock/);
  assert.match(service, /HGET', CLAIMS_KEY/);
  assert.match(service, /HGET', SUBMISSIONS_KEY/);
  const core = await read('../lib/integration-task-core.mjs');
  assert.match(core, /task_has_claim_or_submission/);
  assert.match(lock, /'NX', 'EX'/);
  assert.match(lock, /redis.call\('GET', KEYS\[1\]\) == ARGV\[1\]/);
});

test('integration task namespace survives task projection and save', async () => {
  const store = await read('../lib/tasks-store.ts');
  assert.match(store, /task\.id\.startsWith\('mcp-'\)/);
  assert.match(store, /PHASE5_TASK_IDS\.has\(task\.id\) \|\| task\.id\.startsWith\('mcp-'\)/);
  assert.match(store, /!task\.id\.startsWith\('mcp-'\)/);
});

test('add validates namespaced IDs and rejects duplicates', async () => {
  const service = await read('../lib/integration-tasks.ts');
  const core = await read('../lib/integration-task-core.mjs');
  assert.ok(core.includes('/^mcp-'));
  assert.match(core, /duplicate_id/);
  assert.match(core, /invalid_title_or_description/);
  assert.ok(service.includes('sanitizeTasks([result.task])'));
});

test('bearer token comparison accepts only an exact token', () => {
  assert.equal(secureTokenEqual('a'.repeat(64), 'a'.repeat(64)), true);
  assert.equal(secureTokenEqual('a'.repeat(64), 'b'.repeat(64)), false);
  assert.equal(secureTokenEqual('short', 'shorter'), false);
});

test('task validation rejects invalid IDs and missing required fields', () => {
  assert.equal(createTaskCandidate({ ...validInput, id: 'bad-id' }, 12).code, 'invalid_id');
  assert.equal(createTaskCandidate({ ...validInput, title: '' }, 12).code, 'invalid_title_or_description');
  assert.equal(createTaskCandidate({ ...validInput, checklist: ['x'.repeat(301)] }, 12).code, 'invalid_checklist');
  assert.equal(createTaskCandidate({ ...validInput, unexpected: true }, 12).code, 'unknown_field');
  assert.equal(createTaskCandidate({ ...validInput, priority: 'urgent' }, 12).code, 'invalid_priority');
});

test('add/list/remove preserve all unrelated tasks', () => {
  const seed = [{ id: 'seed-a', title: 'Seed A' }, { id: 'seed-b', title: 'Seed B' }];
  const candidate = createTaskCandidate(validInput, seed.length);
  assert.equal(candidate.ok, true);
  const added = appendTask(seed, candidate.task);
  assert.equal(added.ok, true);
  assert.equal(added.tasks.length, 3);
  assert.equal(added.tasks[2].id, 'mcp-example-audit');

  const duplicate = appendTask(added.tasks, candidate.task);
  assert.equal(duplicate.ok, false);
  assert.equal(duplicate.status, 409);
  assert.equal(duplicate.code, 'duplicate_id');

  const removed = removeTask(added.tasks, 'mcp-example-audit', null, null);
  assert.equal(removed.ok, true);
  assert.deepEqual(removed.tasks.map((task) => task.id), ['seed-a', 'seed-b']);
});

test('remove is blocked by either an active claim or a submission', () => {
  const tasks = [{ id: 'mcp-protected', title: 'Protected' }];
  assert.equal(removeTask(tasks, 'mcp-protected', 'researcher', null).code, 'task_has_claim_or_submission');
  assert.equal(removeTask(tasks, 'mcp-protected', '', '{"by":"researcher"}').status, 409);
  assert.equal(removeTask(tasks, 'mcp-missing', null, null).status, 404);
});

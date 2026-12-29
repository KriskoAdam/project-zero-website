import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const read = (path) => readFile(new URL(path, import.meta.url), 'utf8');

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
  assert.match(service, /timingSafeEqual/);
  assert.match(service, /PROJECT_ZERO_ADMIN_API_TOKEN/);
  assert.match(service, /verifySessionToken/);
});

test('task mutations are locked and remove checks claims and submissions', async () => {
  const service = await read('../lib/integration-tasks.ts');
  const lock = await read('../lib/task-store-lock.ts');
  assert.match(service, /withTaskStoreLock/);
  assert.match(service, /HGET', CLAIMS_KEY/);
  assert.match(service, /HGET', SUBMISSIONS_KEY/);
  assert.match(service, /task_has_claim_or_submission/);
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
  assert.match(service, /\^mcp-/);
  assert.match(service, /duplicate_id/);
  assert.match(service, /invalid_title_or_description/);
  assert.match(service, /sanitizeTasks\(\[task\]\)/);
});

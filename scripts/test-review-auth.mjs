import { spawn } from 'node:child_process';

const port = 3100;
const baseUrl = `http://127.0.0.1:${port}`;
const testKey = 'ci-review-auth-test-key-not-a-secret';
const server = spawn(
  'npm',
  ['run', 'dev', '--', '--hostname', '127.0.0.1', '--port', String(port)],
  {
    env: { ...process.env, DISCORD_BOT_ADMIN_KEY: testKey },
    stdio: 'ignore',
    detached: process.platform !== 'win32',
  },
);

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function waitForRoute() {
  for (let attempt = 0; attempt < 60; attempt += 1) {
    if (server.exitCode !== null) {
      throw new Error(`Next.js dev server exited with code ${server.exitCode}`);
    }
    try {
      const response = await fetch(`${baseUrl}/api/bot/review`, {
        method: 'GET',
        signal: AbortSignal.timeout(2000),
      });
      if (response.status === 405) return;
      if (response.status !== 404) {
        throw new Error(`Expected GET 405 while waiting for route, received ${response.status}`);
      }
    } catch (error) {
      if (error instanceof Error && error.message.startsWith('Expected GET')) throw error;
    }
    await sleep(1000);
  }
  throw new Error('Timed out waiting for the review API route to start');
}

async function assertUnauthorized(label, authorization) {
  const headers = { 'content-type': 'application/json' };
  if (authorization) headers.authorization = authorization;

  const response = await fetch(`${baseUrl}/api/bot/review`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ taskId: 'ci-auth-smoke-test-only' }),
  });
  const body = await response.json();

  if (response.status !== 401 || body.error !== 'unauthorized') {
    throw new Error(`${label}: expected HTTP 401 unauthorized, received HTTP ${response.status} ${JSON.stringify(body)}`);
  }
  console.log(`PASS: ${label} returns HTTP 401 unauthorized`);
}

try {
  await waitForRoute();
  await assertUnauthorized('POST without Authorization', undefined);
  await assertUnauthorized('POST with incorrect Bearer token', 'Bearer deliberately-wrong-ci-token');
  console.log('Review API authentication smoke test passed; no task data was accessed or changed.');
} finally {
  if (server.pid) {
    try {
      if (process.platform === 'win32') server.kill('SIGTERM');
      else process.kill(-server.pid, 'SIGTERM');
    } catch {
      server.kill('SIGTERM');
    }
  }
}

import { randomUUID } from 'crypto';
import { kv, kvConfigured } from '@/lib/kv';

const LOCK_KEY = 'pz:task-store:write-lock';
const LOCK_TTL_SECONDS = 20;
const RELEASE_SCRIPT =
  "if redis.call('GET', KEYS[1]) == ARGV[1] then return redis.call('DEL', KEYS[1]) else return 0 end";

/** Serialize mutations that can affect tasks, claims, or submissions. */
export async function withTaskStoreLock<T>(work: () => Promise<T>): Promise<T> {
  if (!kvConfigured) throw new Error('kv_not_configured');
  const token = randomUUID();
  let acquired = false;
  for (let attempt = 0; attempt < 8; attempt += 1) {
    const result = await kv(['SET', LOCK_KEY, token, 'NX', 'EX', LOCK_TTL_SECONDS]);
    if (result === 'OK') {
      acquired = true;
      break;
    }
    await new Promise((resolve) => setTimeout(resolve, 40 + attempt * 35));
  }
  if (!acquired) throw new Error('task_store_busy');
  try {
    return await work();
  } finally {
    // Compare-and-delete prevents releasing another request's lock.
    await kv(['EVAL', RELEASE_SCRIPT, 1, LOCK_KEY, token]);
  }
}

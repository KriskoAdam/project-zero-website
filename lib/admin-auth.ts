import { createHash, createHmac, timingSafeEqual } from 'crypto';
import { kv, kvConfigured } from '@/lib/kv';

/**
 * Admin authentication for /admin.
 *
 * The password lives ONLY in the ADMIN_PASSWORD environment
 * variable in Vercel (Settings -> Environment Variables).
 * It is never committed to the repository and never sent to
 * the browser. Without it the admin panel is disabled and
 * only shows setup instructions.
 *
 * A successful login sets an httpOnly, signed session cookie
 * (HMAC keyed by a hash of the password, so changing the
 * password invalidates all sessions). Login attempts are
 * rate-limited per IP via KV.
 */

export const ADMIN_COOKIE = 'pz-admin-session';
const SESSION_MS = 7 * 24 * 60 * 60 * 1000; // 7 days
const MAX_ATTEMPTS = 10;
const ATTEMPT_WINDOW_SECONDS = 15 * 60;

export const adminConfigured = Boolean(process.env.ADMIN_PASSWORD);

function passwordHash(): Buffer {
  return createHash('sha256')
    .update(process.env.ADMIN_PASSWORD ?? '')
    .digest();
}

export function checkPassword(candidate: string): boolean {
  if (!adminConfigured || !candidate) return false;
  const given = createHash('sha256').update(candidate).digest();
  return timingSafeEqual(given, passwordHash());
}

function sign(payload: string): string {
  return createHmac('sha256', passwordHash())
    .update(payload)
    .digest('base64url');
}

export function createSessionToken(): string {
  const exp = String(Date.now() + SESSION_MS);
  return `${exp}.${sign(exp)}`;
}

export function verifySessionToken(token: string | undefined): boolean {
  if (!adminConfigured || !token) return false;
  const dot = token.lastIndexOf('.');
  if (dot <= 0) return false;
  const exp = token.slice(0, dot);
  const signature = token.slice(dot + 1);
  if (!/^\d+$/.test(exp) || Number(exp) < Date.now()) return false;
  const expected = Buffer.from(sign(exp));
  const given = Buffer.from(signature);
  return expected.length === given.length && timingSafeEqual(expected, given);
}

export const sessionCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  path: '/',
  maxAge: SESSION_MS / 1000,
};

/** Returns true when this IP may still try to log in. */
export async function loginAllowed(ip: string): Promise<boolean> {
  if (!kvConfigured) return true;
  try {
    const count = Number(
      (await kv(['GET', `pz:admin-login-rate:${ip}`])) ?? 0,
    );
    return count < MAX_ATTEMPTS;
  } catch {
    return true;
  }
}

export async function recordFailedLogin(ip: string): Promise<void> {
  if (!kvConfigured) return;
  try {
    const key = `pz:admin-login-rate:${ip}`;
    const count = Number((await kv(['INCR', key])) ?? 0);
    if (count === 1) await kv(['EXPIRE', key, ATTEMPT_WINDOW_SECONDS]);
  } catch {
    // Rate limiting is best-effort; login itself must keep working.
  }
}

export async function clearFailedLogins(ip: string): Promise<void> {
  if (!kvConfigured) return;
  try {
    await kv(['DEL', `pz:admin-login-rate:${ip}`]);
  } catch {
    // ignore
  }
}

export function clientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  return (forwarded?.split(',')[0] ?? 'unknown').trim().slice(0, 64);
}

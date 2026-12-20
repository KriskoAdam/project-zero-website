import { NextResponse } from 'next/server';
import {
  ADMIN_COOKIE,
  adminConfigured,
  checkPassword,
  clearFailedLogins,
  clientIp,
  createSessionToken,
  loginAllowed,
  recordFailedLogin,
  sessionCookieOptions,
} from '@/lib/admin-auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  if (!adminConfigured) {
    return NextResponse.json({ error: 'not_configured' }, { status: 501 });
  }
  const ip = clientIp(request);
  if (!(await loginAllowed(ip))) {
    return NextResponse.json({ error: 'too_many_attempts' }, { status: 429 });
  }
  let body: { password?: string };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: 'bad_json' }, { status: 400 });
  }
  if (!checkPassword(String(body.password ?? ''))) {
    await recordFailedLogin(ip);
    // Small delay slows down guessing on top of the rate limit.
    await new Promise((resolve) => setTimeout(resolve, 600));
    return NextResponse.json({ error: 'wrong_password' }, { status: 401 });
  }
  await clearFailedLogins(ip);
  const response = NextResponse.json({ ok: true });
  response.cookies.set(ADMIN_COOKIE, createSessionToken(), sessionCookieOptions);
  return response;
}

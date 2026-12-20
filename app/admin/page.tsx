import { cookies } from 'next/headers';
import { AdminLogin, AdminPanel, AdminSetup } from '@/components/AdminPanel';
import {
  ADMIN_COOKIE,
  adminConfigured,
  verifySessionToken,
} from '@/lib/admin-auth';
import { getClaims, getSubmissions, getTasks } from '@/lib/tasks-store';

export const dynamic = 'force-dynamic';

/**
 * /admin — task editor for Adam.
 * Disabled (setup instructions only) until ADMIN_PASSWORD is
 * set in Vercel. Password login, then full task editing with
 * immediate effect on /tasks in all languages (KV-backed).
 */
export default async function AdminPage() {
  if (!adminConfigured) {
    return (
      <main className="admin-main">
        <AdminSetup />
      </main>
    );
  }
  const store = await cookies();
  const loggedIn = verifySessionToken(store.get(ADMIN_COOKIE)?.value);
  if (!loggedIn) {
    return (
      <main className="admin-main">
        <AdminLogin />
      </main>
    );
  }
  const [tasks, claims, submissions] = await Promise.all([
    getTasks(),
    getClaims(),
    getSubmissions(),
  ]);
  return (
    <main className="admin-main">
      <AdminPanel
        initialTasks={tasks}
        initialClaims={claims}
        initialSubmissions={submissions}
      />
    </main>
  );
}

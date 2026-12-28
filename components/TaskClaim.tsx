'use client';

import { useEffect, useState } from 'react';
import { Hand, Lock, Unlock } from 'lucide-react';

export interface TaskClaimLabels {
  free: string;
  taken: string;
  claim: string;
  release: string;
  yourName: string;
}

interface Props {
  taskId: string;
  /** Assignee set in lib/tasks.ts (null = free). */
  initialAssignee: string | null;
  labels: TaskClaimLabels;
}

/**
 * Claim/release a research task.
 * Shared state comes from /api/tasks/claims when Vercel KV (Upstash)
 * env vars are configured; otherwise the claim is kept in this
 * browser only, on top of the assignee set in lib/tasks.ts.
 */
export function TaskClaim({ taskId, initialAssignee, labels }: Props) {
  const [assignee, setAssignee] = useState<string | null>(initialAssignee);
  const [name, setName] = useState('');
  const [mine, setMine] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const savedName = window.localStorage.getItem('pz-member-name') ?? '';
    setName(savedName);
    const localClaim = window.localStorage.getItem(`pz-claim-${taskId}`);
    if (localClaim && !initialAssignee) {
      setAssignee(localClaim);
      setMine(localClaim === savedName);
    }
    fetch('/api/tasks/claims')
      .then((r) => r.json())
      .then((data: { shared?: boolean; claims?: Record<string, string> }) => {
        if (data.shared && data.claims) {
          const shared = taskId in data.claims ? data.claims[taskId] || null : initialAssignee;
          setAssignee(shared);
          setMine(Boolean(shared && shared === savedName));
        }
      })
      .catch(() => undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [taskId]);

  async function claim() {
    const trimmed = name.trim();
    if (!trimmed || busy) return;
    setBusy(true);
    window.localStorage.setItem('pz-member-name', trimmed);
    try {
      const res = await fetch('/api/tasks/claims', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ taskId, name: trimmed, action: 'claim' }),
      });
      const data = (await res.json()) as { shared?: boolean; assignee?: string | null };
      if (data.shared) {
        setAssignee(data.assignee ?? null);
        setMine(data.assignee === trimmed);
        setBusy(false);
        return;
      }
    } catch {
      // fall through to local claim
    }
    window.localStorage.setItem(`pz-claim-${taskId}`, trimmed);
    setAssignee(trimmed);
    setMine(true);
    setBusy(false);
  }

  async function release() {
    const trimmed = name.trim();
    if (busy || !trimmed || !assignee) return;
    if (trimmed !== assignee) {
      window.alert(`Enter your Discord username exactly as claimed: ${assignee}`);
      return;
    }
    if (!window.confirm(`Leave this task? It will become free for someone else. Your uploaded files will not be deleted.`)) return;
    setBusy(true);
    try {
      const res = await fetch('/api/tasks/claims', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ taskId, name: trimmed, assignee, action: 'release' }),
      });
      const data = (await res.json()) as { shared?: boolean; assignee?: string | null };
      if (data.shared) {
        setAssignee(data.assignee ?? null);
        setMine(false);
        setBusy(false);
        return;
      }
    } catch {
      // fall through to local release
    }
    window.localStorage.removeItem(`pz-claim-${taskId}`);
    setAssignee(null);
    setMine(false);
    setBusy(false);
  }

  return (
    <div className={`task-claim${assignee ? ' is-taken' : ' is-free'}`}>
      <span className="task-claim-state">
        {assignee ? <Lock size={14} /> : <Unlock size={14} />}
        {assignee ? `${labels.taken}: ${assignee}` : labels.free}
      </span>
      {!assignee && (
        <span className="task-claim-actions">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={labels.yourName}
            aria-label={labels.yourName}
            maxLength={40}
          />
          <button type="button" onClick={claim} disabled={busy || !name.trim()}>
            <Hand size={14} /> {labels.claim}
          </button>
        </span>
      )}
      {assignee && (
        <span className="task-claim-actions">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={labels.yourName}
            aria-label={labels.yourName}
            maxLength={40}
          />
          <button type="button" className="task-claim-release" onClick={release} disabled={busy || !name.trim()}>
            {labels.release === 'Release' ? 'Leave task' : labels.release}
          </button>
        </span>
      )}
    </div>
  );
}

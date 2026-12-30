'use client';

import { useMemo, useState } from 'react';
import { locales, type Locale } from '@/lib/content';
import type { ResearchTask, TaskIcon } from '@/lib/tasks';
import type { TaskSubmissionInfo } from '@/lib/tasks-store';

const LOCALE_NAMES: Record<Locale, string> = {
  en: 'English',
  sk: 'Slovenčina',
  es: 'Español',
  de: 'Deutsch',
  fr: 'Français',
  pt: 'Português',
  ja: '日本語',
};

const ICONS: { value: TaskIcon; label: string }[] = [
  { value: 'network', label: 'Sieť (network)' },
  { value: 'lock', label: 'Zámok (lock)' },
  { value: 'certificate', label: 'Certifikát (certificate)' },
  { value: 'layers', label: 'Vrstvy (layers)' },
  { value: 'ipc', label: 'Šípky IPC (ipc)' },
  { value: 'nfc', label: 'NFC (nfc)' },
  { value: 'i18n', label: 'Jazyky (i18n)' },
];

export function AdminSetup() {
  return (
    <section className="admin-card admin-narrow">
      <h1>Admin panel — nastavenie</h1>
      <p>
        Admin panel je hotový, ale ešte nie je zapnutý. Chýba heslo, ktoré
        sa nastavuje len v Cloudflare (nikdy nie v kóde ani v chate):
      </p>
      <ol className="admin-steps">
        <li>
          Otvor <strong>dash.cloudflare.com</strong> → Worker{' '}
          <strong>project-zero</strong> → <strong>Settings</strong>{' '}
          → <strong>Variables and Secrets</strong>.
        </li>
        <li>
          Pridaj premennú <code>ADMIN_PASSWORD</code> a ako hodnotu zadaj
          svoje silné heslo. Označ ju ako <strong>Secret</strong>.{' '}
          
        </li>
        <li>
          Ulož a sprav nový deploy, aby sa premenná načítala.
        </li>
        <li>Potom sa sem vráť a prihlás sa tým heslom.</li>
      </ol>
      <p className="admin-muted">
        Kým heslo nie je nastavené, admin nič neumožňuje a úlohy sa
        zobrazujú z pôvodného súboru lib/tasks.ts.
      </p>
    </section>
  );
}

export function AdminLogin() {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      if (res.ok) {
        window.location.reload();
        return;
      }
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      setError(
        data.error === 'too_many_attempts'
          ? 'Príliš veľa pokusov. Skús to znova o 15 minút.'
          : 'Nesprávne heslo.',
      );
    } catch {
      setError('Prihlásenie zlyhalo. Skús to znova.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="admin-card admin-narrow">
      <h1>Admin — prihlásenie</h1>
      <p className="admin-muted">
        Zadaj heslo nastavené v Cloudflare ako ADMIN_PASSWORD.
      </p>
      <form onSubmit={submit} className="admin-form">
        <label>
          Heslo
          <input
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </label>
        {error && <p className="admin-error">{error}</p>}
        <button type="submit" className="admin-btn admin-btn-primary" disabled={busy}>
          {busy ? 'Prihlasujem…' : 'Prihlásiť sa'}
        </button>
      </form>
    </section>
  );
}

interface Props {
  initialTasks: ResearchTask[];
  initialClaims: Record<string, string>;
  initialSubmissions: Record<string, TaskSubmissionInfo>;
}

function emptyTask(number: number): ResearchTask {
  const text = {} as ResearchTask['text'];
  for (const locale of locales) {
    text[locale] = { description: '', checklist: [''] };
  }
  const output = `PHASE8_${String(number).padStart(2, '0')}_REPORT.md`;
  return {
    id: `task-${Date.now().toString(36)}`,
    number: `${number}.0`,
    icon: 'network',
    color: '#38c8f0',
    priority: 'medium',
    phase: 8,
    tags: [],
    status: 'active',
    reviewed: false,
    assignee: null,
    title: 'New Task',
    summary: '',
    output,
    prompt: [
      'TASK: TODO write the exact research question.',
      '',
      'CONTEXT',
      'TODO: what previous reports already proved, with report paths.',
      '',
      'REQUIRED WORK',
      '1. TODO',
      '',
      'DELIVERABLE',
      `Submit one English Markdown report named ${output}.`,
      'Separate confirmed facts, strong inferences and speculation.',
      'Cite exact functions, addresses, offsets and evidence files.',
      'Do not claim a vulnerability or jailbreak without proof.',
    ].join('\n'),
    text,
  };
}

/** Fast client-side mirror of the server rules, with Slovak messages.
 * The server still validates strictly; this only saves a round trip. */
function validateClient(tasks: ResearchTask[]): string[] {
  const errors: string[] = [];
  const ids = new Set<string>();
  const numbers = new Set<string>();
  const outputs = new Set<string>();
  for (const task of tasks) {
    const label = `Úloha ${task.number} (${task.title || 'bez názvu'})`;
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(task.id)) {
      errors.push(`${label}: ID smie mať len malé písmená, čísla a pomlčky.`);
    }
    if (ids.has(task.id)) errors.push(`${label}: duplicitné ID ${task.id}.`);
    ids.add(task.id);
    const number = Number(task.number);
    const numberKey = Number.isInteger(number) ? `${number}.0` : task.number;
    if (!Number.isFinite(number) || number <= 0) {
      errors.push(`${label}: číslo úlohy musí byť kladné číslo.`);
    }
    if (numbers.has(numberKey)) errors.push(`${label}: duplicitné číslo ${numberKey}.`);
    numbers.add(numberKey);
    if (!task.title.trim()) errors.push(`${label}: chýba názov.`);
    if (!task.text.en.description.trim()) {
      errors.push(`${label}: chýba anglický popis (EN).`);
    }
    if (!task.text.en.checklist.some((item) => item.trim())) {
      errors.push(`${label}: anglický checklist (EN) potrebuje aspoň jednu položku.`);
    }
    if (!task.prompt.trim() || task.prompt.includes('TODO')) {
      errors.push(`${label}: prompt je prázdny alebo obsahuje TODO.`);
    }
    if (!/^[A-Za-z0-9][A-Za-z0-9._-]*\.(md|txt|pdf|json|csv)$/.test(task.output)) {
      errors.push(`${label}: output musí byť jeden názov súboru .md/.txt/.pdf/.json/.csv bez medzier a priečinkov.`);
    }
    const outputKey = task.output.toLowerCase();
    if (outputs.has(outputKey)) errors.push(`${label}: duplicitný output ${task.output}.`);
    outputs.add(outputKey);
    if (!Number.isInteger(task.phase) || (task.phase ?? 0) < 1 || (task.phase ?? 0) > 99) {
      errors.push(`${label}: fáza musí byť celé číslo 1–99.`);
    }
  }
  return errors;
}

export function AdminPanel({
  initialTasks,
  initialClaims,
  initialSubmissions,
}: Props) {
  const [tasks, setTasks] = useState<ResearchTask[]>(initialTasks);
  const [claims, setClaims] = useState(initialClaims);
  const [submissions, setSubmissions] = useState(initialSubmissions);
  const [selectedId, setSelectedId] = useState(initialTasks[0]?.id ?? '');
  const [locale, setLocale] = useState<Locale>('sk');
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const task = useMemo(
    () => tasks.find((t) => t.id === selectedId) ?? tasks[0],
    [tasks, selectedId],
  );

  function update(patch: Partial<ResearchTask>) {
    if (!task) return;
    setTasks((prev) =>
      prev.map((t) => (t.id === task.id ? { ...t, ...patch } : t)),
    );
    setDirty(true);
    setMessage('');
  }

  function updateText(patch: Partial<ResearchTask['text'][Locale]>) {
    if (!task) return;
    update({
      text: {
        ...task.text,
        [locale]: { ...task.text[locale], ...patch },
      },
    });
  }

  function addTask() {
    const highest = tasks.reduce(
      (max, t) => Math.max(max, Math.floor(Number(t.number)) || 0),
      0,
    );
    const next = emptyTask(highest + 1);
    setTasks((prev) => [...prev, next]);
    setSelectedId(next.id);
    setDirty(true);
  }

  function deleteTask() {
    if (!task) return;
    if (claims[task.id] || submissions[task.id]) {
      setError('Obsadenú alebo odovzdanú úlohu nemožno zmazať. Najprv zruš obsadenie/odovzdanie.');
      return;
    }
    if (tasks.length <= 1) {
      setError('Poslednú úlohu nemožno zmazať — zoznam nesmie byť prázdny.');
      return;
    }
    if (!window.confirm(`Naozaj zmazať úlohu ${task.number} — ${task.title}?`)) {
      return;
    }
    const rest = tasks.filter((t) => t.id !== task.id);
    setTasks(rest);
    setSelectedId(rest[0]?.id ?? '');
    setDirty(true);
  }

  function moveTask(direction: -1 | 1) {
    if (!task) return;
    const index = tasks.findIndex((t) => t.id === task.id);
    const target = index + direction;
    if (target < 0 || target >= tasks.length) return;
    const next = [...tasks];
    [next[index], next[target]] = [next[target], next[index]];
    setTasks(next);
    setDirty(true);
  }

  async function save() {
    const clientErrors = validateClient(tasks);
    if (clientErrors.length > 0) {
      setError(clientErrors.slice(0, 5).join(' '));
      setMessage('');
      return;
    }
    setBusy(true);
    setError('');
    setMessage('');
    try {
      const res = await fetch('/api/admin/tasks', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tasks }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        tasks?: ResearchTask[];
        error?: string;
        errors?: string[];
      };
      if (!res.ok || !data.tasks) {
        setError(
          data.error === 'invalid_tasks' && data.errors?.length
            ? `Server úlohy odmietol: ${data.errors.slice(0, 5).join('; ')}`
            : 'Uloženie zlyhalo. Skús to znova.',
        );
        return;
      }
      setTasks(data.tasks);
      setDirty(false);
      setMessage('Uložené. Zmeny už platia na /tasks vo všetkých jazykoch.');
    } catch {
      setError('Uloženie zlyhalo. Skús to znova.');
    } finally {
      setBusy(false);
    }
  }

  async function resetToSeed() {
    if (
      !window.confirm(
        'Vrátiť úlohy na pôvodné dáta zo súboru lib/tasks.ts? Všetky úpravy z adminu sa stratia. Claims a odovzdané reporty zostanú.',
      )
    ) {
      return;
    }
    setBusy(true);
    setError('');
    try {
      const res = await fetch('/api/admin/tasks', { method: 'DELETE' });
      const data = (await res.json().catch(() => ({}))) as {
        tasks?: ResearchTask[];
      };
      if (!res.ok || !data.tasks) {
        setError('Reset zlyhal. Skús to znova.');
        return;
      }
      setTasks(data.tasks);
      setSelectedId(data.tasks[0]?.id ?? '');
      setDirty(false);
      setMessage('Úlohy sú vrátené na pôvodné dáta zo súboru.');
    } catch {
      setError('Reset zlyhal. Skús to znova.');
    } finally {
      setBusy(false);
    }
  }

  async function resetState(action: 'reset-claim' | 'reset-submission') {
    if (!task) return;
    setBusy(true);
    setError('');
    try {
      const res = await fetch('/api/admin/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, taskId: task.id }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        claims?: Record<string, string>;
        submissions?: Record<string, TaskSubmissionInfo>;
      };
      if (!res.ok) {
        setError('Reset zlyhal. Skús to znova.');
        return;
      }
      if (data.claims) setClaims(data.claims);
      if (data.submissions) setSubmissions(data.submissions);
      setMessage(
        action === 'reset-claim'
          ? 'Obsadenie úlohy je zrušené, úloha je voľná.'
          : 'Označenie ako hotová je zrušené.',
      );
    } catch {
      setError('Reset zlyhal. Skús to znova.');
    } finally {
      setBusy(false);
    }
  }

  async function logout() {
    await fetch('/api/admin/logout', { method: 'POST' }).catch(() => undefined);
    window.location.reload();
  }

  if (!task) {
    return (
      <section className="admin-card">
        <h1>Admin — úlohy</h1>
        <p>Žiadne úlohy.</p>
        <button type="button" className="admin-btn" onClick={addTask}>
          + Pridať úlohu
        </button>
      </section>
    );
  }

  const claim = claims[task.id];
  const submission = submissions[task.id];
  const checklist = task.text[locale].checklist;

  return (
    <div className="admin-wrap">
      <header className="admin-head">
        <div>
          <h1>Admin — výskumné úlohy</h1>
          <p className="admin-muted">
            Úpravy sa po uložení prejavia okamžite na /tasks vo všetkých
            jazykoch, bez redeployu.
          </p>
        </div>
        <div className="admin-head-actions">
          <a className="admin-btn" href="/sk/tasks" target="_blank" rel="noreferrer">
            Zobraziť /tasks
          </a>
          <button type="button" className="admin-btn" onClick={logout}>
            Odhlásiť sa
          </button>
        </div>
      </header>

      {message && <p className="admin-ok">{message}</p>}
      {error && <p className="admin-error">{error}</p>}

      <div className="admin-layout">
        <aside className="admin-card admin-list">
          <h2>Úlohy ({tasks.length})</h2>
          <ul>
            {tasks.map((t) => (
              <li key={t.id}>
                <button
                  type="button"
                  className={t.id === task.id ? 'is-active' : ''}
                  onClick={() => setSelectedId(t.id)}
                >
                  <span
                    className="admin-dot"
                    style={{ background: t.color }}
                    aria-hidden="true"
                  />
                  <span>
                    {t.number} — {t.title}{t.reviewed ? ' *' : ''}
                    <small>
                      {t.status === 'done' || submissions[t.id]
                        ? 'hotová'
                        : claims[t.id]
                          ? `obsadená: ${claims[t.id]}`
                          : 'voľná'}
                    </small>
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <button type="button" className="admin-btn" onClick={addTask}>
            + Nová úloha
          </button>
        </aside>

        <section className="admin-card admin-editor">
          <div className="admin-editor-head">
            <h2>
              Úloha {task.number} — {task.title}
            </h2>
            <div className="admin-row">
              <button type="button" className="admin-btn" onClick={() => moveTask(-1)}>
                ↑ Hore
              </button>
              <button type="button" className="admin-btn" onClick={() => moveTask(1)}>
                ↓ Dole
              </button>
              <button
                type="button"
                className="admin-btn admin-btn-danger"
                onClick={deleteTask}
              >
                Zmazať úlohu
              </button>
            </div>
          </div>

          <div className="admin-grid">
            <label>
              Číslo úlohy
              <input
                value={task.number}
                onChange={(e) => update({ number: e.target.value })}
              />
            </label>
            <label>
              Názov (anglicky, spoločný pre všetky jazyky)
              <input
                value={task.title}
                onChange={(e) => update({ title: e.target.value })}
              />
            </label>
            <label>
              Priorita
              <select
                value={task.priority}
                onChange={(e) =>
                  update({ priority: e.target.value as ResearchTask['priority'] })
                }
              >
                <option value="high">Vysoká</option>
                <option value="medium">Stredná</option>
                <option value="low">Nízka</option>
              </select>
            </label>
            <label>
              Status
              <select
                value={task.status}
                onChange={(e) =>
                  update({ status: e.target.value as ResearchTask['status'] })
                }
              >
                <option value="active">Aktívna</option>
                <option value="in-progress">Prebieha</option>
                <option value="review">V review</option>
                <option value="done">Hotová</option>
              </select>
            </label>
            <label>
              Skontrolovaná Museom * (reviewed)
              <input
                type="checkbox"
                checked={task.reviewed === true}
                onChange={(e) => update({ reviewed: e.target.checked })}
              />
            </label>
            <label>
              Výstupný súbor (output)
              <input
                value={task.output}
                onChange={(e) => update({ output: e.target.value })}
              />
            </label>
            <label>
              ID úlohy (v URL reports/ a claims; meň opatrne)
              <input
                value={task.id}
                onChange={(e) => {
                  const id = e.target.value;
                  update({ id });
                  setSelectedId(id);
                }}
              />
            </label>
            <label>
              Farba karty
              <span className="admin-color">
                <input
                  type="color"
                  value={task.color}
                  onChange={(e) => update({ color: e.target.value })}
                />
                <input
                  value={task.color}
                  onChange={(e) => update({ color: e.target.value })}
                />
              </span>
            </label>
            <label>
              Ikona
              <select
                value={task.icon}
                onChange={(e) => update({ icon: e.target.value as TaskIcon })}
              >
                {ICONS.map((icon) => (
                  <option key={icon.value} value={icon.value}>
                    {icon.label}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Predvolený riešiteľ (assignee, prázdne = voľná)
              <input
                value={task.assignee ?? ''}
                onChange={(e) => update({ assignee: e.target.value || null })}
                placeholder="Discord username"
              />
            </label>
            <label>
              Fáza (phase)
              <input
                type="number"
                min={1}
                max={99}
                value={task.phase ?? 8}
                onChange={(e) => update({ phase: Number(e.target.value) })}
              />
            </label>
            <label>
              Tagy (oddelené čiarkou)
              <input
                value={(task.tags ?? []).join(', ')}
                onChange={(e) =>
                  update({
                    tags: e.target.value
                      .split(',')
                      .map((tag) => tag.trim())
                      .filter(Boolean),
                  })
                }
                placeholder="WC-01, WebKit"
              />
            </label>
            <label>
              Termín (due, nepovinné)
              <input
                type="date"
                value={task.due ?? ''}
                onChange={(e) => update({ due: e.target.value || undefined })}
              />
            </label>
            <label>
              Zhrnutie (summary, anglicky)
              <input
                value={task.summary ?? ''}
                onChange={(e) => update({ summary: e.target.value })}
              />
            </label>
          </div>

          <div className="admin-state">
            <p>
              <strong>Obsadenie:</strong>{' '}
              {claim ? `obsadená — ${claim}` : 'voľná'}
              {claim && (
                <button
                  type="button"
                  className="admin-btn admin-btn-small"
                  disabled={busy}
                  onClick={() => resetState('reset-claim')}
                >
                  Zrušiť obsadenie
                </button>
              )}
            </p>
            <p>
              <strong>Odovzdaný output:</strong>{' '}
              {submission ? (
                <>
                  {submission.by}
                  {submission.at
                    ? ` · ${new Date(submission.at).toLocaleString('sk')}`
                    : ''}
                  {submission.url && (
                    <>
                      {' · '}
                      <a href={submission.url} target="_blank" rel="noreferrer">
                        GitHub
                      </a>
                    </>
                  )}
                  <button
                    type="button"
                    className="admin-btn admin-btn-small"
                    disabled={busy}
                    onClick={() => resetState('reset-submission')}
                  >
                    Zrušiť označenie hotová
                  </button>
                </>
              ) : (
                'zatiaľ nič'
              )}
            </p>
          </div>

          <h3>Texty podľa jazyka</h3>
          <div className="admin-tabs" role="tablist">
            {locales.map((item) => (
              <button
                key={item}
                type="button"
                role="tab"
                aria-selected={item === locale}
                className={item === locale ? 'is-active' : ''}
                onClick={() => setLocale(item)}
              >
                {item.toUpperCase()} · {LOCALE_NAMES[item]}
              </button>
            ))}
          </div>

          <label className="admin-block">
            Popis ({LOCALE_NAMES[locale]})
            <textarea
              rows={3}
              value={task.text[locale].description}
              onChange={(e) => updateText({ description: e.target.value })}
            />
          </label>

          <div className="admin-block">
            <span className="admin-label">Checklist ({LOCALE_NAMES[locale]})</span>
            {checklist.map((item, index) => (
              <div className="admin-check-row" key={index}>
                <input
                  value={item}
                  onChange={(e) => {
                    const next = [...checklist];
                    next[index] = e.target.value;
                    updateText({ checklist: next });
                  }}
                />
                <button
                  type="button"
                  className="admin-btn admin-btn-small"
                  onClick={() =>
                    updateText({
                      checklist: checklist.filter((_, i) => i !== index),
                    })
                  }
                >
                  Zmazať
                </button>
              </div>
            ))}
            <button
              type="button"
              className="admin-btn admin-btn-small"
              onClick={() => updateText({ checklist: [...checklist, ''] })}
            >
              + Pridať položku
            </button>
          </div>

          <label className="admin-block">
            Codex prompt (celý text, kopíruje sa tlačidlom na /tasks)
            <textarea
              className="admin-prompt"
              rows={18}
              value={task.prompt}
              onChange={(e) => update({ prompt: e.target.value })}
            />
          </label>
        </section>
      </div>

      <footer className="admin-footer">
        <button
          type="button"
          className="admin-btn admin-btn-primary"
          disabled={busy || !dirty}
          onClick={save}
        >
          {busy ? 'Ukladám…' : dirty ? 'Uložiť všetky zmeny' : 'Všetko uložené'}
        </button>
        <button
          type="button"
          className="admin-btn admin-btn-danger"
          disabled={busy}
          onClick={resetToSeed}
        >
          Reset na pôvodné dáta zo súboru
        </button>
        {dirty && <span className="admin-muted">Máš neuložené zmeny.</span>}
      </footer>
    </div>
  );
}

import type { CSSProperties } from 'react';
import {
  ArrowLeftRight,
  BarChart3,
  CheckCircle2,
  Crosshair,
  FileCheck2,
  FileText,
  Flame,
  Info,
  Languages,
  Layers,
  Lock,
  Network,
  Nfc,
  Square,
} from 'lucide-react';
import { SiteHeader } from '@/components/SiteHeader';
import { CopyPromptButton } from '@/components/CopyPromptButton';
import { TaskClaim } from '@/components/TaskClaim';
import { homeLabels, type Locale } from '@/lib/content';
import {
  researchTasks,
  tasksUi,
  type TaskIcon,
} from '@/lib/tasks';
import { siteOrigin } from '@/lib/site';

const icons: Record<TaskIcon, typeof Network> = {
  network: Network,
  lock: Lock,
  certificate: FileCheck2,
  layers: Layers,
  ipc: ArrowLeftRight,
  nfc: Nfc,
  i18n: Languages,
};

export function TasksPage({ locale }: { locale: Locale }) {
  const ui = tasksUi[locale];
  const url = `${siteOrigin}/${locale}/tasks`;
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        name: ui.metaTitle,
        description: ui.metaDescription,
        url,
        inLanguage: locale,
        image: `${siteOrigin}/${locale}/opengraph-image`,
        dateModified: '2026-12-20',
        author: { '@type': 'Organization', name: 'PROJECT ZERO', url: `${siteOrigin}/${locale}` },
        publisher: { '@type': 'Organization', name: 'PROJECT ZERO', url: `${siteOrigin}/${locale}` },
        about: [
          'Nintendo Switch Mariko',
          'software-only jailbreak research',
          'Horizon OS',
          'console security architecture',
        ],
      },
      {
        '@type': 'ItemList',
        name: ui.heading,
        itemListElement: researchTasks.map((task, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: `TASK ${task.number} — ${task.title}`,
          description: task.text[locale].description,
        })),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: homeLabels[locale], item: `${siteOrigin}/${locale}` },
          { '@type': 'ListItem', position: 2, name: ui.heading, item: url },
        ],
      },
    ],
  };

  return (
    <>
      <SiteHeader locale={locale} />
      <main id="content" className="tasks-main">
        <div className="tasks-hero">
          <div className="tasks-brand" aria-hidden="true">
            <span className="tasks-brand-mark"><span /></span>
            <span className="tasks-brand-name">PROJECT <em>ZERO</em></span>
          </div>
          <div className="tasks-hero-text">
            <h1>{ui.heading}</h1>
            <p>{ui.subheading}</p>
          </div>
          <span className="tasks-phase"><span className="tasks-phase-dot" />{ui.phase}</span>
        </div>

        <div className="tasks-grid">
          {researchTasks.map((task) => {
            const Icon = icons[task.icon];
            const text = task.text[locale];
            const done = task.status === 'done';
            return (
              <article
                key={task.id}
                className={`task-card${done ? ' is-done' : ''}`}
                style={{ '--task-color': task.color } as CSSProperties}
              >
                <div className="task-card-top">
                  <span className="task-badge">{ui.task} {task.number}</span>
                  <span className="task-priority">
                    {task.priority === 'high' ? <Flame size={14} /> : <BarChart3 size={14} />}
                    {ui.priority}: {task.priority === 'high' ? ui.high : ui.medium}
                  </span>
                </div>
                <div className="task-head">
                  <span className="task-icon"><Icon size={30} strokeWidth={1.7} /></span>
                  <div>
                    <h2>{task.title}</h2>
                    <p>{text.description}</p>
                  </div>
                </div>
                <span className={`task-status status-${task.status}`}>
                  {done ? <CheckCircle2 size={13} /> : <span className="task-status-dot" />}
                  {ui.status[task.status]}
                </span>
                <ul className="task-checklist">
                  {text.checklist.map((item) => (
                    <li key={item}>
                      {done ? <CheckCircle2 size={15} /> : <Square size={15} />}
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <div className="task-output">
                  <FileText size={15} />
                  <span>{ui.output}: <code>{task.output}</code></span>
                </div>
                <TaskClaim
                  taskId={task.id}
                  initialAssignee={task.assignee}
                  labels={{
                    free: ui.free,
                    taken: ui.taken,
                    claim: ui.claim,
                    release: ui.release,
                    yourName: ui.yourName,
                  }}
                />
                <CopyPromptButton
                  prompt={task.prompt}
                  label={ui.copyPrompt}
                  copiedLabel={ui.copied}
                />
              </article>
            );
          })}
        </div>

        <div className="tasks-bottom">
          <section className="tasks-common">
            <div className="tasks-common-head">
              <span className="tasks-common-icon"><Crosshair size={30} strokeWidth={1.7} /></span>
              <h2>{ui.commonTitle}</h2>
            </div>
            <ul>
              {ui.common.map((item) => (
                <li key={item}><CheckCircle2 size={16} /><span>{item}</span></li>
              ))}
            </ul>
            <div className="tasks-conclusions" aria-hidden="true">
              <span className="conclusion confirmed">CONFIRMED</span>
              <span className="conclusion refuted">REFUTED</span>
              <span className="conclusion unknown">UNKNOWN</span>
            </div>
          </section>
          <aside className="tasks-note">
            <h2><Info size={18} /> {ui.noteTitle}</h2>
            <p>{ui.note}</p>
          </aside>
        </div>
      </main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
    </>
  );
}

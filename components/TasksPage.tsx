import { CheckCircle2, Crosshair, Info } from 'lucide-react';
import { SiteHeader } from '@/components/SiteHeader';
import { TaskCard } from '@/components/TaskCard';
import { homeLabels, type Locale } from '@/lib/content';
import { tasksUi, type ResearchTask } from '@/lib/tasks';
import { siteOrigin } from '@/lib/site';

export function TasksPage({
  locale,
  tasks,
}: {
  locale: Locale;
  tasks: ResearchTask[];
}) {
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
          'authorized defensive security research',
          'Horizon OS',
          'console security architecture',
        ],
      },
      {
        '@type': 'ItemList',
        name: ui.heading,
        itemListElement: tasks.map((task, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: `TASK ${task.number} — ${task.title}`,
          description: (task.text[locale] ?? task.text.en)?.description ?? '',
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
          {tasks.map((task) => (
            <TaskCard key={task.id} task={task} locale={locale} ui={ui} />
          ))}
        </div>

        <div className="tasks-bottom">
          <section className="tasks-common">
            <div className="tasks-common-head">
              <span className="tasks-common-icon"><Crosshair size={30} strokeWidth={1.7} /></span>
              <h2>{ui.commonTitle}</h2>
            </div>
            <ul>
              {             (ui.common ?? []).map((item) => (
                <li key={item}><CheckCircle2 size={16} /><span>{item}</span></li>
              ))}
            </ul>
            <div className="tasks-conclusions" aria-hidden="true">
              <span className="conclusion confirmed">CONFIRMED</span>
              <span className="conclusion refuted">REFUTED</span>
              <span className="conclusion unknown">UNRESOLVED</span>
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

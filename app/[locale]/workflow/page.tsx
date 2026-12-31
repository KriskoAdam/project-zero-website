import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { SiteHeader } from '@/components/SiteHeader';
import { locales, type Locale } from '@/lib/content';
import { siteOrigin } from '@/lib/site';
import { workflowByLocale, workflowLinks } from '@/lib/workflow';

export const dynamicParams = false;
export function generateStaticParams() { return locales.map((locale) => ({ locale })); }

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: value } = await params;
  if (!locales.includes(value as Locale)) return {};
  const locale = value as Locale;
  const c = workflowByLocale[locale];
  const languages = Object.fromEntries(locales.map((item) => [item, `${siteOrigin}/${item}/workflow`]));
  return { title: `${c.title} | PROJECT ZERO`, description: c.lead, alternates: { canonical: `${siteOrigin}/${locale}/workflow`, languages: { ...languages, 'x-default': `${siteOrigin}/en/workflow` } } };
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: value } = await params;
  if (!locales.includes(value as Locale)) notFound();
  const locale = value as Locale;
  const c = workflowByLocale[locale];
  return (<>
    <SiteHeader locale={locale} />
    <main id="content"><article className="section article-wrap">
      <div className="section-kicker">PROJECT ZERO / WORKFLOW</div>
      <h1 className="article-title">{c.title}</h1>
      <p className="section-lead">{c.lead}</p>
      <p>{locales.map((item) => <span key={item}><Link className="text-link" href={`/${item}/workflow`}>{item.toUpperCase()}</Link>{' '}</span>)}</p>
      <div className="article-body">
        {c.steps.map(([h, p], i) => (<section className="article-section" key={h}><div className="section-kicker">{String(i + 1).padStart(2, '0')} / WORKFLOW</div><h2>{h}</h2><p>{p}</p></section>))}
        <section className="article-section"><h2>{c.promptTitle}</h2><pre style={{whiteSpace:'pre-wrap'}}>{c.prompt}</pre></section>
        <section className="article-section"><h2>{c.redTitle}</h2><pre style={{whiteSpace:'pre-wrap'}}>{c.red}</pre></section>
        <section className="article-section"><h2>{c.tools}</h2><ul>{workflowLinks.map(([name, href]) => <li key={href}><a className="text-link" href={href}>{name}</a></li>)}</ul><p>{c.note}</p></section>
      </div>
    </article></main>
  </>);
}

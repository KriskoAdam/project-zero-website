import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { SiteHeader } from '@/components/SiteHeader';
import { locales, type Locale } from '@/lib/content';
import { siteOrigin } from '@/lib/site';
import { workflowByLocale } from '@/lib/workflow';
import { WorkflowGuide, PromptCard, WorkflowStartCard, WorkflowLanguageLinks } from '@/components/WorkflowGuide';

const KICKER: Record<Locale, string> = { en:'Workflow', sk:'Postup', es:'Flujo de trabajo', de:'Arbeitsablauf', fr:'Flux de travail', pt:'Fluxo de trabalho', ja:'ワークフロー' };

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
    <main id="content"><article className="section article-wrap workflow-page">
      <div className="section-kicker">PROJECT ZERO / {KICKER[locale]}</div>
      <h1 className="article-title">{c.title}</h1>
      <p className="section-lead">{c.lead}</p>
      <WorkflowLanguageLinks locale={locale} />
      <WorkflowStartCard locale={locale} />
      <div className="article-body">
        <WorkflowGuide locale={locale} c={c} />
        {c.steps.map(([h, p], i) => (<section className="article-section" key={h}><div className="section-kicker">{String(i + 1).padStart(2, '0')} / {KICKER[locale]}</div><h2>{h}</h2><p>{p}</p></section>))}
        <PromptCard id="prompt-deepseek" title={c.promptTitle} text={c.prompt} locale={locale} />
        <PromptCard id="prompt-redteam" title={c.redTitle} text={c.red} locale={locale} />
      </div>
    </article></main>
  </>);
}

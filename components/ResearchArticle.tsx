import type { ReactNode } from 'react';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { SiteHeader } from '@/components/SiteHeader';
import Link from 'next/link';
import { siteOrigin } from '@/lib/site';
import { homeLabels, type Locale } from '@/lib/content';
import { uiByLocale } from '@/lib/i18n';

type Section = { heading: string; paragraphs: string[]; bullets?: string[] };
type Props = {
  locale: Locale;
  title: string;
  description: string;
  path: string;
  updated: string;
  sections: Section[];
  related?: { title: string; href: string; description: string }[];
  children?: ReactNode;
};

export function ResearchArticle({ locale, title, description, path, updated, sections, related }: Props) {
  const ui = uiByLocale[locale];
  const url = `${siteOrigin}/${locale}/${path}`;
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Article',
        headline: title,
        description,
        mainEntityOfPage: url,
        url,
        dateModified: updated,
        datePublished: '2026-12-19',
        inLanguage: locale,
        image: `${siteOrigin}/${locale}/opengraph-image`,
        author: { '@type': 'Organization', name: 'PROJECT ZERO', url: `${siteOrigin}/${locale}` },
        publisher: { '@type': 'Organization', name: 'PROJECT ZERO', url: `${siteOrigin}/${locale}` },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: homeLabels[locale], item: `${siteOrigin}/${locale}` },
          { '@type': 'ListItem', position: 2, name: title, item: url },
        ],
      },
    ],
  };

  return (
    <>
      <SiteHeader locale={locale} />
      <main id="content">
        <article className="section article-wrap">
          <nav aria-label="Breadcrumb" className="breadcrumb">
            <Link href={`/${locale}`}>{homeLabels[locale]}</Link> / <span>{title}</span>
          </nav>
          <div className="section-kicker">{ui.researchNotesKicker}</div>
          <h1 className="article-title">{title}</h1>
          <p className="section-lead">{description}</p>
          <p className="article-meta">{ui.updatedPrefix} {updated}</p>
          <div className="article-body">
            {sections.map((section, i) => (
              <section className="article-section" key={section.heading}>
                <div className="section-kicker">{String(i + 1).padStart(2, '0')} / RESEARCH</div>
                <h2>{section.heading}</h2>
                {section.paragraphs.map((p, j) => <p key={j}>{p}</p>)}
                {section.bullets && (
                  <ul>
                    {section.bullets.map((item) => <li key={item}>{item}</li>)}
                  </ul>
                )}
              </section>
            ))}
          </div>
          {related?.length ? (
            <section className="article-related">
              <div className="section-kicker">{ui.continueReading}</div>
              <div className="split-cards">
                {related.map((item) => (
                  <article className="info-card" key={item.href}>
                    <h3>{item.title}</h3>
                    <p>{item.description}</p>
                    <Link className="text-link" href={item.href}>
                      {ui.readResearchNote} <ArrowUpRight size={14} />
                    </Link>
                  </article>
                ))}
              </div>
            </section>
          ) : null}
          <p className="article-back">
            <Link className="text-link" href={`/${locale}`}><ArrowLeft size={14} /> {ui.backToProjectZero}</Link>
          </p>
        </article>
      </main>
      <footer className="site-footer">
        <p className="disclaimer">
          {ui.footerDisclaimer}
        </p>
        <div className="copyright">
          <span>© {new Date().getFullYear()} PROJECT ZERO</span>
          <span>{ui.independentResearch}</span>
        </div>
        <div className="footer-wordmark" aria-hidden="true">PROJECT ZERO</div>
      </footer>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
    </>
  );
}

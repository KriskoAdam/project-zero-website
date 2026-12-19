import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import Link from 'next/link';
import { SiteHeader } from '@/components/SiteHeader';
import { homeLabels, type Locale } from '@/lib/content';
import { uiByLocale } from '@/lib/i18n';
import { guideContent, guideNavLabel, guidePages, type GuidePage as GuidePageData } from '@/lib/guide';
import { siteOrigin } from '@/lib/site';

const galleryImages: { src: string; tag: string }[] = [
  { src: '/images/switch-hero.svg', tag: 'MARIKO' },
  { src: '/images/tegra-chip.svg', tag: 'SOC · T210B01' },
  { src: '/images/chip-die.svg', tag: 'SILICON DIE' },
  { src: '/images/exploded-view.svg', tag: 'EXPLODED VIEW' },
  { src: '/images/motherboard.svg', tag: 'MOTHERBOARD' },
  { src: '/images/hardware-blocks.svg', tag: 'BLOCK DIAGRAM' },
  { src: '/images/joycon-internals.svg', tag: 'JOY-CON' },
  { src: '/images/joycon-dock.svg', tag: 'JOY-CON · DOCK' },
  { src: '/images/dock-tv.svg', tag: 'DOCKED' },
  { src: '/images/cooling-system.svg', tag: 'COOLING' },
  { src: '/images/display-panel.svg', tag: 'DISPLAY' },
  { src: '/images/battery-power.svg', tag: 'BATTERY' },
  { src: '/images/wireless-module.svg', tag: 'WIRELESS' },
  { src: '/images/cartridge-microsd.svg', tag: 'MEDIA' },
  { src: '/images/usb-c-port.svg', tag: 'USB-C' },
  { src: '/images/boot-chain.svg', tag: 'BOOT CHAIN' },
  { src: '/images/os-layers.svg', tag: 'HORIZON OS' },
  { src: '/images/service-map.svg', tag: 'SERVICES' },
  { src: '/images/sandbox.svg', tag: 'SANDBOX' },
  { src: '/images/update-flow.svg', tag: 'UPDATES' },
  { src: '/images/firmware-timeline.svg', tag: 'FIRMWARE' },
];

export function GuidePage({ page, locale }: { page: GuidePageData; locale: Locale }) {
  const c = guideContent(page, locale);
  const url = `${siteOrigin}/${locale}/${page.slug}`;
  const homeLabel = homeLabels[locale];
  const ui = uiByLocale[locale];
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Article',
        headline: c.title,
        description: c.intro,
        mainEntityOfPage: url,
        url,
        inLanguage: locale,
        image: `${siteOrigin}/${locale}/opengraph-image`,
        dateModified: '2026-12-19',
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
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: homeLabel, item: `${siteOrigin}/${locale}` },
          { '@type': 'ListItem', position: 2, name: c.title, item: url },
        ],
      },
    ],
  };
  const others = guidePages.filter((item) => item.slug !== page.slug);

  return (
    <>
      <SiteHeader locale={locale} />
      <main id="content" tabIndex={-1}>
        <article className="section article-wrap guide-wrap">
          <nav aria-label="Breadcrumb" className="breadcrumb">
            <Link href={`/${locale}`}>{homeLabel}</Link> / <span>{guideNavLabel(page, locale)}</span>
          </nav>
          <div className="section-kicker">{c.kicker}</div>
          <h1 className="article-title">{c.title}</h1>
          <p className="section-lead">{c.intro}</p>

          <div className="guide-facts" role="table" aria-label={c.title}>
            {c.facts.map(([key, value]) => (
              <div className="guide-fact" key={key}>
                <span>{key}</span>
                <b>{value}</b>
              </div>
            ))}
          </div>

          <nav className="guide-tabs" aria-label="Guide pages">
            {guidePages.map((item) => (
              <Link
                key={item.slug}
                href={`/${locale}/${item.slug}`}
                className={item.slug === page.slug ? 'guide-tab is-active' : 'guide-tab'}
                aria-current={item.slug === page.slug ? 'page' : undefined}
              >
                {guideNavLabel(item, locale)}
              </Link>
            ))}
          </nav>

          <div className="article-body guide-body">
            {c.sections.map((section, i) => (
              <section className="article-section" key={section.heading}>
                <div className="section-kicker">{String(i + 1).padStart(2, '0')} / {guideNavLabel(page, locale).toUpperCase()}</div>
                <h2>{section.heading}</h2>
                {section.paragraphs.map((p, j) => (
                  <p key={j}>{p}</p>
                ))}
                {section.bullets && (
                  <ul>
                    {section.bullets.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                )}
                {section.image && (
                  <figure className="guide-figure">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={section.image.src} alt={section.image.alt} width={1280} height={720} loading="lazy" />
                    <figcaption>
                      <span className="gallery-tag">{section.image.tag}</span>
                      <span>{section.image.caption}</span>
                    </figcaption>
                  </figure>
                )}
              </section>
            ))}
          </div>

          {page.slug === 'gallery' && (
            <div className="gallery-grid guide-gallery">
              {galleryImages.map((image, imageIndex) => (
                <figure className="gallery-card wide" key={image.src}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={image.src}
                    alt={ui.galleryCaptions[imageIndex]}
                    width={1280}
                    height={720}
                    loading="lazy"
                  />
                  <figcaption>
                    <span className="gallery-tag">{image.tag}</span>
                    <b>{ui.galleryCaptions[imageIndex]}</b>
                  </figcaption>
                </figure>
              ))}
            </div>
          )}

          <section className="article-related">
            <div className="section-kicker">{ui.continueGuide}</div>
            <div className="split-cards three">
              {others.slice(0, 6).map((item) => {
                const other = guideContent(item, locale);
                return (
                  <article className="info-card" key={item.slug}>
                    <h3>{other.title}</h3>
                    <p>{other.intro}</p>
                    <Link className="text-link" href={`/${locale}/${item.slug}`}>
                      {guideNavLabel(item, locale)} <ArrowUpRight size={14} />
                    </Link>
                  </article>
                );
              })}
            </div>
          </section>
          <p className="article-back">
            <Link className="text-link" href={`/${locale}`}>
              <ArrowLeft size={14} /> {ui.backToProjectZero}
            </Link>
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

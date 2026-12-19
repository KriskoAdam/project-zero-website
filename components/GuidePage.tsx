import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import Link from 'next/link';
import { SiteHeader } from '@/components/SiteHeader';
import type { Locale } from '@/lib/content';
import { guideContent, guideNavLabel, guidePages, type GuidePage as GuidePageData } from '@/lib/guide';
import { siteOrigin } from '@/lib/site';

const galleryImages: { src: string; tag: string; en: string; sk: string }[] = [
  { src: '/images/switch-hero.svg', tag: 'MARIKO', en: 'The Mariko console', sk: 'Mariko konzola' },
  { src: '/images/tegra-chip.svg', tag: 'SOC · T210B01', en: 'NVIDIA Tegra X1 chip', sk: 'Čip NVIDIA Tegra X1' },
  { src: '/images/chip-die.svg', tag: 'SILICON DIE', en: 'Inside the silicon', sk: 'Rez čipom' },
  { src: '/images/exploded-view.svg', tag: 'EXPLODED VIEW', en: 'Console layer by layer', sk: 'Konzola vrstvu po vrstve' },
  { src: '/images/motherboard.svg', tag: 'MOTHERBOARD', en: 'Motherboard map', sk: 'Mapa základnej dosky' },
  { src: '/images/hardware-blocks.svg', tag: 'BLOCK DIAGRAM', en: 'Hardware block diagram', sk: 'Bloková schéma hardvéru' },
  { src: '/images/joycon-internals.svg', tag: 'JOY-CON', en: 'Inside a Joy-Con', sk: 'Vnútri Joy-Conu' },
  { src: '/images/joycon-dock.svg', tag: 'JOY-CON · DOCK', en: 'Three ways to play', sk: 'Tri režimy hrania' },
  { src: '/images/dock-tv.svg', tag: 'DOCKED', en: 'Docked to a TV', sk: 'Dock a TV' },
  { src: '/images/cooling-system.svg', tag: 'COOLING', en: 'Heat pipes and fan', sk: 'Heatpipe a ventilátor' },
  { src: '/images/display-panel.svg', tag: 'DISPLAY', en: 'Display layers', sk: 'Vrstvy displeja' },
  { src: '/images/battery-power.svg', tag: 'BATTERY', en: 'Battery and power circuitry', sk: 'Batéria a napájacie obvody' },
  { src: '/images/wireless-module.svg', tag: 'WIRELESS', en: 'Wi-Fi / Bluetooth module', sk: 'Wi-Fi / Bluetooth modul' },
  { src: '/images/cartridge-microsd.svg', tag: 'MEDIA', en: 'Game card and microSD', sk: 'Herná karta a microSD' },
  { src: '/images/usb-c-port.svg', tag: 'USB-C', en: 'USB-C and dock contacts', sk: 'USB-C a dokovacie kontakty' },
  { src: '/images/boot-chain.svg', tag: 'BOOT CHAIN', en: 'Chain of trust diagram', sk: 'Diagram reťaze dôvery' },
  { src: '/images/os-layers.svg', tag: 'HORIZON OS', en: 'Operating system layers', sk: 'Vrstvy operačného systému' },
  { src: '/images/service-map.svg', tag: 'SERVICES', en: 'System service map', sk: 'Mapa systémových služieb' },
  { src: '/images/sandbox.svg', tag: 'SANDBOX', en: 'Title sandbox model', sk: 'Model sandboxu titulu' },
  { src: '/images/update-flow.svg', tag: 'UPDATES', en: 'Firmware update flow', sk: 'Tok aktualizácie firmvéru' },
  { src: '/images/firmware-timeline.svg', tag: 'FIRMWARE', en: 'Firmware timeline', sk: 'Časová os firmvéru' },
];

export function GuidePage({ page, locale }: { page: GuidePageData; locale: Locale }) {
  const c = guideContent(page, locale);
  const url = `${siteOrigin}/${locale}/${page.slug}`;
  const homeLabel = locale === 'sk' ? 'Domov' : 'Home';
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
              {galleryImages.map((image) => (
                <figure className="gallery-card wide" key={image.src}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={image.src}
                    alt={locale === 'sk' ? image.sk : image.en}
                    width={1280}
                    height={720}
                    loading="lazy"
                  />
                  <figcaption>
                    <span className="gallery-tag">{image.tag}</span>
                    <b>{locale === 'sk' ? image.sk : image.en}</b>
                  </figcaption>
                </figure>
              ))}
            </div>
          )}

          <section className="article-related">
            <div className="section-kicker">{locale === 'sk' ? 'POKRAČUJTE V SPRIEVODCOVI' : 'CONTINUE THE GUIDE'}</div>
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
              <ArrowLeft size={14} /> {locale === 'sk' ? 'Späť na PROJECT ZERO' : 'Back to PROJECT ZERO'}
            </Link>
          </p>
        </article>
      </main>
      <footer className="site-footer">
        <p className="disclaimer">
          {locale === 'sk'
            ? 'PROJECT ZERO je nezávislý výskumný projekt zameraný na čisto softvérový jailbreak pre Nintendo Switch Mariko — bez modchipu, bez spájkovania, bez otvárania konzoly.'
            : 'PROJECT ZERO is an independent research project focused on a software-only jailbreak for Nintendo Switch Mariko — no modchip, no soldering, no opening the console.'}
        </p>
        <div className="copyright">
          <span>© {new Date().getFullYear()} PROJECT ZERO</span>
          <span>{locale === 'sk' ? 'Nezávislý bezpečnostný výskum' : 'Independent security research'}</span>
        </div>
        <div className="footer-wordmark" aria-hidden="true">PROJECT ZERO</div>
      </footer>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
    </>
  );
}

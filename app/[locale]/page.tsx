import {
  ArrowUpRight,
  Binary,
  BookOpenCheck,
  BrainCircuit,
  Check,
  CreditCard,
  GitBranch,
  Github,
  HeartHandshake,
  Users,
} from 'lucide-react';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { SiteHeader } from '@/components/SiteHeader';
import { getContent, locales, type Locale } from '@/lib/content';
import { supportCopy } from '@/lib/support';
import { siteOrigin } from '@/lib/site';
import { Switch3D } from '@/components/Switch3D';
import { guideContent, guideNavLabel, guidePages } from '@/lib/guide';
import { aiChipsByLocale, ariaByLocale, marqueeByLocale, uiByLocale } from '@/lib/i18n';

const icons = [Binary, GitBranch, BrainCircuit, Users, BookOpenCheck];

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: value } = await params;
  if (!locales.includes(value as Locale)) notFound();
  const locale = value as Locale;
  const c = getContent(locale);
  const support = supportCopy[locale];
  const ui = uiByLocale[locale];
  const home = ui.home;
  const heroTitles: Record<string, [string, string, string]> = {
    en: ['Building a ', 'software-only jailbreak', ' for Nintendo Switch Mariko — no modchip.'],
    sk: ['Vyvíjame ', 'čisto softvérový jailbreak', ' pre Nintendo Switch Mariko — bez modchipu.'],
    es: ['Desarrollando un ', 'jailbreak solo por software', ' para Nintendo Switch Mariko — sin modchip.'],
    de: ['Wir entwickeln einen ', 'reinen Software-Jailbreak', ' für Nintendo Switch Mariko — ohne Modchip.'],
    fr: ['Nous développons un ', 'jailbreak 100 % logiciel', ' pour Nintendo Switch Mariko — sans modchip.'],
    pt: ['A desenvolver um ', 'jailbreak só por software', ' para a Nintendo Switch Mariko — sem modchip.'],
    ja: ['Nintendo Switch Mariko 向け', 'ソフトウェアのみのジェイルブレイク', 'を開発中 — modchip 不要。'],
  };
  const heroTitle = heroTitles[locale] ?? heroTitles.en;
  const heroMission: Record<string, string[]> = {
    en: ['Software-only', 'No modchip', 'No soldering', 'Console stays closed'],
    sk: ['Čisto softvérovo', 'Bez modchipu', 'Bez spájkovania', 'Konzola zostáva zatvorená'],
    es: ['Solo software', 'Sin modchip', 'Sin soldar', 'La consola no se abre'],
    de: ['Nur Software', 'Ohne Modchip', 'Ohne Löten', 'Konsole bleibt geschlossen'],
    fr: ['100 % logiciel', 'Sans modchip', 'Sans soudure', 'Console fermée'],
    pt: ['Só software', 'Sem modchip', 'Sem soldar', 'Consola fechada'],
    ja: ['ソフトウェアのみ', 'modchip 不要', 'はんだ付け不要', '本体は開けない'],
  };
  const discord = 'https://discord.gg/VW7K2w3Dk';
  const github = 'https://github.com/KriskoAdam/project-zero-switch-mariko';
  const organizationId = `${siteOrigin}/#organization`;
  const founderId = `${siteOrigin}/#adam-krisko`;
  const researcherId = `${siteOrigin}/#valtranx`;
  const researcher2Id = `${siteOrigin}/#ciberd3lincu3nt3`;
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${siteOrigin}/#website`,
        name: 'PROJECT ZERO',
        url: `${siteOrigin}/${locale}`,
        description: c.intro,
        inLanguage: locale,
        publisher: { '@id': organizationId },
      },
      {
        '@type': 'Organization',
        '@id': organizationId,
        name: 'PROJECT ZERO',
        url: `${siteOrigin}/${locale}`,
        description: c.about,
        sameAs: [github, discord],
        founder: { '@id': founderId },
        member: [{ '@id': researcherId }, { '@id': researcher2Id }],
      },
      {
        '@type': 'Person',
        '@id': founderId,
        name: 'Adam Kriško',
        jobTitle: c.founder,
        description: c.founderBio,
        url: `${siteOrigin}/${locale}#adam-krisko`,
        memberOf: { '@id': organizationId },
        knowsAbout: [
          'Nintendo Switch Mariko security research',
          'independent security research',
          'community-led research',
        ],
      },
      {
        '@type': 'Person',
        '@id': researcherId,
        name: 'Valtranx',
        jobTitle: c.coreRole,
        description: c.independentSecurityResearcher,
        url: `${siteOrigin}/${locale}#valtranx`,
        memberOf: { '@id': organizationId },
        knowsAbout: [
          'Nintendo Switch Mariko security research',
          'reverse engineering',
          'independent security research',
        ],
      },
      {
        '@type': 'Person',
        '@id': researcher2Id,
        name: 'ciberd3lincu3nt3',
        jobTitle: c.coreRole,
        description: c.independentSecurityResearcher,
        url: `${siteOrigin}/${locale}#ciberd3lincu3nt3`,
        memberOf: { '@id': organizationId },
        knowsAbout: [
          'Nintendo Switch Mariko security research',
          'reverse engineering',
          'independent security research',
        ],
      },
      {
        '@type': 'FAQPage',
        inLanguage: locale,
        mainEntity: c.faqs.map(([q, a]) => ({
          '@type': 'Question',
          name: q,
          acceptedAnswer: { '@type': 'Answer', text: a },
        })),
      },
    ],
  };

  const stats: [string, string][] = [
    [String(locales.length), 'Languages'],
    [String(c.methods.length), 'Research methods'],
    [String(c.goals.length), 'Mission goals'],
    ['100%', 'Independent'],
  ];

  return (
    <>
      <SiteHeader locale={locale} />
      <main id="content" tabIndex={-1}>
        {/* ---------- Hero: centered statement + console stage ---------- */}
        <section className="hero hero-centered" id="home">
          <div className="hero-copy">
            <div className="eyebrow">{c.eyebrow}</div>
            <h1>
              {heroTitle[0]}
              <em>{heroTitle[1]}</em>
              {heroTitle[2]}
            </h1>
            <p>{c.intro}</p>
            <div className="hero-ctas">
              <a className="button button-primary" href={discord} target="_blank" rel="noreferrer">
                {c.join}
                <ArrowUpRight size={16} />
              </a>
              <a className="button button-secondary" href={github} target="_blank" rel="noreferrer">
                {c.github}
                <ArrowUpRight size={16} />
              </a>
            </div>
            <p className="hero-note">{c.note}</p>
            <div className="hero-mission">
              {(heroMission[locale] ?? heroMission.en).map((item) => (
                <span key={item}><b>◆</b> {item}</span>
              ))}
            </div>
          </div>
          <div className="hero-stage">
            <div className="visual switch-visual">
              <div className="model-glow model-glow-blue" />
              <div className="model-glow model-glow-red" />
              <Switch3D alt={home.altSwitch} />
            </div>
            <div className="hero-stage-fade" aria-hidden="true" />
          </div>
        </section>

        {/* ---------- Marquee ---------- */}
        <div className="marquee" aria-hidden="true">
          <div className="marquee-track">
            {[...marqueeByLocale[locale], ...marqueeByLocale[locale]].map((item, i) => (
              <span key={i}>{item}</span>
            ))}
          </div>
        </div>

        {/* ---------- About + stats ---------- */}
        <section className="section" id="about">
          <div className="section-head">
            <span className="ghost-num" aria-hidden="true">01</span>
            <div className="section-kicker">01 / {c.aboutNav}</div>
            <h2>{c.aboutTitle}</h2>
            <p className="section-lead">{c.about}</p>
          </div>
          <div className="stat-band">
            {stats.map(([value, label]) => (
              <div className="stat-cell" key={label}>
                <div className="stat-value">{value}</div>
                <div className="stat-label">{label}</div>
              </div>
            ))}
          </div>
        </section>

        {/* ---------- Mission ---------- */}
        <section className="section mission-section" id="mission">
          <div className="mission-layout">
            <div>
              <div className="section-kicker">02 / {c.missionNav}</div>
              <h2>{c.missionTitle}</h2>
              <p className="section-lead">{c.mission}</p>
            </div>
            <div className="goal-rows">
              {c.goals.map((goal, i) => (
                <div className="goal-row" key={goal}>
                  <span className="goal-check">
                    <Check size={15} strokeWidth={3} />
                  </span>
                  {goal}
                  <span className="goal-num">0{i + 1}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- Research methods: bento grid ---------- */}
        <section className="section" id="research">
          <div className="section-head center">
            <span className="ghost-num" aria-hidden="true">03</span>
            <div className="section-kicker">03 / {c.researchNav}</div>
            <h2>{c.researchTitle}</h2>
            <p className="section-lead">{c.researchIntro}</p>
          </div>
          <div className="bento">
            {c.methods.map(([title, description], i) => {
              const Icon = icons[i];
              return (
                <article className="method-card" key={title}>
                  <span className="method-num">/ 0{i + 1}</span>
                  <span className="method-icon">
                    <Icon size={19} />
                  </span>
                  <h3>{title}</h3>
                  <p>{description}</p>
                </article>
              );
            })}
          </div>
        </section>


        {/* ---------- Hardware gallery ---------- */}
        <section className="section" id="hardware">
          <div className="section-head center">
            <span className="ghost-num" aria-hidden="true">HW</span>
            <div className="section-kicker">{home.hwKicker}</div>
            <h2>{home.hwTitle}</h2>
            <p className="section-lead">
              {home.hwLead}
            </p>
          </div>
          <div className="gallery-grid">
            <figure className="gallery-card">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/tegra-chip.svg" alt={home.altTegra} width={900} height={900} loading="lazy" />
              <figcaption>
                <span className="gallery-tag">SOC · T210B01</span>
                <b>NVIDIA Tegra X1</b>
                <span>{home.tegraCaption}</span>
              </figcaption>
            </figure>
            <figure className="gallery-card">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/chip-die.svg" alt={home.altSilicon} width={900} height={900} loading="lazy" />
              <figcaption>
                <span className="gallery-tag">SILICON DIE</span>
                <b>{home.siliconTitle}</b>
                <span>{home.siliconCaption}</span>
              </figcaption>
            </figure>
            <figure className="gallery-card">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/joycon-dock.svg" alt={home.altJoycon} width={1200} height={675} loading="lazy" />
              <figcaption>
                <span className="gallery-tag">JOY-CON · DOCK</span>
                <b>{home.threeModesTitle}</b>
                <span>{home.threeModesCaption}</span>
              </figcaption>
            </figure>
            <figure className="gallery-card wide">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/exploded-view.svg" alt={home.altExploded} width={1280} height={720} loading="lazy" />
              <figcaption>
                <span className="gallery-tag">EXPLODED VIEW</span>
                <b>{home.explodedTitle}</b>
                <span>{home.explodedCaption}</span>
              </figcaption>
            </figure>
            <figure className="gallery-card wide">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/motherboard.svg" alt={home.altMotherboard} width={1200} height={675} loading="lazy" />
              <figcaption>
                <span className="gallery-tag">MOTHERBOARD MAP</span>
                <b>{home.motherboardTitle}</b>
                <span>{home.motherboardCaption}</span>
              </figcaption>
            </figure>
            <figure className="gallery-card wide">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/firmware-timeline.svg" alt={home.altTimeline} width={1200} height={675} loading="lazy" />
              <figcaption>
                <span className="gallery-tag">HORIZON OS</span>
                <b>{home.timelineTitle}</b>
                <span>{home.timelineCaption}</span>
              </figcaption>
            </figure>
            <figure className="gallery-card wide">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/switch-hero.svg" alt={home.altSwitch} width={1280} height={720} loading="lazy" />
              <figcaption>
                <span className="gallery-tag">MARIKO · HAC-001(-01)</span>
                <b>Nintendo Switch</b>
                <span>{home.switchCaption}</span>
              </figcaption>
            </figure>
          </div>
        </section>

        {/* ---------- People ---------- */}
        <section className="section" id="people">
          <div className="section-head">
            <span className="ghost-num" aria-hidden="true">04</span>
            <div className="section-kicker">04 / {c.peopleTitle}</div>
            <h2>{c.peopleTitle}</h2>
          </div>
          <div className="people-layout">
            <div className="profile-stack">
              <article className="profile-card" id="adam-krisko">
                <span className="profile-monogram" aria-hidden="true">AK</span>
                <h3>Adam Kriško</h3>
                <p>{c.founder}</p>
              </article>
              <article className="profile-card" id="valtranx">
                <span className="profile-monogram" aria-hidden="true">V</span>
                <h3>Valtranx</h3>
                <p>{c.coreRole}</p>
                <p className="profile-detail">{c.independentSecurityResearcher}</p>
              </article>
              <article className="profile-card" id="ciberd3lincu3nt3">
                <span className="profile-monogram" aria-hidden="true">C</span>
                <h3>ciberd3lincu3nt3</h3>
                <p>{c.coreRole}</p>
                <p className="profile-detail">{c.independentSecurityResearcher}</p>
              </article>
              <article className="profile-card" id="alfredo36101">
                <span className="profile-monogram" aria-hidden="true">A</span>
                <h3>𝓐𝓵𝓯𝓻𝓮𝓭𝓸 &lt;/3</h3>
                <p>{c.coreRole}</p>
                <p className="profile-detail">@alfredo36101</p>
              </article>
              <article className="profile-card" id="arumarine">
                <span className="profile-monogram" aria-hidden="true">A</span>
                <h3>arumarine</h3>
                <p>{c.coreRole}</p>
                <p className="profile-detail">@arumarine_.</p>
              </article>
              <article className="profile-card" id="cibersecurit">
                <span className="profile-monogram" aria-hidden="true">C</span>
                <h3>cibersecurity</h3>
                <p>{c.coreRole}</p>
                <p className="profile-detail">@cibersecurit</p>
              </article>
              <article className="profile-card" id="ps1c0-t1c0">
                <span className="profile-monogram" aria-hidden="true">D</span>
                <h3>Dxni (Buho's Version) 夜</h3>
                <p>{c.coreRole}</p>
                <p className="profile-detail">@ps1c0_t1c0</p>
              </article>
              <article className="profile-card" id="ian-bs">
                <span className="profile-monogram" aria-hidden="true">I</span>
                <h3>Ian_04</h3>
                <p>{c.coreRole}</p>
                <p className="profile-detail">@ian_bs</p>
              </article>
              <article className="profile-card" id="jixovin">
                <span className="profile-monogram" aria-hidden="true">J</span>
                <h3>Johnny</h3>
                <p>{c.coreRole}</p>
                <p className="profile-detail">@jixovin</p>
              </article>
              <article className="profile-card" id="muse">
                <span className="profile-monogram" aria-hidden="true">M</span>
                <h3>Muse</h3>
                <p>{c.coreRole}</p>
                <p className="profile-detail">@Muse · AI assistant</p>
              </article>
              <article className="profile-card" id="rubent6108">
                <span className="profile-monogram" aria-hidden="true">R</span>
                <h3>Ruben T</h3>
                <p>{c.coreRole}</p>
                <p className="profile-detail">@rubent6108</p>
              </article>
              <article className="profile-card" id="silvia-sil-waldi">
                <span className="profile-monogram" aria-hidden="true">S</span>
                <h3>Silvia Sil Waldi</h3>
                <p>{c.coreRole}</p>
                <p className="profile-detail">@silvia_silvy_sil</p>
              </article>
              <article className="profile-card" id="simpled">
                <span className="profile-monogram" aria-hidden="true">S</span>
                <h3>simpled</h3>
                <p>{c.coreRole}</p>
                <p className="profile-detail">@.simpled</p>
              </article>
              <article className="profile-card" id="zarko-vii">
                <span className="profile-monogram" aria-hidden="true">Z</span>
                <h3>Zarko_VII</h3>
                <p>{c.coreRole}</p>
                <p className="profile-detail">@zarko_vii</p>
              </article>
            </div>
            <div className="people-copy">
              <p>{c.founderBio}</p>
              <div className="community-band">
                <h3>{c.communityTitle}</h3>
                <p>{c.community}</p>
              </div>
            </div>
          </div>
        </section>

        {/* ---------- AI ---------- */}
        <section className="section" id="ai">
          <div className="ai-layout">
            <div
              className="ai-visual"
              role="img"
              aria-label={ariaByLocale[locale].aiVisual}
            >
              <div className="ai-tags">
                {aiChipsByLocale[locale].map((chip) => (
                  <span key={chip}>{chip}</span>
                ))}
              </div>
              <div className="ai-orb">
                <BrainCircuit />
              </div>
            </div>
            <div className="ai-copy">
              <div className="section-kicker">05 / AI · HUMAN-LED</div>
              <h2>{c.aiTitle}</h2>
              <p>{c.ai}</p>
              <div className="ai-callout">{c.methods[2][1]}</div>
            </div>
          </div>
        </section>

        {/* ---------- Join: full-width CTA banner ---------- */}
        <section className="section join-section" id="join">
          <div className="cta-banner">
            <div className="section-kicker">06 / {c.joinNav}</div>
            <h2>{c.joinTitle}</h2>
            <p className="section-lead">{c.joinBody}</p>
            <div className="skill-list">
              {c.skills.map((skill) => (
                <span className="skill" key={skill}>{skill}</span>
              ))}
            </div>
            <div className="hero-ctas">
              <a className="button button-primary" href={discord} target="_blank" rel="noreferrer">
                {c.openDiscord}
                <ArrowUpRight size={15} />
              </a>
              <a className="button button-secondary" href={github} target="_blank" rel="noreferrer">
                {c.openGithub}
                <ArrowUpRight size={15} />
              </a>
            </div>
            <div>
              <span className="cta-status">
                <i className="status-dot" />
                {c.status}: {c.statusText}
              </span>
            </div>
          </div>
        </section>

        {/* ---------- Community ---------- */}
        <section className="section" id="community">
          <div className="section-head">
            <span className="ghost-num" aria-hidden="true">07</span>
            <div className="section-kicker">07 / {c.communityTitle}</div>
            <h2>{c.communityTitle}</h2>
          </div>
          <div className="split-cards">
            <article className="info-card">
              <Users className="info-card-icon" size={22} />
              <h3>{c.discordTitle}</h3>
              <p>{c.discordBody}</p>
              <a className="text-link" href={discord} target="_blank" rel="noreferrer">
                {c.openDiscord}
                <ArrowUpRight size={14} />
              </a>
            </article>
            <article className="info-card">
              <Github className="info-card-icon" size={22} />
              <h3>{c.githubTitle}</h3>
              <p>{c.githubBody}</p>
              <a className="text-link" href={github} target="_blank" rel="noreferrer">
                {c.openGithub}
                <ArrowUpRight size={14} />
              </a>
            </article>
          </div>
        </section>

        {/* ---------- Support ---------- */}
        <section className="section" id="support">
          <div className="section-head">
            <span className="ghost-num" aria-hidden="true">08</span>
            <div className="section-kicker">08 / {support.kicker}</div>
            <h2>{support.title}</h2>
            <p className="section-lead">{support.intro}</p>
          </div>
          <p className="about-copy">{support.details}</p>
          <div className="split-cards">
            <article className="info-card">
              <CreditCard className="info-card-icon" size={22} />
              <h3>PayPal</h3>
              <p>{support.paypal}</p>
              <a
                className="button button-primary"
                href="https://www.paypal.me/AdamKr1sko"
                target="_blank"
                rel="noreferrer"
              >
                {support.paypalButton}
                <ArrowUpRight size={14} />
              </a>
            </article>
            <article className="info-card">
              <HeartHandshake className="info-card-icon" size={22} />
              <h3>Revolut</h3>
              <p>{support.revolut}</p>
              <a
                className="button button-secondary"
                href="https://revolut.me/adamdereck"
                target="_blank"
                rel="noreferrer"
              >
                {support.revolutButton}
                <ArrowUpRight size={14} />
              </a>
            </article>
          </div>
          <p className="section-lead support-note">{support.note}</p>
        </section>

        {/* ---------- Research library ---------- */}
        <section className="section" id="research-library">
          <div className="section-head">
            <div className="section-kicker">{home.researchKicker}</div>
            <h2>{home.researchTitle}</h2>
            <p className="section-lead">
              {home.researchLead}
            </p>
          </div>
          <div className="split-cards three">
            <article className="info-card">
              <h3>{home.card1Title}</h3>
              <p>{home.card1Text}</p>
              <Link className="text-link" href={`/${locale}/research`}>
                {home.card1Link} <ArrowUpRight size={14} />
              </Link>
            </article>
            <article className="info-card">
              <h3>{home.card2Title}</h3>
              <p>{home.card2Text}</p>
              <Link className="text-link" href={`/${locale}/mariko-security`}>
                {home.card2Link} <ArrowUpRight size={14} />
              </Link>
            </article>
            <article className="info-card">
              <h3>{home.card3Title}</h3>
              <p>{home.card3Text}</p>
              <Link className="text-link" href={`/${locale}/firmware-analysis`}>
                {home.card3Link} <ArrowUpRight size={14} />
              </Link>
            </article>
          </div>
        </section>

        {/* ---------- Guide: understand the whole system ---------- */}
        <section className="section" id="guide">
          <div className="section-head center">
            <span className="ghost-num" aria-hidden="true">GZ</span>
            <div className="section-kicker">GUIDE / {home.guideKickerSuffix}</div>
            <h2>{home.guideTitle}</h2>
            <p className="section-lead">
              {home.guideLead}
            </p>
          </div>
          <div className="guide-cards">
            {guidePages.map((page) => {
              const guide = guideContent(page, locale);
              return (
                <article className="info-card" key={page.slug}>
                  <span className="gallery-tag">{guide.kicker}</span>
                  <h3>{guide.title}</h3>
                  <p>{guide.intro}</p>
                  <Link className="text-link" href={`/${locale}/${page.slug}`}>
                    {guideNavLabel(page, locale)} <ArrowUpRight size={14} />
                  </Link>
                </article>
              );
            })}
          </div>
        </section>

        {/* ---------- FAQ ---------- */}
        <section className="section" id="faq">
          <div className="faq-grid">
            <div className="section-head">
              <span className="ghost-num" aria-hidden="true">09</span>
              <div className="section-kicker">09 / FAQ</div>
              <h2>{c.faqTitle}</h2>
            </div>
            <div className="faq-list">
              {c.faqs.map(([q, a]) => (
                <details className="faq-item" key={q}>
                  <summary>{q}</summary>
                  <p>{a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="footer-top">
          <div className="footer-brand">
            <a className="brand" href={`/${locale}#home`}>
              <span className="brand-mark"><span /></span>
              <span>
                PROJECT<span className="brand-light"> ZERO</span>
                <small>SECURITY RESEARCH</small>
              </span>
            </a>
            <p>{c.footer}</p>
          </div>
          <nav className="footer-links" aria-label="Footer navigation">
            <a href="#about">{c.aboutNav}</a>
            <a href="#mission">{c.missionNav}</a>
            <a href="#research">{c.researchNav}</a>
            <a href="#community">{c.communityNav}</a>
            <a href="#join">{c.joinNav}</a>
            {guidePages.map((page) => (
              <a key={page.slug} href={`/${locale}/${page.slug}`}>{guideNavLabel(page, locale)}</a>
            ))}
            <a href={github} target="_blank" rel="noreferrer">GitHub ↗</a>
            <a href={discord} target="_blank" rel="noreferrer">Discord ↗</a>
          </nav>
        </div>
        <p className="disclaimer">{c.disclaimer}</p>
        <div className="copyright">
          <span>© {new Date().getFullYear()} PROJECT ZERO</span>
          <span>{c.statusText}</span>
        </div>
        <div className="footer-wordmark" aria-hidden="true">PROJECT ZERO</div>
      </footer>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
    </>
  );
}

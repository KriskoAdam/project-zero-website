'use client';
import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { ArrowUpRight, ChevronDown, Menu, X } from 'lucide-react';
import { homeLabels, languageNames, locales, skipLabels, type Locale, getContent } from '@/lib/content';
import { guideNavLabel, guidePages } from '@/lib/guide';
import { ariaByLocale } from '@/lib/i18n';
import { tasksUi } from '@/lib/tasks';

export function SiteHeader({ locale }: { locale: Locale }) {
  const [open, setOpen] = useState(false);
  const [researchOpen, setResearchOpen] = useState(false);
  const researchRef = useRef<HTMLDivElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const c = getContent(locale);
  const pathname = usePathname();
  const homePrefix = pathname === `/${locale}` ? '' : `/${locale}`;
  const supportLabel = ({ en: 'Support', sk: 'Podporiť projekt', es: 'Apoyar', de: 'Unterstützen', fr: 'Soutenir', pt: 'Apoiar', ja: '支援する' } as const)[locale];
  const guideLinks = guidePages
    .filter((page) => ['hardware', 'system', 'security', 'firmware', 'jailbreak-history', 'gallery'].includes(page.slug))
    .map((page) => [`/${locale}/${page.slug}`, guideNavLabel(page, locale)]);
  const linksBefore = [
    [homePrefix + '#home', homeLabels[locale]],
    [homePrefix + '#about', c.aboutNav],
  ];
  const linksAfter = [
    [`/${locale}/tasks`, tasksUi[locale].nav],
    [`/${locale}/workflow`, ({ en: 'Workflow', sk: 'Workflow', es: 'Flujo', de: 'Workflow', fr: 'Flux', pt: 'Fluxo', ja: 'ワークフロー' } as const)[locale]],
    [homePrefix + '#join', c.joinNav],
    [homePrefix + '#support', supportLabel],
  ];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!open && !researchOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { setOpen(false); setResearchOpen(false); }
    };
    const onPointer = (event: PointerEvent) => {
      if (researchOpen && researchRef.current && !researchRef.current.contains(event.target as Node)) {
        setResearchOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onPointer);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', onPointer);
    };
  }, [open, researchOpen]);

  function changeLanguage(next: string) {
    document.cookie = `pzero-locale=${next}; path=/; max-age=31536000; samesite=lax`;
    const rest = window.location.pathname.replace(/^\/[a-z]{2}/, '');
    window.location.href = `/${next}${rest}${window.location.search}${window.location.hash}`;
  }

  return (
    <>
      <a className="skip-link" href="#content">{skipLabels[locale]}</a>
      <header className={`site-header${scrolled ? ' is-scrolled' : ''}`}>
        <a className="brand" href={`/${locale}#home`} aria-label={ariaByLocale[locale].home}>
          <span className="brand-mark"><span /></span>
          <span>PROJECT<span className="brand-light"> ZERO</span><small>SECURITY RESEARCH</small></span>
        </a>
        <button
          className="mobile-toggle"
          aria-label={open ? ariaByLocale[locale].closeMenu : ariaByLocale[locale].openMenu}
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
        <nav className={open ? 'nav-links nav-open' : 'nav-links'} aria-label={ariaByLocale[locale].mainNav}>
          {linksBefore.map(([href, label]) => (
            <a key={href} href={href} onClick={() => setOpen(false)}>{label}</a>
          ))}
          <div
            className={`nav-dropdown${researchOpen ? ' is-open' : ''}`}
            ref={researchRef}
            onMouseEnter={() => { if (window.matchMedia('(hover: hover) and (min-width: 1081px)').matches) setResearchOpen(true); }}
            onMouseLeave={() => { if (window.matchMedia('(hover: hover) and (min-width: 1081px)').matches) setResearchOpen(false); }}
          >
            <button
              type="button"
              className="nav-dropdown-toggle"
              aria-expanded={researchOpen}
              aria-haspopup="true"
              onClick={() => setResearchOpen(!researchOpen)}
            >
              {c.researchNav}
              <ChevronDown size={14} className="nav-dropdown-chevron" />
            </button>
            <div className="nav-dropdown-menu">
              {guideLinks.map(([href, label]) => (
                <a key={href} href={href} onClick={() => { setOpen(false); setResearchOpen(false); }}>{label}</a>
              ))}
            </div>
          </div>
          {linksAfter.map(([href, label]) => (
            <a key={href} href={href} onClick={() => setOpen(false)}>{label}</a>
          ))}
          <label className="language-select">
            <span className="sr-only">Language</span>
            <select value={locale} onChange={(e) => changeLanguage(e.target.value)} aria-label={ariaByLocale[locale].selectLanguage}>
              {locales.map((item) => (
                <option value={item} key={item}>{item.toUpperCase()} · {languageNames[item]}</option>
              ))}
            </select>
          </label>
          <div className="nav-actions">
            <a className="nav-github" href="https://github.com/KriskoAdam/project-zero-switch-mariko" target="_blank" rel="noreferrer">
              GitHub <ArrowUpRight size={14} />
            </a>
            <a className="nav-discord" href="https://discord.gg/VW7K2w3Dk" target="_blank" rel="noreferrer">
              Discord <ArrowUpRight size={14} />
            </a>
          </div>
        </nav>
      </header>
    </>
  );
}

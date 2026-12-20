'use client';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { homeLabels, languageNames, locales, skipLabels, type Locale, getContent } from '@/lib/content';
import { guideNavLabel, guidePages } from '@/lib/guide';
import { ariaByLocale } from '@/lib/i18n';
import { tasksUi } from '@/lib/tasks';

export function SiteHeader({ locale }: { locale: Locale }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const c = getContent(locale);
  const pathname = usePathname();
  const homePrefix = pathname === `/${locale}` ? '' : `/${locale}`;
  const supportLabel = ({ en: 'Support', sk: 'Podporiť projekt', es: 'Apoyar', de: 'Unterstützen', fr: 'Soutenir', pt: 'Apoiar', ja: '支援する' } as const)[locale];
  const guideLinks = guidePages
    .filter((page) => ['hardware', 'system', 'security', 'firmware', 'jailbreak-history', 'gallery'].includes(page.slug))
    .map((page) => [`/${locale}/${page.slug}`, guideNavLabel(page, locale)]);
  const links = [
    [homePrefix + '#home', homeLabels[locale]],
    [homePrefix + '#about', c.aboutNav],
    ...guideLinks,
    [`/${locale}/tasks`, tasksUi[locale].nav],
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
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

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
          {links.map(([href, label]) => (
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

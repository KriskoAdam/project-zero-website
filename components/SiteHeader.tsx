'use client';
import { useState } from 'react';
import { usePathname } from 'next/navigation';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { homeLabels, languageNames, locales, skipLabels, type Locale, getContent } from '@/lib/content';

export function SiteHeader({ locale }: { locale: Locale }) {
  const [open, setOpen] = useState(false);
  const c = getContent(locale);
  const pathname = usePathname();
  const homePrefix = pathname === `/${locale}` ? '' : `/${locale}`;\n  const links = [['#home', homeLabels[locale]], ['#about', c.aboutNav], ['#mission', c.missionNav], ['#research', c.researchNav], ['#community', c.communityNav], ['#join', c.joinNav], ['#support', ({en:'Support',sk:'Podporiť projekt',es:'Apoyar',de:'Unterstützen',fr:'Soutenir',pt:'Apoiar',ja:'支援する'} as const)[locale]]].map(([href,label]) => [homePrefix + href, label]);
  function changeLanguage(next: string) {
    document.cookie = `pzero-locale=${next}; path=/; max-age=31536000; samesite=lax`;
    const tail = pathname.replace(/^\/(en|sk|es|de|fr|pt|ja)(?=\/|$)/, '');
    window.location.href = `/${next}${tail || ''}${window.location.search}${window.location.hash}`;
  }
  return <><a className="skip-link" href="#content">{skipLabels[locale]}</a><header className="site-header"><a className="brand" href={`/${locale}#home`} aria-label="PROJECT ZERO home"><span className="brand-mark"><span /></span><span>PROJECT<span className="brand-light"> ZERO</span><small>SECURITY RESEARCH</small></span></a>
    <button className="mobile-toggle" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
    <nav className={open ? 'nav-links nav-open' : 'nav-links'} aria-label="Main navigation">{links.map(([href,label]) => <a key={href} href={href} onClick={() => setOpen(false)}>{label}</a>)}
      <label className="language-select"><span className="sr-only">Language</span><select value={locale} onChange={(e) => changeLanguage(e.target.value)} aria-label="Select language">{locales.map((item) => <option value={item} key={item}>{item.toUpperCase()} · {languageNames[item]}</option>)}</select></label>
      <div className="nav-actions"><a className="nav-github" href="https://github.com/KriskoAdam/project-zero-switch-mariko" target="_blank" rel="noreferrer">GitHub <ArrowUpRight size={14}/></a><a className="nav-discord" href="https://discord.gg/VW7K2w3Dk" target="_blank" rel="noreferrer">Discord <ArrowUpRight size={14}/></a></div>
    </nav>
  </header></>;
}

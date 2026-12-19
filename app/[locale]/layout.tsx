import type { Metadata } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import { locales, localeTitle, type Locale } from '@/lib/content';
import { siteOrigin } from '@/lib/site';
import { MatrixIntro } from '@/components/MatrixIntro';
import { ScrollReveal } from '@/components/ScrollReveal';

const inter = Inter({
  subsets: ['latin', 'latin-ext'],
  display: 'swap',
  variable: '--font-inter',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-jetbrains',
});

const origin = siteOrigin;
export const dynamicParams = false;
export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale: value } = await params;
  const locale = locales.includes(value as Locale) ? (value as Locale) : 'en';
  const descriptions: Record<Locale, string> = {
    en: 'PROJECT ZERO is building toward a software-only jailbreak for Nintendo Switch Mariko — no modchip, no soldering. Explore the hardware, Horizon OS, boot chain, firmware and research methods.',
    sk: 'PROJECT ZERO smeruje k čisto softvérovému jailbreaku pre Nintendo Switch Mariko — bez modchipu a bez spájkovania. Preskúmajte hardvér, Horizon OS, boot chain, firmvér a výskumné metódy.',
    es: 'PROJECT ZERO avanza hacia un jailbreak solo por software para Nintendo Switch Mariko, sin modchip ni soldadura. Explora el hardware, Horizon OS, la boot chain, el firmware y los métodos de investigación.',
    de: 'PROJECT ZERO arbeitet auf einen reinen Software-Jailbreak für Nintendo Switch Mariko hin — ohne Modchip, ohne Löten. Entdecke Hardware, Horizon OS, Boot Chain, Firmware und Forschungsmethoden.',
    fr: 'PROJECT ZERO avance vers un jailbreak 100 % logiciel pour Nintendo Switch Mariko, sans modchip ni soudure. Explorez le matériel, Horizon OS, la boot chain, le firmware et les méthodes de recherche.',
    pt: 'O PROJECT ZERO avança para um jailbreak só por software para a Nintendo Switch Mariko, sem modchip nem soldar. Explore o hardware, o Horizon OS, a boot chain, o firmware e os métodos de pesquisa.',
    ja: 'PROJECT ZEROは、modchipもはんだ付けも不要な、Nintendo Switch Mariko向けソフトウェアのみのジェイルブレイクを目指しています。ハードウェア、Horizon OS、ブートチェーン、ファームウェア、研究手法をご覧ください。',
  };
  const languages = Object.fromEntries(locales.map((item) => [item, `${origin}/${item}`]));
  return {
    title: localeTitle[locale],
    description: descriptions[locale],
    keywords: [
      'Nintendo Switch Mariko security research',
      'Mariko security architecture',
      'Nintendo Switch firmware analysis',
      'BrowserDll analysis',
      'openWeb security research',
      'Switch reverse engineering',
      'software-only jailbreak research',
      'jailbreak without modchip',
      'Mariko jailbreak',
      'Horizon OS',
      'Switch boot chain',
    ],
    alternates: {
      canonical: `${origin}/${locale}`,
      languages: { ...languages, 'x-default': `${origin}/en` },
    },
    openGraph: {
      type: 'website',
      url: `${origin}/${locale}`,
      siteName: 'PROJECT ZERO',
      title: localeTitle[locale],
      description: descriptions[locale],
      locale,
      images: [{ url: '/og.svg', width: 1200, height: 630, alt: 'PROJECT ZERO — Independent Security Research' }],
    },
    twitter: {
      card: 'summary_large_image',
      title: localeTitle[locale],
      description: descriptions[locale],
      images: ['/og.svg'],
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: Readonly<{ children: React.ReactNode; params: Promise<{ locale: string }> }>) {
  const { locale } = await params;
  return (
    <html lang={locale} className={`${inter.variable} ${jetbrainsMono.variable}`}>
      <body>
        <MatrixIntro />
        <ScrollReveal />
        {children}
      </body>
    </html>
  );
}

import type { Metadata } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import { locales, localeTitle, type Locale } from '@/lib/content';
import { ogLocales, siteOrigin } from '@/lib/site';
import { MatrixIntro } from '@/components/MatrixIntro';
import { ScrollReveal } from '@/components/ScrollReveal';
import  AmbientEffects  from  '@/components/AmbientEffects';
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
    en: 'PROJECT ZERO is building a software-only jailbreak for Nintendo Switch Mariko — no modchip, no soldering. Hardware, Horizon OS, boot chain and firmware explained.',
    sk: 'PROJECT ZERO vyvíja čisto softvérový jailbreak pre Nintendo Switch Mariko — bez modchipu a spájkovania. Hardvér, Horizon OS, boot chain a firmvér vysvetlené.',
    es: 'PROJECT ZERO desarrolla un jailbreak solo por software para Nintendo Switch Mariko, sin modchip ni soldadura. Hardware, Horizon OS, boot chain y firmware.',
    de: 'PROJECT ZERO entwickelt einen reinen Software-Jailbreak für Nintendo Switch Mariko — ohne Modchip und Löten. Hardware, Horizon OS, Boot Chain und Firmware.',
    fr: 'PROJECT ZERO développe un jailbreak 100 % logiciel pour Nintendo Switch Mariko, sans modchip ni soudure. Matériel, Horizon OS, boot chain et firmware.',
    pt: 'O PROJECT ZERO desenvolve um jailbreak só por software para a Nintendo Switch Mariko, sem modchip nem soldar. Hardware, Horizon OS, boot chain e firmware.',
    ja: 'PROJECT ZEROはmodchipもはんだ付けも不要なNintendo Switch Mariko向けソフトウェアのみのジェイルブレイクを開発中。ハードウェアとHorizon OSを解説。',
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
      types: { 'text/markdown': `${origin}/llms.txt` },
    },
    openGraph: {
      type: 'website',
      url: `${origin}/${locale}`,
      siteName: 'PROJECT ZERO',
      title: localeTitle[locale],
      description: descriptions[locale],
      locale: ogLocales[locale],
      alternateLocale: locales.filter((item) => item !== locale).map((item) => ogLocales[item]),
    },
    twitter: {
      card: 'summary_large_image',
      title: localeTitle[locale],
      description: descriptions[locale],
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
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-6150590591009223"
          crossOrigin="anonymous"
        />
        <MatrixIntro />
        <ScrollReveal />
        <AmbientEffects  locale={locale}  />
        {children}
      </body>
    </html>
  );
}

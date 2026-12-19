import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { GuidePage } from '@/components/GuidePage';
import { locales, type Locale } from '@/lib/content';
import { getGuidePage, guideContent, guidePages } from '@/lib/guide';
import { ogLocales, siteOrigin } from '@/lib/site';

export const dynamicParams = false;

export function generateStaticParams() {
  return locales.flatMap((locale) => guidePages.map((page) => ({ locale, guide: page.slug })));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; guide: string }>;
}): Promise<Metadata> {
  const { locale: value, guide } = await params;
  const page = getGuidePage(guide);
  if (!page || !locales.includes(value as Locale)) return {};
  const locale = value as Locale;
  const c = guideContent(page, locale);
  const url = `${siteOrigin}/${locale}/${page.slug}`;
  const languages = Object.fromEntries(locales.map((item) => [item, `${siteOrigin}/${item}/${page.slug}`]));
  const description =
    c.intro.length > 160 ? `${c.intro.slice(0, 157).replace(/\s+\S*$/, '')}…` : c.intro;
  return {
    title: `${c.title} | PROJECT ZERO`,
    description,
    keywords: [
      'Nintendo Switch Mariko',
      'software-only jailbreak',
      'jailbreak without modchip',
      'Horizon OS',
      'Switch security research',
      page.nav.en,
    ],
    alternates: { canonical: url, languages: { ...languages, 'x-default': `${siteOrigin}/en/${page.slug}` } },
    openGraph: {
      type: 'article',
      url,
      siteName: 'PROJECT ZERO',
      title: `${c.title} | PROJECT ZERO`,
      description,
      locale: ogLocales[locale],
      alternateLocale: locales.filter((item) => item !== locale).map((item) => ogLocales[item]),
    },
    twitter: {
      card: 'summary_large_image',
      title: `${c.title} | PROJECT ZERO`,
      description,
    },
  };
}

export default async function GuideRoute({
  params,
}: {
  params: Promise<{ locale: string; guide: string }>;
}) {
  const { locale: value, guide } = await params;
  const page = getGuidePage(guide);
  if (!page || !locales.includes(value as Locale)) notFound();
  return <GuidePage page={page} locale={value as Locale} />;
}

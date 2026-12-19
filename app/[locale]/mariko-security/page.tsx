import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ResearchArticle } from '@/components/ResearchArticle';
import { locales, type Locale } from '@/lib/content';
import { researchByLocale } from '@/lib/i18n';
import { ogLocales, siteOrigin } from '@/lib/site';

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
  if (!locales.includes(value as Locale)) return {};
  const locale = value as Locale;
  const c = researchByLocale[locale]['mariko-security'];
  const url = `${siteOrigin}/${locale}/mariko-security`;
  const languages = Object.fromEntries(locales.map((item) => [item, `${siteOrigin}/${item}/mariko-security`]));
  return {
    title: c.metaTitle,
    description: c.metaDescription,
    alternates: { canonical: url, languages: { ...languages, 'x-default': `${siteOrigin}/en/mariko-security` } },
    openGraph: {
      type: 'article',
      url,
      siteName: 'PROJECT ZERO',
      title: c.ogTitle,
      description: c.ogDescription,
      locale: ogLocales[locale],
      alternateLocale: locales.filter((item) => item !== locale).map((item) => ogLocales[item]),
    },
    twitter: {
      card: 'summary_large_image',
      title: c.ogTitle,
      description: c.ogDescription,
    },
  };
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: value } = await params;
  if (!locales.includes(value as Locale)) notFound();
  const locale = value as Locale;
  const c = researchByLocale[locale]['mariko-security'];
  return (
    <ResearchArticle
      locale={locale}
      title={c.title}
      path="mariko-security"
      updated="2026-12-19"
      description={c.description}
      sections={c.sections}
    />
  );
}

import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ResearchArticle } from '@/components/ResearchArticle';
import { locales, type Locale } from '@/lib/content';
import { researchByLocale } from '@/lib/i18n';
import { siteOrigin } from '@/lib/site';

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
  const c = researchByLocale[locale]['firmware-analysis'];
  const url = `${siteOrigin}/${locale}/firmware-analysis`;
  const languages = Object.fromEntries(locales.map((item) => [item, `${siteOrigin}/${item}/firmware-analysis`]));
  return {
    title: c.metaTitle,
    description: c.metaDescription,
    alternates: { canonical: url, languages: { ...languages, 'x-default': `${siteOrigin}/en/firmware-analysis` } },
    openGraph: {
      type: 'article',
      url,
      siteName: 'PROJECT ZERO',
      title: c.ogTitle,
      description: c.ogDescription,
      locale,
      images: [{ url: '/images/switch-hero.svg', width: 1280, height: 720, alt: c.title }],
    },
    twitter: {
      card: 'summary_large_image',
      title: c.ogTitle,
      description: c.ogDescription,
      images: ['/images/switch-hero.svg'],
    },
  };
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: value } = await params;
  if (!locales.includes(value as Locale)) notFound();
  const locale = value as Locale;
  const c = researchByLocale[locale]['firmware-analysis'];
  return (
    <ResearchArticle
      locale={locale}
      title={c.title}
      path="firmware-analysis"
      updated="2026-12-19"
      description={c.description}
      sections={c.sections}
    />
  );
}

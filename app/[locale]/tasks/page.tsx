import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { TasksPage } from '@/components/TasksPage';
import { locales, type Locale } from '@/lib/content';
import { tasksUi } from '@/lib/tasks';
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
  const ui = tasksUi[locale];
  const url = `${siteOrigin}/${locale}/tasks`;
  const languages = Object.fromEntries(locales.map((item) => [item, `${siteOrigin}/${item}/tasks`]));
  return {
    title: ui.metaTitle,
    description: ui.metaDescription,
    alternates: { canonical: url, languages: { ...languages, 'x-default': `${siteOrigin}/en/tasks` } },
    openGraph: {
      type: 'website',
      url,
      siteName: 'PROJECT ZERO',
      title: ui.metaTitle,
      description: ui.metaDescription,
      locale: ogLocales[locale],
      alternateLocale: locales.filter((item) => item !== locale).map((item) => ogLocales[item]),
    },
    twitter: {
      card: 'summary_large_image',
      title: ui.metaTitle,
      description: ui.metaDescription,
    },
  };
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: value } = await params;
  if (!locales.includes(value as Locale)) notFound();
  return <TasksPage locale={value as Locale} />;
}

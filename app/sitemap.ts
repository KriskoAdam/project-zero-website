import type { MetadataRoute } from 'next';
import { locales } from '@/lib/content';
import { guidePages } from '@/lib/guide';
import { siteOrigin } from '@/lib/site';
const base = siteOrigin;
export default function sitemap(): MetadataRoute.Sitemap {
  const home = locales.map((locale) => ({
    url: `${base}/${locale}`,
    lastModified: new Date(),
    changeFrequency: 'monthly' as const,
    priority: locale === 'en' ? 1 : 0.8,
    alternates: {
      languages: {
        ...Object.fromEntries(locales.map((item) => [item, `${base}/${item}`])),
        'x-default': `${base}/en`,
      },
    },
  }));
  const guide = guidePages.flatMap((page) =>
    locales.map((locale) => ({
      url: `${base}/${locale}/${page.slug}`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.9,
      alternates: {
        languages: {
          ...Object.fromEntries(locales.map((item) => [item, `${base}/${item}/${page.slug}`])),
          'x-default': `${base}/en/${page.slug}`,
        },
      },
    })),
  );
  const researchPages = [
    { slug: 'research', priority: 0.9 },
    { slug: 'workflow', priority: 0.9 },
    { slug: 'mariko-security', priority: 0.85 },
    { slug: 'firmware-analysis', priority: 0.85 },
  ].flatMap(({ slug, priority }) =>
    locales.map((locale) => ({
      url: `${base}/${locale}/${slug}`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: locale === 'en' ? priority : priority - 0.1,
      alternates: {
        languages: {
          ...Object.fromEntries(locales.map((item) => [item, `${base}/${item}/${slug}`])),
          'x-default': `${base}/en/${slug}`,
        },
      },
    })),
  );
  const tasks = locales.map((locale) => ({
    url: `${base}/${locale}/tasks`,
    lastModified: new Date(),
    changeFrequency: 'weekly' as const,
    priority: 0.9,
    alternates: {
      languages: {
        ...Object.fromEntries(locales.map((item) => [item, `${base}/${item}/tasks`])),
        'x-default': `${base}/en/tasks`,
      },
    },
  }));
  return [...home, ...guide, ...researchPages, ...tasks];
}

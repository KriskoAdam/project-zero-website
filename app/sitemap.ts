import type { MetadataRoute } from 'next';
import { locales } from '@/lib/content';
import { siteOrigin } from '@/lib/site';
const base=siteOrigin;
export default function sitemap(): MetadataRoute.Sitemap {
  const home = locales.map((locale)=>({url:`${base}/${locale}`,lastModified:new Date(),changeFrequency:'monthly' as const,priority:locale==='en'?1:0.8,alternates:{languages:{...Object.fromEntries(locales.map((item)=>[item,`${base}/${item}`])),'x-default':`${base}/en`}}}));
  const researchPages = [
    {slug:'research',priority:0.9},
    {slug:'mariko-security',priority:0.85},
    {slug:'firmware-analysis',priority:0.85}
  ].map(({slug,priority})=>({url:`${base}/en/${slug}`,lastModified:new Date(),changeFrequency:'monthly' as const,priority}));
  return [...home,...researchPages];
}

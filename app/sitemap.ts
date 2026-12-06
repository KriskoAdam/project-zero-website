import type { MetadataRoute } from 'next';
import { locales } from '@/lib/content';
import { siteOrigin } from '@/lib/site';
const base=siteOrigin;
export default function sitemap(): MetadataRoute.Sitemap { return locales.map((locale)=>({url:`${base}/${locale}`,lastModified:new Date(),changeFrequency:'monthly',priority:locale==='en'?1:0.8,alternates:{languages:{...Object.fromEntries(locales.map((item)=>[item,`${base}/${item}`])),'x-default':`${base}/en`}}})); }

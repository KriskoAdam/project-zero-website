export const siteOrigin = (process.env.NEXT_PUBLIC_SITE_URL ?? 'https://project-zero-research.vercel.app').replace(/\/$/, '');

/** Open Graph locale codes (language_TERRITORY) per site locale. */
export const ogLocales: Record<string, string> = {
  en: 'en_US',
  sk: 'sk_SK',
  es: 'es_ES',
  de: 'de_DE',
  fr: 'fr_FR',
  pt: 'pt_PT',
  ja: 'ja_JP',
};

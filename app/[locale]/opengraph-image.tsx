import { ImageResponse } from 'next/og';
import { locales, type Locale } from '@/lib/content';

export const alt = 'PROJECT ZERO — Software-only jailbreak research for Nintendo Switch Mariko, no modchip';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

const taglines: Record<Locale, string> = {
  en: 'Software-only jailbreak for Nintendo Switch Mariko — no modchip',
  sk: 'Čisto softvérový jailbreak pre Nintendo Switch Mariko — bez modchipu',
  es: 'Jailbreak solo por software para Nintendo Switch Mariko, sin modchip',
  de: 'Reiner Software-Jailbreak für Nintendo Switch Mariko, ohne Modchip',
  fr: 'Jailbreak 100 % logiciel pour Nintendo Switch Mariko, sans modchip',
  pt: 'Jailbreak só por software para Nintendo Switch Mariko, sem modchip',
  ja: 'Nintendo Switch Mariko向けソフトウェアのみのジェイルブレイク — modchip不要',
};

export default async function OpenGraphImage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: value } = await params;
  const locale = locales.includes(value as Locale) ? (value as Locale) : 'en';
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          padding: '80px',
          background: 'linear-gradient(135deg, #0a1220 0%, #05070d 55%, #0d1a2e 100%)',
          color: '#ffffff',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', fontSize: 30, letterSpacing: 6, color: '#38c8f0' }}>
          INDEPENDENT SECURITY RESEARCH
        </div>
        <div
          style={{
            display: 'flex',
            marginTop: 28,
            fontSize: 110,
            fontWeight: 800,
            background: 'linear-gradient(90deg, #ff3b57, #c94b8c 52%, #38c8f0)',
            backgroundClip: 'text',
            color: 'transparent',
          }}
        >
          PROJECT ZERO
        </div>
        <div style={{ display: 'flex', marginTop: 32, fontSize: 42, lineHeight: 1.3, color: '#dbe7f5' }}>
          {taglines[locale]}
        </div>
        <div style={{ display: 'flex', marginTop: 48, fontSize: 26, color: '#8fa8c4' }}>
          project-zero-research.vercel.app
        </div>
      </div>
    ),
    { ...size },
  );
}

import type { Metadata, Viewport } from 'next';
import { siteOrigin } from '@/lib/site';
import './globals.css';

export const viewport: Viewport = {
  themeColor: '#05070d',
  colorScheme: 'dark',
  width: 'device-width',
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(siteOrigin),
  title: 'PROJECT ZERO — Independent Security Research',
  description:
    'Independent, community-driven Nintendo Switch Mariko security research, founded by Adam Kriško.',
  robots: { index: true, follow: true },
  verification: { google: 'a2POFt0ys8ELuUtkn3of74jqTndTs4DbiwP-34qVolw' },
  openGraph: {
    type: 'website',
    siteName: 'PROJECT ZERO',
    title: 'PROJECT ZERO — Independent Security Research',
    description:
      'Independent, community-driven Nintendo Switch Mariko security research, founded by Adam Kriško.',
    images: [{ url: '/og.svg', width: 1200, height: 630, alt: 'PROJECT ZERO — Independent Security Research' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'PROJECT ZERO — Independent Security Research',
    description:
      'Independent, community-driven Nintendo Switch Mariko security research, founded by Adam Kriško.',
    images: ['/og.svg'],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}

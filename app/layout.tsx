import type { Metadata } from 'next';
import { siteOrigin } from '@/lib/site';
import './globals.css';
export const metadata: Metadata = { metadataBase: new URL(siteOrigin), title: 'PROJECT ZERO — Independent Security Research', description: 'Independent, community-driven Nintendo Switch Mariko security research, founded by Adam Kriško.', robots: { index: true, follow: true }, verification: { google: 'a2POFt0ys8ELuUtkn3of74jqTndTs4DbiwP-34qVolw' } };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return children; }

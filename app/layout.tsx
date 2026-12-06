import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = { metadataBase: new URL('https://project-zero-switch-mariko.example'), title: 'PROJECT ZERO — Independent Security Research', description: 'Independent, community-driven research into the Nintendo Switch Mariko security architecture.', robots: { index: true, follow: true } };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return children; }

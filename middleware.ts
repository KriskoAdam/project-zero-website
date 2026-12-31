import { NextRequest, NextResponse } from 'next/server';
const locales = ['en', 'sk', 'es', 'de', 'fr', 'pt', 'ja'];
export function middleware(request: NextRequest) {
  if (request.nextUrl.hostname === 'project-zero-website.vercel.app') {
    const canonicalUrl = request.nextUrl.clone();
    canonicalUrl.hostname = 'project-zero-research.vercel.app';
    canonicalUrl.protocol = 'https:';
    return NextResponse.redirect(canonicalUrl, 308);
  }
  if (request.nextUrl.pathname === '/workflow') {
    const saved = request.cookies.get('pzero-locale')?.value;
    const locale = locales.includes(saved ?? '') ? saved : 'en';
    return NextResponse.redirect(new URL(`/${locale}/workflow`, request.url));
  }
  if (request.nextUrl.pathname === '/') {
    const saved = request.cookies.get('pzero-locale')?.value;
    const locale = locales.includes(saved ?? '') ? saved : 'en';
    return NextResponse.redirect(new URL(`/${locale}`, request.url));
  }
  return NextResponse.next();
}
export const config = { matcher: ['/', '/workflow'] };

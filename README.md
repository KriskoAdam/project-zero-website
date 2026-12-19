# PROJECT ZERO

Independent, community-driven Nintendo Switch Mariko security research introduction site.

Production: https://project-zero-research.vercel.app (deployed from `main` via Vercel).

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The root route redirects to `/en`; supported locales are `en`, `sk`, `es`, `de`, `fr`, `pt`, and `ja`.

## Checks

```bash
npm run lint
npm run typecheck
npm run build
npm run start
```

## Design (2026 redesign)

- Dark design system in `app/globals.css` — one clean stylesheet, no layered overrides.
  Palette: deep-space ink, Switch neon red + cyan, violet bridge. Typography: Inter + JetBrains Mono
  via `next/font` (self-hosted at build time, `display: swap`).
- Centered hero with an original inline-SVG console illustration (`components/Switch3D.tsx`) —
  no hotlinked retailer product photos, so the hero renders instantly with zero image requests.
- Loading screen (`components/MatrixIntro.tsx`): ~0.9 s, once per session, progress bar +
  status line, skipped for `prefers-reduced-motion`, never blocks rendering.
  Route changes use the skeleton in `app/loading.tsx`.
- Restructured layout: marquee strip, stat band, bento research grid, checklist mission goals,
  full-width join CTA banner, two-column FAQ, giant footer wordmark, ghost section numerals.
- Motion: scroll-reveal + pointer-tracked card glow (`components/ScrollReveal.tsx`),
  hero parallax, all disabled under `prefers-reduced-motion`. Content is visible without JS.
- Performance: static generation for all locales, `optimizePackageImports` for lucide-react,
  compression on, no external images/fonts at runtime.

## SEO deployment setting

Set `NEXT_PUBLIC_SITE_URL` to the canonical HTTPS origin before building for deployment. It supplies canonical URLs, language alternates, Open Graph URLs, sitemap URLs, and the robots sitemap reference. The local default is `http://localhost:3000` because no public domain was provided.

## Content

Locale copy lives in `lib/content.ts`. Add a locale to the `locales` list, translate the shared content shape, add its page title and metadata description, and the static routes, language control, sitemap, and `hreflang` alternates will include it.

The site describes an ongoing research objective and makes no claim that a software-only jailbreak has been achieved or will be achieved. It does not publish private research findings.

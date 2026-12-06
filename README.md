# PROJECT ZERO

Independent, community-driven Nintendo Switch Mariko security research introduction site.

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

## SEO deployment setting

Set `NEXT_PUBLIC_SITE_URL` to the canonical HTTPS origin before building for deployment. It supplies canonical URLs, language alternates, Open Graph URLs, sitemap URLs, and the robots sitemap reference. The local default is `http://localhost:3000` because no public domain was provided.

## Content

Locale copy lives in `lib/content.ts`. Add a locale to the `locales` list, translate the shared content shape, add its page title and metadata description, and the static routes, language control, sitemap, and `hreflang` alternates will include it.

The site describes an ongoing research objective and makes no claim that a software-only jailbreak has been achieved or will be achieved. It does not publish private research findings.

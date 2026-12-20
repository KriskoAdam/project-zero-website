import type { MetadataRoute } from 'next';
import { siteOrigin } from '@/lib/site';

/**
 * AI crawlers and assistants are explicitly welcome: PROJECT ZERO wants to be
 * findable and citable by AI search tools (ChatGPT, Perplexity, Claude,
 * Google AI Overviews, …). A plain-text summary for AI tools lives at
 * /llms.txt (full version: /llms-full.txt).
 */
const aiCrawlers = [
  'GPTBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'ClaudeBot',
  'Claude-Web',
  'anthropic-ai',
  'PerplexityBot',
  'Perplexity-User',
  'Google-Extended',
  'GoogleOther',
  'CCBot',
  'Applebot-Extended',
  'Bytespider',
  'meta-externalagent',
  'FacebookBot',
  'Amazonbot',
  'cohere-ai',
  'Diffbot',
  'YouBot',
  'AI2Bot',
  'Timpibot',
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: '*', allow: '/', disallow: '/admin' },
      ...aiCrawlers.map((userAgent) => ({ userAgent, allow: '/' })),
    ],
    sitemap: `${siteOrigin}/sitemap.xml`,
  };
}

import type { MetadataRoute } from 'next'
import { site } from '@/config/site'

// Search engines and AI assistants (ChatGPT, Claude, Perplexity, Gemini, Copilot, Apple) are explicitly welcome:
// being cited by them is a goal of this site. The thank-you page is not disallowed on purpose —
// crawlers must be able to read its noindex.
const AI_AND_SEARCH_BOTS = [
  'Googlebot',
  'Bingbot',
  'DuckDuckBot',
  'Applebot',
  'Applebot-Extended',
  'Google-Extended',
  'GPTBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'ClaudeBot',
  'Claude-SearchBot',
  'Claude-User',
  'PerplexityBot',
  'Perplexity-User',
  'CCBot',
  'YandexBot',
]

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: AI_AND_SEARCH_BOTS, allow: '/', disallow: ['/api/'] },
      { userAgent: '*', allow: '/', disallow: ['/api/'] },
    ],
    sitemap: `${site.url}/sitemap.xml`,
  }
}

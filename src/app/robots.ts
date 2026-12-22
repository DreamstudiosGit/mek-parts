import type { MetadataRoute } from 'next'
import { site } from '@/config/site'

// Search engines and AI search/assistant crawlers (ChatGPT search, Claude, Perplexity, Copilot via Bing, Apple)
// are explicitly welcome: being found and cited by them is a goal of this site. The thank-you page is not
// disallowed on purpose — crawlers must be able to read its noindex.
//
// Training-only crawlers (GPTBot, ClaudeBot, CCBot, Google-Extended, Applebot-Extended …) are deliberately not
// named here. Whether they may collect content is decided in one place, Cloudflare's "AI Crawler and Agent access
// policies": with Training set to block, Cloudflare prepends its managed robots.txt (Disallow for those bots plus
// "Content-Signal: ai-train=no"); with Training allowed, they fall under the "*" group below. Naming them here as
// well produced two contradictory groups for the same bot. Note: Google-Extended also covers grounding in Gemini
// outside Google Search; AI Overviews and AI Mode follow Googlebot.
const SEARCH_AND_ASSISTANT_BOTS = [
  'Googlebot',
  'Bingbot',
  'DuckDuckBot',
  'Applebot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'Claude-SearchBot',
  'Claude-User',
  'PerplexityBot',
  'Perplexity-User',
  'YandexBot',
]

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: SEARCH_AND_ASSISTANT_BOTS, allow: '/', disallow: ['/api/'] },
      { userAgent: '*', allow: '/', disallow: ['/api/'] },
    ],
    sitemap: `${site.url}/sitemap.xml`,
  }
}

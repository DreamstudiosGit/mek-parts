import { indexXml, XML_HEADERS } from '@/lib/sitemaps'

export const dynamic = 'force-static'

/** Sitemap index: one sitemap per page type. */
export function GET() {
  return new Response(indexXml(), { headers: XML_HEADERS })
}

import { globeMeta } from '@/lib/globe-data'

export const dynamic = 'force-static'

/** Hub, Europe origin and country-page markets for the hero globe. */
export function GET() {
  return Response.json(globeMeta(), { headers: { 'Cache-Control': 'public, max-age=86400, stale-while-revalidate=604800' } })
}

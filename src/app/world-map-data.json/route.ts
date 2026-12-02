import { worldMapData } from '@/lib/world-map-data'

export const dynamic = 'force-static'

/** Geometry + country info for the interactive world map (loaded lazily by the client component). */
export function GET() {
  return Response.json(worldMapData(), {
    headers: { 'Cache-Control': 'public, max-age=0, must-revalidate' },
  })
}

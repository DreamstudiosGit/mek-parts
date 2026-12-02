import { globePoints } from '@/lib/globe-data'

export const dynamic = 'force-static'

/** Land points for the hero globe: Int16 triplets [lat*100, lon*100, marketIndex+1 | 0 | -1 (hub)]. */
export function GET() {
  const data = globePoints()
  const bytes = new Uint8Array(data.byteLength)
  bytes.set(new Uint8Array(data.buffer, data.byteOffset, data.byteLength))
  return new Response(new Blob([bytes]), {
    headers: { 'Content-Type': 'application/octet-stream', 'Cache-Control': 'public, max-age=86400, stale-while-revalidate=604800' },
  })
}

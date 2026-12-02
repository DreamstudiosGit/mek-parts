import { getCountries } from '@/lib/content/load'
import { mapGeometry, numericFor } from '@/lib/world-geo'

export const dynamic = 'force-static'

/** Decorative hero map as a cacheable static file (keeps the home page HTML small). */
export function GET() {
  const { W, H, paths } = mapGeometry()
  const hi = new Set(getCountries().map((c) => numericFor(c.slug)).filter(Boolean))
  const base = paths.filter((p) => !p.numeric || !hi.has(p.numeric)).map((p) => p.d).join('')
  const lit = paths.filter((p) => p.numeric && hi.has(p.numeric)).map((p) => p.d).join('')
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}"><path d="${base}" fill="rgb(255 255 255 / 0.07)" stroke="rgb(255 255 255 / 0.15)" stroke-width="0.6"/><path d="${lit}" fill="rgb(250 169 33 / 0.34)" stroke="rgb(250 169 33 / 0.75)" stroke-width="0.6"/></svg>`
  return new Response(svg, {
    headers: { 'Content-Type': 'image/svg+xml; charset=utf-8', 'Cache-Control': 'public, max-age=86400, stale-while-revalidate=604800' },
  })
}

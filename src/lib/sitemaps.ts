import { absoluteUrl } from '@/config/site'
import { allRoutes, type RouteEntry } from './routes'

/** Sitemap groups (one XML file per page type, listed in /sitemap.xml). */
export const SITEMAP_GROUPS: { id: string; match: (path: string) => boolean }[] = [
  { id: 'parts', match: (p) => p.startsWith('/parts/') },
  { id: 'engines', match: (p) => p.startsWith('/engines/') },
  { id: 'machines', match: (p) => p.startsWith('/machines/') },
  { id: 'industries', match: (p) => p.startsWith('/industries/') },
  { id: 'regions', match: (p) => p.startsWith('/regions/') },
  { id: 'guides', match: (p) => p.startsWith('/guides/') },
  { id: 'part-numbers', match: (p) => p.startsWith('/part-numbers/') },
]

export function routesForGroup(id: string): RouteEntry[] {
  const routes = allRoutes()
  if (id === 'core') return routes.filter((r) => !SITEMAP_GROUPS.some((g) => g.match(r.path)))
  const g = SITEMAP_GROUPS.find((x) => x.id === id)
  return g ? routes.filter((r) => g.match(r.path)) : []
}

export const allGroupIds = () => ['core', ...SITEMAP_GROUPS.map((g) => g.id)].filter((id) => routesForGroup(id).length > 0)

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;')

export function urlsetXml(routes: RouteEntry[]) {
  const body = routes
    .map(
      (r) =>
        `<url><loc>${esc(absoluteUrl(r.path))}</loc>${r.lastModified ? `<lastmod>${r.lastModified}</lastmod>` : ''}<changefreq>${r.changeFrequency}</changefreq><priority>${r.priority.toFixed(1)}</priority></url>`,
    )
    .join('\n')
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`
}

export function indexXml() {
  const body = allGroupIds()
    .map((id) => {
      const dates = routesForGroup(id)
        .map((r) => r.lastModified)
        .filter(Boolean)
        .sort()
      const last = dates[dates.length - 1]
      return `<sitemap><loc>${esc(absoluteUrl(`/sitemaps/${id}.xml`))}</loc>${last ? `<lastmod>${last}</lastmod>` : ''}</sitemap>`
    })
    .join('\n')
  return `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</sitemapindex>\n`
}

export const XML_HEADERS = { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=3600' }

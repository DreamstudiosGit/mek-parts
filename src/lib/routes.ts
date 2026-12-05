import {
  getCategories,
  getLiveCombos,
  getContinents,
  getCountries,
  getEngines,
  getGuides,
  getIndustries,
  getMachineTypes,
  href,
} from './content/load'
import { getFamilies, getModels, getParts, kbHref } from './content/kb'
import { getMarketCountry, marketCountries } from './market/load'

let liveSet: Set<string> | null = null
/** True if an internal path is a page that is actually generated (external links always pass). */
export function isLiveHref(href: string) {
  if (!href.startsWith('/')) return true
  liveSet ??= new Set(allRoutes().map((r) => r.path))
  const path = href.split(/[?#]/)[0]
  if (path.startsWith('/request-a-quote/')) return true
  return liveSet.has(path.endsWith('/') ? path : `${path}/`)
}

export type RouteEntry = { path: string; lastModified?: string; priority: number; changeFrequency: 'weekly' | 'monthly' | 'yearly' }

const ym = (s: string) => `${s}-01`

/** Every indexable URL of the site (used by sitemap, llms.txt and checks). */
export function allRoutes(): RouteEntry[] {
  const r: RouteEntry[] = [
    { path: '/', priority: 1, changeFrequency: 'weekly' },
    { path: '/request-a-quote/', priority: 0.9, changeFrequency: 'monthly' },
    { path: '/parts/', priority: 0.9, changeFrequency: 'monthly' },
    { path: '/engines/', priority: 0.9, changeFrequency: 'monthly' },
    { path: '/machines/', priority: 0.8, changeFrequency: 'monthly' },
    { path: '/industries/', priority: 0.8, changeFrequency: 'monthly' },
    { path: '/regions/', priority: 0.8, changeFrequency: 'monthly' },
    { path: '/guides/', priority: 0.7, changeFrequency: 'monthly' },
    { path: kbHref.parts, priority: 0.8, changeFrequency: 'monthly' },
    { path: kbHref.prefixes, priority: 0.7, changeFrequency: 'monthly' },
    { path: kbHref.method, priority: 0.5, changeFrequency: 'yearly' },
    { path: '/about/', priority: 0.6, changeFrequency: 'yearly' },
    { path: '/contact/', priority: 0.6, changeFrequency: 'yearly' },
    { path: '/faq/', priority: 0.6, changeFrequency: 'monthly' },
    { path: '/legal/imprint/', priority: 0.2, changeFrequency: 'yearly' },
    { path: '/legal/privacy/', priority: 0.2, changeFrequency: 'yearly' },
    { path: '/legal/terms/', priority: 0.2, changeFrequency: 'yearly' },
    { path: '/legal/trademarks/', priority: 0.2, changeFrequency: 'yearly' },
    { path: '/legal/image-credits/', priority: 0.1, changeFrequency: 'yearly' },
  ]
  // the method page of the market data exists as soon as one country carries a market analysis
  const market = marketCountries()
  if (market.length) {
    const last = market.map((c) => getMarketCountry(c)!.lastReviewed).sort().pop()!
    r.push({ path: '/market-data/', lastModified: ym(last), priority: 0.5, changeFrequency: 'monthly' })
  }
  for (const x of getCategories()) r.push({ path: href.category(x.slug), lastModified: ym(x.lastReviewed), priority: 0.8, changeFrequency: 'monthly' })
  for (const x of getEngines()) r.push({ path: href.engine(x.slug), lastModified: ym(x.lastReviewed), priority: 0.8, changeFrequency: 'monthly' })
  for (const x of getMachineTypes()) r.push({ path: href.machine(x.slug), lastModified: ym(x.lastReviewed), priority: 0.7, changeFrequency: 'monthly' })
  for (const x of getFamilies()) r.push({ path: kbHref.family(x), lastModified: ym(x.lastReviewed), priority: 0.8, changeFrequency: 'monthly' })
  for (const x of getModels()) r.push({ path: kbHref.model(x), lastModified: ym(x.lastReviewed), priority: 0.8, changeFrequency: 'monthly' })
  for (const x of getParts()) {
    const last = x.fitments.map((f) => f.model.lastReviewed).sort().pop()
    r.push({ path: kbHref.part(x.number), lastModified: last ? ym(last) : undefined, priority: 0.6, changeFrequency: 'monthly' })
  }
  for (const x of getIndustries()) r.push({ path: href.industry(x.slug), lastModified: ym(x.lastReviewed), priority: 0.7, changeFrequency: 'monthly' })
  for (const x of getContinents()) r.push({ path: href.continent(x.slug), lastModified: ym(x.lastReviewed), priority: 0.6, changeFrequency: 'monthly' })
  for (const x of getCountries()) {
    // a market analysis is reviewed on its own schedule; the page counts as changed when either part was
    const m = market.includes(x.slug) ? getMarketCountry(x.slug) : null
    const last = m && m.lastReviewed > x.lastReviewed ? m.lastReviewed : x.lastReviewed
    r.push({ path: href.country(x.slug), lastModified: ym(last), priority: m ? 0.8 : 0.7, changeFrequency: 'monthly' })
  }
  for (const x of getLiveCombos())
    r.push({ path: href.combo(x.country, x.industry), lastModified: ym(x.lastReviewed), priority: 0.7, changeFrequency: 'monthly' })
  for (const x of getGuides()) r.push({ path: href.guide(x.slug), lastModified: x.dateModified, priority: 0.6, changeFrequency: 'monthly' })
  return r
}

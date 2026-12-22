/**
 * Post-build quality gate. Run after `npm run build`:
 *   node scripts/check-site.mjs
 * Checks every prerendered HTML page for: exactly one <h1>, <title> and meta description
 * length, canonical URL, valid JSON-LD, trademark notice, forbidden dealer claims,
 * that no third-party resource is loaded, that every internal link points to an existing page, and that
 * canonical, robots meta and sitemaps agree.
 * Checks src/ for cookie and browser-storage APIs.
 */
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs'
import { join, relative, sep } from 'node:path'

const ROOT = join(import.meta.dirname, '..')
const APP = join(ROOT, '.next', 'server', 'app')
if (!existsSync(APP)) {
  console.error('Run `npm run build` first.')
  process.exit(1)
}

function walk(dir, out = []) {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f)
    if (statSync(p).isDirectory()) walk(p, out)
    else if (f.endsWith('.html')) out.push(p)
  }
  return out
}

const pages = walk(APP)
  .map((file) => {
    let route = '/' + relative(APP, file).split(sep).join('/').replace(/\.html$/, '')
    route = route === '/index' ? '/' : `${route}/`
    return { file, route }
  })
  .filter((p) => !p.route.startsWith('/_') && !p.route.startsWith('/og/'))

const routes = new Set(pages.map((p) => p.route))
const extra = new Set(['/llms.txt', '/llms-full.txt', '/sitemap.xml', '/robots.txt', '/search-index.json', '/api/rfq/', '/world-map.svg'])
// prerendered downloads of the market data (route handlers write a .body file per CSV)
const MARKET = join(APP, 'market-data')
if (existsSync(MARKET)) for (const f of readdirSync(MARKET)) if (f.endsWith('.csv.body')) extra.add(`/market-data/${f.slice(0, -'.body'.length)}`)
const problems = []
const warn = (route, msg) => problems.push(`${route}: ${msg}`)

for (const { file, route } of pages) {
  const html = readFileSync(file, 'utf8')
  const isNotFound = route.includes('not-found')
  const h1 = (html.match(/<h1[\s>]/g) || []).length
  if (h1 !== 1) warn(route, `${h1} <h1> elements`)
  const title = /<title>([^<]*)<\/title>/.exec(html)?.[1]?.replace(/&amp;/g, '&') ?? ''
  if (!title) warn(route, 'missing <title>')
  else if (title.length > 62 && !isNotFound) warn(route, `title ${title.length} chars: "${title}"`)
  const desc = (/<meta name="description" content="([^"]*)"/.exec(html)?.[1] ?? '')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
  if (!isNotFound) {
    if (!desc) warn(route, 'missing meta description')
    else if (desc.length > 160) warn(route, `description ${desc.length} chars`)
    if (!/<link rel="canonical"/.test(html) && !route.includes('thanks')) warn(route, 'missing canonical')
  }
  for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try {
      JSON.parse(m[1])
    } catch {
      warn(route, 'invalid JSON-LD')
    }
  }
  if (!/not affiliated with, authorized or endorsed by Caterpillar/.test(html)) warn(route, 'trademark notice missing')
  const text = html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' ')
  if (/MEK Parts (is|as) (an |the )?(authori[sz]ed|official|certified) (Cat|Caterpillar)? ?dealer/i.test(text)) warn(route, 'dealer claim found')
  if (/\[to be completed\]/.test(text) && !route.startsWith('/legal/')) warn(route, 'placeholder text outside legal pages')
  for (const m of html.matchAll(/<a\s[^>]*?href="(\/[^"#?]*)/g)) {
    const href = m[1]
    if (href.startsWith('/_next') || href.startsWith('/og/') || /\.(png|svg|ico|txt|xml|json|webmanifest)$/.test(href)) continue
    const norm = href.endsWith('/') ? href : `${href}/`
    if (!routes.has(norm) && !extra.has(href) && !extra.has(norm)) warn(route, `broken internal link ${href}`)
  }
}

// privacy guard: the site works without cookies, browser storage or third-party resources, and the privacy
// policy says so. Whoever adds one of these has to decide on consent and update the policy first.
const ownOrigins = new Set(
  [process.env.NEXT_PUBLIC_SITE_URL || 'https://mek-parts.com', process.env.NEXT_PUBLIC_UMAMI_SRC]
    .filter(Boolean)
    .map((u) => new URL(u).origin),
)
const LOADING_RELS = /\brel="[^"]*\b(stylesheet|preload|modulepreload|prefetch|preconnect|dns-prefetch|icon|manifest)\b/
for (const { file, route } of pages) {
  const markup = readFileSync(file, 'utf8').replace(/(<script\b[^>]*>)[\s\S]*?<\/script>/g, '$1</script>')
  for (const [tag, name] of markup.matchAll(/<(script|img|iframe|video|audio|source|embed|object|link)\b[^>]*>/g)) {
    if (name === 'link' && !LOADING_RELS.test(tag)) continue
    for (const m of tag.matchAll(/\s(?:src|srcset|href|data|poster)="((?:https?:)?\/\/[^"\s]+)/gi)) {
      const { origin } = new URL(m[1], 'https://relative.invalid')
      if (!ownOrigins.has(origin)) warn(route, `loads a third-party resource from ${origin}`)
    }
  }
}
const STORAGE_API = /\bdocument\.cookie\b|\b(localStorage|sessionStorage|indexedDB|cookieStore)\b|\bcookies\(\)|\.cookies\.set\b|['"][Ss]et-[Cc]ookie['"]/
const SRC = join(ROOT, 'src')
for (const f of readdirSync(SRC, { recursive: true })) {
  if (!/\.(ts|tsx)$/.test(f)) continue
  const hit = STORAGE_API.exec(readFileSync(join(SRC, f), 'utf8'))
  if (hit) warn(`src/${f.split(sep).join('/')}`, `uses cookies or browser storage ("${hit[0]}")`)
}

// index signals must agree: the canonical names the page itself, every indexable page is in a sitemap,
// no noindex page is, and every sitemap URL is a page of this build
const SITE = (process.env.NEXT_PUBLIC_SITE_URL || 'https://mek-parts.com').replace(/\/$/, '')
const SITEMAPS = join(APP, 'sitemaps')
const inSitemap = new Set()
if (existsSync(SITEMAPS))
  for (const f of readdirSync(SITEMAPS).filter((f) => f.endsWith('.xml.body')))
    for (const m of readFileSync(join(SITEMAPS, f), 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)) {
      if (!m[1].startsWith(`${SITE}/`)) warn(`sitemaps/${f.slice(0, -'.body'.length)}`, `URL outside ${SITE}: ${m[1]}`)
      inSitemap.add(m[1].slice(SITE.length))
    }
for (const { file, route } of pages) {
  if (route.includes('not-found')) continue
  const html = readFileSync(file, 'utf8')
  const canonical = /<link rel="canonical" href="([^"]+)"/.exec(html)?.[1]
  if (canonical && canonical !== SITE + route) warn(route, `canonical points elsewhere: ${canonical}`)
  const noindex = /<meta name="robots" content="[^"]*noindex/.test(html)
  if (noindex && inSitemap.has(route)) warn(route, 'noindex page listed in a sitemap')
  if (!noindex && !inSitemap.has(route)) warn(route, 'indexable page missing from the sitemaps')
}
for (const r of inSitemap) if (!routes.has(r)) warn(r, 'listed in a sitemap but not a page of this build')

// orphan check: every page should be linked from at least one other page
const linked = new Set()
for (const { file, route } of pages) {
  const html = readFileSync(file, 'utf8')
  for (const m of html.matchAll(/<a\s[^>]*?href="(\/[^"#?]*)/g)) if (m[1] !== route) linked.add(m[1].endsWith('/') ? m[1] : `${m[1]}/`)
}
for (const r of routes) if (r !== '/' && !linked.has(r) && !r.includes('not-found') && !r.includes('thanks')) warn(r, 'orphan page (no internal links point here)')

console.log(`Checked ${pages.length} pages.`)
if (problems.length) {
  console.log(`\n${problems.length} problem(s):`)
  for (const p of problems) console.log(' - ' + p)
  process.exit(1)
}
console.log('All checks passed.')

/**
 * Collects candidate parts from the MEK Global catalogue (public WooCommerce Store API) for
 *   - every engine page (products whose own name/description names the engine),
 *   - every machine-type page (products naming one of the type's Cat models),
 *   - every part-category page (products from the matching catalogue category, by popularity).
 *   node scripts/mekglobal-pools.mjs  ->  .research/mekglobal/pools.json
 */
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'

const ROOT = resolve(import.meta.dirname, '..')
const OUT = join(ROOT, '.research', 'mekglobal')
mkdirSync(OUT, { recursive: true })
const API = 'https://mek-global.com/wp-json/wc/store/v1/products'
const UA = { 'User-Agent': 'Mozilla/5.0 (compatible; MEKPartsCatalogueSync/1.0)' }

const ENGINES = {
  'c4-4': ['C4.4'], c7: ['C7'], 'c7-1': ['C7.1'], c9: ['C9'], 'c9-3': ['C9.3'], c11: ['C11'], c12: ['C12'], c13: ['C13'], c15: ['C15'], c18: ['C18'],
  c27: ['C27'], c32: ['C32'], c175: ['C175'], '3306': ['3306'], '3406': ['3406'], '3408': ['3408'], '3412': ['3412'], '3508': ['3508'],
  '3512': ['3512'], '3516': ['3516'], g3500: ['G3508', 'G3512', 'G3516', 'G3520'], g3600: ['G3606', 'G3608', 'G3612', 'G3616'],
}
/** our category slug -> catalogue category id(s) + optional search words */
const CATEGORIES = {
  'engine-parts': { cat: 10655 },
  'fuel-system': { cat: 10655, search: ['injector', 'fuel pump', 'fuel filter'] },
  undercarriage: { cat: 94636 },
  'ground-engaging-tools': { search: ['tip', 'adapter', 'cutting edge', 'end bit'] },
  hydraulics: { search: ['hydraulic pump', 'hydraulic cylinder', 'control valve'] },
  drivetrain: { search: ['transmission', 'final drive', 'torque converter', 'differential'] },
  'filters-and-fluids': { cat: 155564 },
  'electrical-and-electronics': { cat: 167795 },
  'cab-and-operator-station': { cat: 11049 },
  'seals-gaskets-and-hardware': { search: ['seal kit', 'gasket kit', 'o-ring seal'] },
  'hoses-and-couplings': { search: ['hose assembly', 'coupling'] },
  'overhaul-kits': { cat: 110147 },
  attachments: { cat: 11041 },
  'structures-and-components': { search: ['frame', 'boom', 'counterweight'] },
}

const strip = (s) => String(s ?? '').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&[a-z#0-9]+;/gi, ' ').replace(/\s+/g, ' ').trim()
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
/** a model designation as a whole token — not inside a part number like 320-1234 */
const mentions = (text, term) => new RegExp(`(^|[^A-Za-z0-9.\\-/])${esc(term)}(?![0-9A-Za-z]|[.\\-][0-9])`, 'i').test(text)

async function get(url) {
  for (let i = 0; ; i++) {
    try {
      const r = await fetch(url, { headers: UA, signal: AbortSignal.timeout(40000) })
      if (r.ok) return r.json()
      if (i > 3) throw new Error(`HTTP ${r.status} ${url}`)
    } catch (e) {
      if (i > 3) throw e
    }
    await new Promise((r) => setTimeout(r, 1500 * (i + 1)))
  }
}
const toItem = (p) => ({
  name: strip(p.name),
  sku: p.sku,
  url: p.permalink,
  categories: strip((p.categories ?? []).map((c) => c.name).join(', ')),
  text: strip(`${p.short_description} ${p.description}`).slice(0, 600),
})

async function collect(queries, keep, max = 4) {
  const seen = new Map()
  for (const q of queries) {
    for (let page = 1; page <= max; page++) {
      const list = await get(`${API}?${q}&per_page=100&page=${page}`)
      for (const p of list) {
        const it = toItem(p)
        if (keep(it)) seen.set(p.id, it)
      }
      if (list.length < 100) break
      await new Promise((r) => setTimeout(r, 300))
    }
  }
  return [...seen.values()]
}

const pools = { engines: {}, machines: {}, categories: {} }
for (const [slug, terms] of Object.entries(ENGINES)) {
  pools.engines[slug] = await collect(terms.map((t) => `search=${encodeURIComponent(t)}`), (it) => terms.some((t) => mentions(`${it.name} ${it.text}`, t)))
  console.log('engine', slug, pools.engines[slug].length)
}
for (const f of readdirSync(join(ROOT, 'content', 'machines'))) {
  const m = JSON.parse(readFileSync(join(ROOT, 'content', 'machines', f), 'utf8'))
  // model designations without notes in brackets; skip pure 2-digit grader names that collide with everything
  const models = [...new Set(m.models.map((x) => x.model.replace(/\s*\(.*$/, '').trim()))].filter((x) => x.length >= 3).slice(0, 10)
  pools.machines[m.slug] = await collect(
    models.map((x) => `search=${encodeURIComponent(x)}`),
    (it) => models.some((x) => mentions(`${it.name} ${it.text}`, x)),
    1,
  )
  console.log('machine', m.slug, pools.machines[m.slug].length)
}
for (const [slug, cfg] of Object.entries(CATEGORIES)) {
  const qs = []
  if (cfg.cat && !cfg.search) qs.push(`category=${cfg.cat}&orderby=popularity`)
  for (const s of cfg.search ?? []) qs.push(`search=${encodeURIComponent(s)}${cfg.cat ? `&category=${cfg.cat}` : ''}&orderby=popularity`)
  pools.categories[slug] = (await collect(qs, () => true, 1)).slice(0, 220)
  console.log('category', slug, pools.categories[slug].length)
}
writeFileSync(join(OUT, 'pools.json'), JSON.stringify(pools, null, 1))

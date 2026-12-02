/**
 * Checks the curated selection against the MEK Global catalogue and writes src/lib/data/part-numbers.json.
 *   node scripts/mekglobal-publish.mjs <selection.json>
 * selection.json: { engines: { slug: [{ sku, name, fits }] }, machines: {...}, categories: {...} }
 * Rules (anything failing is dropped and reported):
 *   - the SKU must exist in the collected pool for that page,
 *   - the Cat part number is taken from the catalogue title ("20R-9968 / ..."), never from the agent,
 *   - "fits" must appear literally in the catalogue title or description,
 *   - the product page must still be online and show the number.
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'

const ROOT = resolve(import.meta.dirname, '..')
const pools = JSON.parse(readFileSync(join(ROOT, '.research', 'mekglobal', 'pools.json'), 'utf8'))
const selection = JSON.parse(readFileSync(process.argv[2], 'utf8'))
const UA = { 'User-Agent': 'Mozilla/5.0 (compatible; MEKPartsCatalogueSync/1.0)' }
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const NUM = /^([0-9][0-9A-Z]{1,2}-[0-9]{4})\s*\//i

const out = { engines: {}, machines: {}, categories: {} }
const dropped = []
const seenGlobal = new Map()
let kept = 0

async function online(url, number) {
  for (let i = 0; i < 3; i++) {
    try {
      const r = await fetch(url, { headers: UA, signal: AbortSignal.timeout(30000) })
      if (!r.ok) return false
      return (await r.text()).toUpperCase().includes(number.toUpperCase())
    } catch {
      await new Promise((r) => setTimeout(r, 1500))
    }
  }
  return false
}

for (const group of ['engines', 'machines', 'categories']) {
  for (const [slug, items] of Object.entries(selection[group] ?? {})) {
    const pool = new Map((pools[group]?.[slug] ?? []).map((p) => [String(p.sku).toUpperCase(), p]))
    const list = []
    for (const it of items ?? []) {
      const p = pool.get(String(it.sku).toUpperCase())
      const why = (w) => dropped.push({ group, slug, sku: it.sku, why: w })
      if (!p) {
        why('not in pool')
        continue
      }
      const m = p.name.match(NUM)
      if (!m) {
        why('no part number in catalogue title')
        continue
      }
      const number = m[1].toUpperCase()
      if (list.some((x) => x.number === number)) continue
      const hay = `${p.name} ${p.text}`
      const fits = String(it.fits ?? '').trim()
      if (fits && !new RegExp(`(^|[^A-Za-z0-9])${esc(fits)}(?![0-9A-Za-z])`, 'i').test(hay)) {
        why(`fits "${fits}" not in catalogue text`)
        continue
      }
      if (!(await online(p.url, number))) {
        why('product page offline or without number')
        continue
      }
      const name = String(it.name).trim().replace(/\s+/g, ' ')
      list.push({
        number,
        compact: number.replace('-', ''),
        name,
        kind: /\breman\b/i.test(p.name) ? 'Reman' : 'New',
        fits,
        source: { url: p.url, title: p.name, publisher: 'MEK Global' },
      })
      seenGlobal.set(number, (seenGlobal.get(number) ?? 0) + 1)
      kept++
    }
    if (list.length) out[group][slug] = list
  }
}
writeFileSync(join(ROOT, 'src', 'lib', 'data', 'part-numbers.json'), JSON.stringify(out, null, 2) + '\n')
writeFileSync(join(ROOT, '.research', 'mekglobal', 'dropped.json'), JSON.stringify(dropped, null, 2))
const repeats = [...seenGlobal.entries()].filter(([, n]) => n > 2)
console.log(`kept ${kept}, dropped ${dropped.length}`)
console.log('per group:', Object.fromEntries(Object.entries(out).map(([g, v]) => [g, Object.values(v).reduce((n, l) => n + l.length, 0)])))
if (repeats.length) console.log('numbers on more than two pages:', repeats.map(([k, n]) => `${k}×${n}`).join(', '))
const why = {}
for (const d of dropped) why[d.why.replace(/".*"/, '"…"')] = (why[d.why.replace(/".*"/, '"…"')] ?? 0) + 1
console.log(why)

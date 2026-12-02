/**
 * Finds freely licensed photos of real Cat machines on Wikimedia Commons and writes candidate lists + contact sheets
 * to .research/commons/ for manual review.   node scripts/commons-candidates.mjs
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import sharp from 'sharp'

const ROOT = resolve(import.meta.dirname, '..')
const OUT = join(ROOT, '.research', 'commons')
mkdirSync(OUT, { recursive: true })
const UA = { 'User-Agent': 'ImageSourcingScript/1.0 (static website build; contact via site imprint)' }

const QUERIES = {
  excavators: ['Caterpillar 336 excavator', 'Caterpillar 320 excavator'],
  'hydraulic-mining-shovels': ['Caterpillar 6060 hydraulic shovel', 'Caterpillar 6040 shovel'],
  'wheel-loaders': ['Caterpillar 966 wheel loader', 'Caterpillar 980 wheel loader'],
  dozers: ['Caterpillar D9 bulldozer', 'Caterpillar D8T'],
  'off-highway-trucks': ['Caterpillar 793 haul truck', 'Caterpillar 777 dump truck'],
  'articulated-trucks': ['Caterpillar 745 articulated truck', 'Caterpillar 740 articulated hauler'],
  'motor-graders': ['Caterpillar 140M motor grader', 'Caterpillar 160 grader'],
  'wheel-tractor-scrapers': ['Caterpillar 637 scraper', 'Caterpillar 657 scraper'],
  'underground-mining-equipment': ['Caterpillar R1700 underground loader', 'Caterpillar underground mining loader'],
  pipelayers: ['Caterpillar pipelayer', 'Caterpillar 583 pipelayer'],
  compactors: ['Caterpillar CS56 compactor', 'Caterpillar vibratory soil compactor'],
  'cold-planers': ['Caterpillar PM620 cold planer', 'Caterpillar cold planer milling'],
  'asphalt-pavers': ['Caterpillar AP1055 paver', 'Caterpillar asphalt paver'],
  'backhoe-loaders': ['Caterpillar 432 backhoe loader', 'Caterpillar 428 backhoe'],
  'compact-loaders': ['Caterpillar 299D compact track loader', 'Caterpillar skid steer loader'],
  telehandlers: ['Caterpillar TH telehandler', 'Caterpillar telehandler'],
  'material-handlers': ['Caterpillar MH3024 material handler', 'Caterpillar material handler'],
}
// second round (node scripts/commons-candidates.mjs 2): types without a usable first-round photo
const ROUND = process.argv[2] === '2' ? '2' : ''
if (ROUND) {
  for (const k of Object.keys(QUERIES)) delete QUERIES[k]
  Object.assign(QUERIES, {
    'hydraulic-mining-shovels': ['Caterpillar 6015', 'Caterpillar 6050', 'Cat 6090', 'Caterpillar hydraulic mining shovel'],
    'wheel-loaders': ['Caterpillar 950 loader', 'Caterpillar 972 loader', 'Caterpillar 988'],
    dozers: ['Caterpillar D6 dozer', 'Caterpillar D10', 'Caterpillar D11'],
    'motor-graders': ['Caterpillar 12M grader', 'Caterpillar grader', 'Caterpillar 16M'],
    'wheel-tractor-scrapers': ['Caterpillar 631 scraper', 'Caterpillar 623 scraper', 'Caterpillar scraper'],
    'underground-mining-equipment': ['Caterpillar R1300', 'Caterpillar R2900', 'Caterpillar AD30', 'Caterpillar underground'],
    pipelayers: ['Caterpillar 589 pipelayer', 'Caterpillar 587', 'Caterpillar sideboom', 'pipelayer Cat'],
    'compact-loaders': ['Caterpillar 259 compact track loader', 'Caterpillar 262 skid steer', 'Cat skid steer'],
    'backhoe-loaders': ['Caterpillar 420F', 'Caterpillar 444', 'Caterpillar backhoe loader'],
  })
}
const OK_LICENSE = /^(cc0|cc[- ]by(-sa)?[- ][\d.]+|public domain|pd)/i

async function search(q) {
  const u = new URL('https://commons.wikimedia.org/w/api.php')
  Object.entries({
    action: 'query', format: 'json', generator: 'search', gsrsearch: `${q} filetype:bitmap`, gsrnamespace: '6', gsrlimit: '10',
    prop: 'imageinfo', iiprop: 'url|size|extmetadata|mime', iiurlwidth: '1600',
  }).forEach(([k, v]) => u.searchParams.set(k, v))
  let j
  for (let attempt = 0; ; attempt++) {
    await new Promise((r) => setTimeout(r, 2500 + attempt * 5000))
    const text = await (await fetch(u, { headers: UA })).text()
    try {
      j = JSON.parse(text)
      break
    } catch {
      if (attempt > 4) throw new Error(`rate-limited: ${text.slice(0, 80)}`)
    }
  }
  return Object.values(j.query?.pages ?? {}).sort((a, b) => a.index - b.index).map((p) => {
    const ii = p.imageinfo?.[0] ?? {}
    const m = ii.extmetadata ?? {}
    const strip = (s) => (s ?? '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim()
    return {
      title: p.title, page: ii.descriptionurl, thumb: ii.thumburl, width: ii.width, height: ii.height, mime: ii.mime,
      license: strip(m.LicenseShortName?.value), licenseUrl: m.LicenseUrl?.value ?? null, author: strip(m.Artist?.value).slice(0, 120),
    }
  })
}

const result = {}
for (const [slug, qs] of Object.entries(QUERIES)) {
  const seen = new Set()
  const list = []
  for (const q of qs) {
    for (const c of await search(q)) {
      if (seen.has(c.title) || !c.thumb || !/jpe?g|png|webp/.test(c.mime ?? '')) continue
      if (!OK_LICENSE.test(c.license) || c.width < 1200 || c.width < c.height) continue
      seen.add(c.title)
      list.push(c)
    }
  }
  result[slug] = list.slice(0, 6)
  console.log(slug, result[slug].length)
}
writeFileSync(join(OUT, `candidates${ROUND}.json`), JSON.stringify(result, null, 2))

// contact sheets: one row per machine type, up to 6 tiles
const W = 300, H = 225, COLS = 6
const slugs = Object.keys(result)
for (let part = 0; part < 2; part++) {
  const rowsSlugs = slugs.slice(part * 9, part * 9 + 9)
  const comps = []
  for (const [r, slug] of rowsSlugs.entries()) {
    for (const [c, cand] of result[slug].entries()) {
      try {
        await new Promise((r) => setTimeout(r, 1500))
        const buf = Buffer.from(await (await fetch(cand.thumb, { headers: UA })).arrayBuffer())
        const tile = await sharp(buf).resize(W, H, { fit: 'cover' }).toBuffer()
        const label = Buffer.from(`<svg width="${W}" height="${H}"><rect width="${W}" height="22" fill="#000" opacity=".75"/><text x="5" y="16" font-size="14" fill="#fff" font-family="Arial">${slug.slice(0, 22)} ${c}</text></svg>`)
        comps.push({ input: await sharp(tile).composite([{ input: label }]).toBuffer(), left: c * W, top: r * H })
      } catch (e) {
        console.warn('skip', slug, c, e.message)
      }
    }
  }
  await sharp({ create: { width: W * COLS, height: H * rowsSlugs.length, channels: 3, background: '#222' } })
    .composite(comps).jpeg({ quality: 80 }).toFile(join(OUT, `sheet${ROUND}-${part}.jpg`))
}
console.log('done')

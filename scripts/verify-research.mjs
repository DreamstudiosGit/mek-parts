/**
 * Mechanical source check for researched part numbers and project fleets. Nothing is published unless the exact
 * strings are found on the cited page.
 *   node scripts/verify-research.mjs <candidates.json> <out-dir>
 * candidates.json: { engines: [...], machines: [...], fleets: [...] }
 * Writes <out-dir>/checked.json ({ engines, machines, fleets, rejected }).
 */
import { execFileSync } from 'node:child_process'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const [input, outDir] = process.argv.slice(2)
if (!input || !outDir) throw new Error('usage: node scripts/verify-research.mjs <candidates.json> <out-dir>')
mkdirSync(outDir, { recursive: true })
const data = JSON.parse(readFileSync(input, 'utf8'))

/** Part numbers only count from Caterpillar itself or official Cat dealers. */
const PART_SOURCES = [
  'cat.com', 'caterpillar.com',
  'finning.com', 'toromontcat.com', 'toromont.com', 'ringpower.com', 'warrencat.com', 'miltoncat.com', 'zeppelin-cat.de', 'zeppelin.com',
  'hawthornecat.com', 'holtcat.com', 'thompsontractor.com', 'foleyinc.com', 'foleyeq.com', 'petersoncat.com', 'wheelercat.com', 'quinncompany.com',
  'zieglercat.com', 'mustangcat.com', 'westrac.com.au', 'westrac.com', 'hastingsdeering.com.au', 'clevelandbrothers.com', 'carolinacat.com',
  'louisianacat.com', 'hopenn.com', 'wagnerequipment.com', 'blanchardmachinery.com', 'fabickcat.com', 'ncmachinery.com', 'empire-cat.com',
  'alban.com', 'albancat.com', 'carterlumber.com', 'cartermachinery.com', 'patten-cat.com', 'altorfer.com', 'martintractor.com', 'whayne.com',
  'boydcat.com', 'michigancat.com', 'ohiocat.com', 'wyomingcat.com', 'mackaycat.com', 'barloworld-equipment.com', 'mantracgroup.com', 'eneria.com',
  'pon-cat.com', 'bergerat-monnoyeur.com', 'unatrac.com', 'gmmco.in', 'tractafric.com', 'altaaqa.com', 'al-bahar.com', 'kellytractor.com', 'yancey.com', 'yanceybros.com',
]
/** public-sector tender documents and manuals that list Cat part numbers */
const PUBLIC_SECTOR = /.(gov|mil)(.[a-z]{2})?$|.gob.[a-z]{2}$|.gouv.[a-z]{2}$|.gc.ca$|.europa.eu$/
const isPublic = (url) => {
  try {
    return PUBLIC_SECTOR.test(new URL(url).hostname)
  } catch {
    return false
  }
}
const hostOk = (url, list) => {
  try {
    const h = new URL(url).hostname.replace(/^www\./, '')
    return list.some((d) => h === d || h.endsWith(`.${d}`))
  } catch {
    return false
  }
}

const cache = new Map()
let n = 0
async function pageText(url) {
  if (cache.has(url)) return cache.get(url)
  const job = (async () => {
    const res = await fetch(url, {
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; ContentSourceCheck/1.0)', Accept: 'text/html,application/pdf,*/*' },
      signal: AbortSignal.timeout(45000),
      redirect: 'follow',
    })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const buf = Buffer.from(await res.arrayBuffer())
    if (buf.subarray(0, 5).toString() === '%PDF-') {
      const pdf = join(outDir, `src-${++n}.pdf`)
      writeFileSync(pdf, buf)
      return execFileSync('pdftotext', ['-layout', '-q', pdf, '-'], { maxBuffer: 80 * 1024 * 1024 }).toString()
    }
    return buf
      .toString('utf8')
      .replace(/<(style|noscript)[\s\S]*?<\/\1>/gi, ' ')
      .replace(/<script(?![^>]*json)[\s\S]*?<\/script>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/&nbsp;|&#160;/g, ' ')
      .replace(/&amp;/g, '&')
      .replace(/&#8209;|&#8211;|[‐-―−]/g, '-')
  })()
  cache.set(url, job)
  return job
}

const flat = (s) => s.replace(/[‐-―−]/g, '-').replace(/\s+/g, ' ')
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const word = (s) => new RegExp(`(^|[^A-Za-z0-9])${esc(s)}(?![A-Za-z0-9])`, 'i')
const positions = (re, text) => [...text.matchAll(new RegExp(re.source, `${re.flags.replace('g', '')}g`))].map((m) => m.index)

const NAME_WORDS = ['filter', 'separator', 'injector', 'pump', 'turbo', 'gasket', 'seal', 'tip', 'tooth', 'teeth', 'adapter', 'edge', 'bit', 'belt', 'thermostat', 'element', 'breather', 'kit', 'sensor', 'hose', 'roller', 'idler', 'sprocket', 'segment', 'shoe', 'link', 'starter', 'alternator', 'cartridge', 'strainer', 'liner', 'piston', 'ring', 'bearing', 'valve', 'solenoid', 'fan', 'radiator', 'core']
const OTHER_BRANDS = /komatsu|liebherr|hitachi|volvo|belaz|sandvik|epiroc|sany|xcmg|terex|bucyrus|doosan|hyundai/i

const rejected = []
const reject = (kind, item, why) => {
  rejected.push({ kind, why, item })
  return null
}

async function checkPart(kind, p) {
  const num = String(p.number).trim().toUpperCase()
  if (!/^[0-9][0-9A-Z]{1,2}-?[0-9]{4}$/.test(num)) return reject(kind, p, 'not a Cat part number format')
  const dashed = num.includes('-') ? num : `${num.slice(0, -4)}-${num.slice(-4)}`
  if (!hostOk(p.sourceUrl, [...PART_SOURCES, 'scene7.com']) && !isPublic(p.sourceUrl))
    return reject(kind, p, 'source is not Caterpillar, a listed Cat dealer or a public body')
  if (/scene7.com/.test(p.sourceUrl) && !/caterpillar/i.test(p.sourceUrl)) return reject(kind, p, 'not a Caterpillar asset')
  let text
  try {
    text = flat(await pageText(p.sourceUrl))
  } catch (e) {
    return reject(kind, p, `source not readable: ${e.message.slice(0, 80)}`)
  }
  const [a, b] = dashed.split('-')
  const at = positions(new RegExp(`(?<![A-Za-z0-9])${esc(a)}[- ]?${esc(b)}(?![0-9])`, 'i'), text)
  if (!at.length) return reject(kind, p, 'number not on page')
  const key = NAME_WORDS.filter((w) => String(p.name).toLowerCase().includes(w))
  if (!key.length) return reject(kind, p, 'part name has no checkable keyword')
  const near = at.some((i) => key.some((w) => text.slice(Math.max(0, i - 350), i + 350).toLowerCase().includes(w)))
  if (!near) return reject(kind, p, 'part name not next to the number')
  const models = String(p.fits).match(/[A-Z]{0,3}\d{1,4}(?:\.\d)?[A-Z]{0,3}(?:-\d+)?/gi) ?? []
  const model = models.find((m) => m.length >= 2 && word(m).test(text))
  if (!model) return reject(kind, p, 'engine/model not on page')
  return { target: p.target, number: dashed, name: String(p.name).trim(), fits: String(p.fits).trim(), sourceUrl: p.sourceUrl, publisher: p.publisher, title: p.title, context: text.slice(Math.max(0, at[0] - 220), at[0] + 220) }
}

async function checkFleet(f) {
  if (/wikipedia\.org|facebook|linkedin|youtube/i.test(f.sourceUrl)) return reject('fleet', f, 'source type not accepted')
  let text
  try {
    text = flat(await pageText(f.sourceUrl))
  } catch (e) {
    return reject('fleet', f, `source not readable: ${e.message.slice(0, 80)}`)
  }
  const projectWord = String(f.project).split(/[^A-Za-zÀ-ÿ0-9'-]+/).filter((w) => w.length > 3 && !/mine|project|gold|copper|open|phase|expansion|operation/i.test(w))[0] ?? String(f.project)
  if (!word(projectWord).test(text)) return reject('fleet', f, 'project name not on page')
  const found = (f.models ?? []).filter((m) => m && new RegExp(esc(String(m).trim()).replace(/[- ]/g, '[- ]?'), 'i').test(text))
  if (!found.length) return reject('fleet', f, 'none of the models/size classes on page')
  if (found.length < (f.models ?? []).length) return reject('fleet', f, `some models not on page: ${(f.models ?? []).filter((m) => !found.includes(m)).join(', ')}`)
  const at = found.flatMap((m) => positions(new RegExp(esc(String(m).trim()).replace(/[- ]/g, '[- ]?'), 'i'), text))
  if (f.catNamed && !at.some((i) => /\bCat\b|Caterpillar/i.test(text.slice(Math.max(0, i - 700), i + 700)))) return reject('fleet', f, 'Cat not named near the models')
  if (OTHER_BRANDS.test(f.equipment)) return reject('fleet', f, 'names another manufacturer')
  if (!f.catNamed && at.every((i) => OTHER_BRANDS.test(text.slice(Math.max(0, i - 250), i + 250)))) return reject('fleet', f, 'size class belongs to another manufacturer')
  return { ...f, context: at.slice(0, 3).map((i) => text.slice(Math.max(0, i - 260), i + 260)).join(' … ') }
}

async function run(list, fn) {
  const out = []
  const queue = [...(list ?? [])]
  await Promise.all(
    Array.from({ length: 6 }, async () => {
      while (queue.length) {
        const r = await fn(queue.shift())
        if (r) out.push(r)
      }
    }),
  )
  return out
}

const engines = await run(data.engines, (p) => checkPart('engine', p))
const machines = await run(data.machines, (p) => checkPart('machine', p))
const fleets = await run(data.fleets, checkFleet)
writeFileSync(join(outDir, 'checked.json'), JSON.stringify({ engines, machines, fleets, rejected }, null, 2))
const why = {}
for (const r of rejected) why[`${r.kind}: ${r.why.split(':')[0]}`] = (why[`${r.kind}: ${r.why.split(':')[0]}`] ?? 0) + 1
console.log(`passed — engine numbers ${engines.length}/${data.engines?.length ?? 0}, machine numbers ${machines.length}/${data.machines?.length ?? 0}, fleets ${fleets.length}/${data.fleets?.length ?? 0}`)
console.log(why)

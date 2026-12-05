/**
 * Construction and mining indicators of one country from the Eurostat dissemination API.
 *
 *   node scripts/market/fetch-eurostat.mjs portugal [--from 2015]
 *     -> content/market/indicators/portugal.json
 *
 * The indicators are defined once, in content/market/indicator-defs.json. Eurostat's observation
 * flags are kept (p = provisional, e = estimated, b = break in series, c = confidential, ...), so a
 * provisional year can be shown as such. A year without an observation is stored as null.
 */
import { join } from 'node:path'
import { MARKET, getJson, iso2Of, jsonStat, logChange, query, readJson, today, writeJson } from './lib.mjs'

const API = 'https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data'
/** Eurostat uses EL for Greece; every other code equals ISO 3166 alpha-2. */
const geoOf = (iso2) => (iso2 === 'GR' ? 'EL' : iso2)

const args = process.argv.slice(2)
const opt = (name) => {
  const i = args.indexOf(`--${name}`)
  return i >= 0 ? args[i + 1] : undefined
}
const slug = args[0]
if (!slug || slug.startsWith('--')) {
  console.error('usage: node scripts/market/fetch-eurostat.mjs <country-slug> [--from 2015]')
  process.exit(1)
}
const from = Number(opt('from') ?? 2015)
const geo = geoOf(await iso2Of(slug))
const defs = readJson(join(MARKET, 'indicator-defs.json')).indicators

const series = {}
let firstYear = Infinity
let lastYear = 0
const raw = []
for (const def of defs) {
  const url = query(`${API}/${def.dataset}`, { format: 'JSON', geo, ...def.params, sinceTimePeriod: from })
  let stat
  try {
    stat = jsonStat(await getJson(url))
  } catch (e) {
    console.log(`  ! ${def.id}: not available for ${geo} (${e.message.slice(0, 120)})`)
    continue
  }
  const sel = { freq: 'A', geo, ...def.params }
  const points = stat
    .codes('time')
    .map((t) => ({ year: Number(t), value: stat.get({ ...sel, time: t }), flag: stat.status({ ...sel, time: t }) }))
    .filter((p) => p.value !== null || p.flag)
  if (!points.some((p) => p.value !== null)) {
    console.log(`  ! ${def.id}: no observations for ${geo}`)
    continue
  }
  for (const p of points) {
    firstYear = Math.min(firstYear, p.year)
    lastYear = Math.max(lastYear, p.year)
  }
  raw.push({ def, url, stat, points })
}

const years = []
for (let y = firstYear; y <= lastYear; y++) years.push(y)
for (const { def, url, stat, points } of raw) {
  const at = (y) => points.find((p) => p.year === y)
  series[def.id] = {
    label: def.label,
    unit: def.unit,
    decimals: def.decimals,
    definition: def.definition,
    dataset: { id: def.dataset, label: stat.label, updated: stat.updated },
    query: url,
    values: years.map((y) => at(y)?.value ?? null),
    flags: years.map((y) => at(y)?.flag ?? null),
  }
}

const file = join(MARKET, 'indicators', `${slug}.json`)
const previous = readJson(file)
const data = { schema: 1, country: slug, geo, source: 'eurostat', retrieved: today(), years, series }
writeJson(file, data)
const newest = Object.values(series)
  .map((s) => s.dataset.updated)
  .sort()
  .at(-1)
const entry = logChange({ file, dataset: 'indicators', country: slug, previous, current: data, dataKeys: ['series'], sourceUpdated: newest })
console.log(`✓ ${slug}: ${Object.keys(series).length}/${defs.length} indicators, ${years[0]}–${years.at(-1)}`)
console.log(entry ? `  change log: ${entry.change}, +${entry.valuesAdded} / ~${entry.valuesRevised} / -${entry.valuesRemoved}` : '  no value changed since the last import')

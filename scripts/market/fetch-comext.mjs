/**
 * Trade in construction machinery and parts of one EU Member State, from Eurostat Comext
 * (dataset DS-045409, "EU trade since 1988 by HS2-4-6 and CN8"), annual values.
 *
 *   node scripts/market/fetch-comext.mjs portugal            -> content/market/trade/portugal.json
 *   node scripts/market/fetch-comext.mjs portugal --from 2015 --to 2025
 *   node scripts/market/fetch-comext.mjs --eu                -> content/market/trade/_eu.json (all reporters, group level)
 *
 * Which product codes are read and how they are grouped is defined once, in
 * content/market/product-groups.json. Comext covers EU Member States as reporters only.
 * Re-running the script overwrites the file and records every changed value in changelog.json.
 */
import { join } from 'node:path'
import { MARKET, getJson, iso2Of, jsonStat, logChange, query, readJson, today, writeJson } from './lib.mjs'

const API = 'https://ec.europa.eu/eurostat/api/comext/dissemination/statistics/1.0/data/DS-045409'
const FLOWS = { import: '1', export: '2' }
const EU27 = ['AT', 'BE', 'BG', 'CY', 'CZ', 'DE', 'DK', 'EE', 'ES', 'FI', 'FR', 'GR', 'HR', 'HU', 'IE', 'IT', 'LT', 'LU', 'LV', 'MT', 'NL', 'PL', 'PT', 'RO', 'SE', 'SI', 'SK']
/** Partner codes that are aggregates, not countries. */
const AGGREGATE = /^(WORLD|INT_|EXT_|EU|EA)/

const args = process.argv.slice(2)
const opt = (name) => {
  const i = args.indexOf(`--${name}`)
  return i >= 0 ? args[i + 1] : undefined
}
const from = Number(opt('from') ?? 2015)

const cfg = readJson(join(MARKET, 'product-groups.json'))
const HS6 = cfg.products.map((p) => p.code)
const CN8 = cfg.products.flatMap((p) => p.cn8)
const HEADINGS = [...new Set(cfg.groups.map((g) => g.heading).filter((h) => h && !HS6.includes(h)))]
/** Codes for which the partner breakdown is stored: every code a product group is summed from. */
const PARTNER_CODES = [...new Set(cfg.groups.flatMap((g) => g.sumOf))]

/** The current calendar year is cumulative-to-date in Comext, so the last complete year is the one before. */
const lastCompleteYear = (updated) => Number(updated.slice(0, 4)) - 1

async function country(slug) {
  const reporter = await iso2Of(slug)
  if (!EU27.includes(reporter)) throw new Error(`${slug} (${reporter}) is not an EU reporter in Comext; this script covers EU Member States only`)
  const queries = []

  // 1) product series against the world and split into intra-EU and extra-EU
  const q1 = query(API, {
    format: 'JSON',
    freq: 'A',
    reporter,
    partner: ['WORLD', 'INT_EU27_2020', 'EXT_EU27_2020'],
    product: [...HEADINGS, ...HS6, ...CN8],
    flow: Object.values(FLOWS),
    indicators: ['VALUE_IN_EUROS', 'QUANTITY_IN_100KG', 'SUPPLEMENTARY_QUANTITY'],
    sinceTimePeriod: from,
  })
  queries.push(q1)
  const a = jsonStat(await getJson(q1))
  const to = Number(opt('to') ?? lastCompleteYear(a.updated))
  const years = []
  for (let y = from; y <= to; y++) years.push(y)

  const cell = (stat, product, flow, partner, indicators) =>
    years.map((y) => stat.get({ freq: 'A', reporter, partner, product, flow: FLOWS[flow], indicators, time: String(y) }))
  const series = {}
  for (const flow of Object.keys(FLOWS)) {
    series[flow] = {}
    for (const code of [...HEADINGS, ...HS6, ...CN8]) {
      const value = cell(a, code, flow, 'WORLD', 'VALUE_IN_EUROS')
      const kg100 = cell(a, code, flow, 'WORLD', 'QUANTITY_IN_100KG')
      const units = cell(a, code, flow, 'WORLD', 'SUPPLEMENTARY_QUANTITY')
      const entry = {
        value,
        intraEU: cell(a, code, flow, 'INT_EU27_2020', 'VALUE_IN_EUROS'),
        extraEU: cell(a, code, flow, 'EXT_EU27_2020', 'VALUE_IN_EUROS'),
        tonnes: kg100.map((v) => (v === null ? null : Math.round(v) / 10)),
      }
      // number of items is published at eight-digit level only
      if (units.some((v) => v !== null)) entry.units = units
      series[flow][code] = entry
    }
  }

  // 2) partner countries for the codes the product groups are built from
  const q2 = query(API, {
    format: 'JSON',
    freq: 'A',
    reporter,
    product: PARTNER_CODES,
    flow: Object.values(FLOWS),
    indicators: 'VALUE_IN_EUROS',
    sinceTimePeriod: from,
  })
  queries.push(q2)
  const b = jsonStat(await getJson(q2))
  const partnerLabels = {}
  const partners = {}
  for (const flow of Object.keys(FLOWS)) {
    partners[flow] = {}
    for (const code of PARTNER_CODES) {
      const rows = {}
      for (const p of b.codes('partner')) {
        if (AGGREGATE.test(p)) continue
        const v = cell(b, code, flow, p, 'VALUE_IN_EUROS')
        if (v.every((x) => x === null || x === 0)) continue
        rows[p] = v
        partnerLabels[p] = b.labels('partner')[p]
      }
      partners[flow][code] = Object.fromEntries(Object.entries(rows).sort(([x], [y]) => x.localeCompare(y)))
    }
  }

  // consistency checks: a heading equals the sum of its subheadings, a subheading the sum of its CN8 lines
  const checks = []
  const sum = (flow, codes, i) => codes.reduce((s, c) => s + (series[flow][c]?.value[i] ?? 0), 0)
  for (const flow of Object.keys(FLOWS)) {
    for (const g of cfg.groups.filter((x) => x.heading && x.sumOf.length > 1)) {
      const diffs = years.map((_, i) => Math.abs((series[flow][g.heading].value[i] ?? 0) - sum(flow, g.sumOf, i)))
      checks.push({ check: `${flow}: ${g.heading} = sum of its subheadings`, maxDifferenceEur: Math.max(...diffs) })
    }
    for (const p of cfg.products.filter((x) => x.cn8.length)) {
      const diffs = years.map((_, i) => Math.abs((series[flow][p.code].value[i] ?? 0) - sum(flow, p.cn8, i)))
      checks.push({ check: `${flow}: ${p.code} = sum of CN8 lines ${p.cn8.join('+')}`, maxDifferenceEur: Math.max(...diffs) })
    }
    for (const code of PARTNER_CODES) {
      const diffs = years.map((_, i) => {
        const total = Object.values(partners[flow][code]).reduce((s, v) => s + (v[i] ?? 0), 0)
        return Math.abs((series[flow][code].value[i] ?? 0) - total)
      })
      checks.push({ check: `${flow}: ${code} world total = sum of partner countries`, maxDifferenceEur: Math.max(...diffs) })
    }
  }

  const labels = {}
  for (const code of [...HEADINGS, ...HS6, ...CN8]) labels[code] = a.labels('product')[code] ?? null

  const file = join(MARKET, 'trade', `${slug}.json`)
  const previous = readJson(file)
  const data = {
    schema: 1,
    country: slug,
    reporter: { code: reporter, label: a.labels('reporter')[reporter] },
    source: 'eurostat-comext',
    dataset: { id: 'DS-045409', label: a.label, updated: a.updated },
    retrieved: today(),
    currency: 'EUR',
    years,
    queries,
    labels,
    partnerLabels: Object.fromEntries(Object.entries(partnerLabels).sort(([x], [y]) => x.localeCompare(y))),
    series,
    partners,
    checks,
  }
  writeJson(file, data)
  const entry = logChange({ file, dataset: 'trade', country: slug, previous, current: data, dataKeys: ['series', 'partners'], sourceUpdated: a.updated })
  const worst = Math.max(...checks.map((c) => c.maxDifferenceEur))
  console.log(`✓ ${slug}: ${years[0]}–${years.at(-1)}, dataset updated ${a.updated}, largest check difference EUR ${worst}`)
  console.log(entry ? `  change log: ${entry.change}, +${entry.valuesAdded} / ~${entry.valuesRevised} / -${entry.valuesRemoved}` : '  no value changed since the last import')
  for (const c of checks.filter((x) => x.maxDifferenceEur > 1)) console.log(`  ! ${c.check}: differs by up to EUR ${c.maxDifferenceEur}`)
}

/** Group-level imports and exports of all EU reporters, for rankings and comparisons. */
async function eu() {
  const q = query(API, {
    format: 'JSON',
    freq: 'A',
    reporter: EU27,
    partner: 'WORLD',
    product: PARTNER_CODES,
    flow: Object.values(FLOWS),
    indicators: 'VALUE_IN_EUROS',
    sinceTimePeriod: from,
  })
  const a = jsonStat(await getJson(q))
  const to = Number(opt('to') ?? lastCompleteYear(a.updated))
  const years = []
  for (let y = from; y <= to; y++) years.push(y)
  const reporters = {}
  for (const r of EU27) {
    reporters[r] = { label: a.labels('reporter')[r], import: {}, export: {} }
    for (const flow of Object.keys(FLOWS))
      for (const code of PARTNER_CODES)
        reporters[r][flow][code] = years.map((y) => a.get({ freq: 'A', reporter: r, partner: 'WORLD', product: code, flow: FLOWS[flow], indicators: 'VALUE_IN_EUROS', time: String(y) }))
  }
  const file = join(MARKET, 'trade', '_eu.json')
  const previous = readJson(file)
  const data = {
    schema: 1,
    scope: 'EU27 Member States as reporters, partner: all countries of the world',
    source: 'eurostat-comext',
    dataset: { id: 'DS-045409', label: a.label, updated: a.updated },
    retrieved: today(),
    currency: 'EUR',
    years,
    queries: [q],
    reporters,
  }
  writeJson(file, data)
  const entry = logChange({ file, dataset: 'trade-eu', country: null, previous, current: data, dataKeys: ['reporters'], sourceUpdated: a.updated })
  console.log(`✓ EU overview: ${EU27.length} reporters, ${years[0]}–${years.at(-1)}, dataset updated ${a.updated}`)
  console.log(entry ? `  change log: ${entry.change}, +${entry.valuesAdded} / ~${entry.valuesRevised} / -${entry.valuesRemoved}` : '  no value changed since the last import')
}

if (args.includes('--eu')) await eu()
else if (args[0] && !args[0].startsWith('--')) await country(args[0])
else {
  console.error('usage: node scripts/market/fetch-comext.mjs <country-slug> [--from 2015] [--to 2025] | --eu')
  process.exit(1)
}

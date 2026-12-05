/**
 * Validates content JSON files against the zod schemas.
 *   node scripts/validate-content.ts                 -> validate everything in /content
 *   node scripts/validate-content.ts content/countries/zambia.json [...more files]
 * Exit code 1 if any file fails.
 */
import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { join, basename, dirname, resolve, relative } from 'node:path'
import {
  ComboSchema,
  ContinentSchema,
  CountrySchema,
  EngineSchema,
  GuideSchema,
  IndustrySchema,
  MachineTypeSchema,
  PartCategorySchema,
} from '../src/lib/content/schema.ts'
import { FamilySchema, ModelSchema, type Family, type Model } from '../src/lib/content/kb-schema.ts'
import { COMBOS } from '../src/lib/content/taxonomy.ts'
import {
  ChangelogSchema,
  EuTradeSchema,
  IndicatorsSchema,
  MarketCountrySchema,
  MarketSourcesSchema,
  ProductGroupsSchema,
  TradeSchema,
} from '../src/lib/market/schema.ts'

const ROOT = resolve(import.meta.dirname, '..')
const CONTENT = join(ROOT, 'content')

const SCHEMAS = {
  engines: EngineSchema,
  machines: MachineTypeSchema,
  industries: IndustrySchema,
  categories: PartCategorySchema,
  continents: ContinentSchema,
  countries: CountrySchema,
  combos: ComboSchema,
  guides: GuideSchema,
  families: FamilySchema,
  models: ModelSchema,
} as const

type Folder = keyof typeof SCHEMAS

function listAll(): string[] {
  const out: string[] = []
  for (const folder of Object.keys(SCHEMAS)) {
    const dir = join(CONTENT, folder)
    if (!existsSync(dir)) continue
    for (const f of readdirSync(dir)) if (f.endsWith('.json')) out.push(join(dir, f))
  }
  return out
}

function validate(file: string): string[] {
  const abs = resolve(file)
  const folder = basename(dirname(abs)) as Folder
  const schema = SCHEMAS[folder]
  if (!schema) return [`unknown content folder "${folder}" (expected one of ${Object.keys(SCHEMAS).join(', ')})`]
  let data: unknown
  try {
    data = JSON.parse(readFileSync(abs, 'utf8').replace(/^﻿/, ''))
  } catch (e) {
    return [`invalid JSON: ${(e as Error).message}`]
  }
  const res = schema.safeParse(data)
  const errors: string[] = []
  if (!res.success) {
    for (const issue of res.error.issues) errors.push(`${issue.path.join('.') || '(root)'}: ${issue.message}`)
    return errors
  }
  const d = res.data as Record<string, unknown>
  const name = basename(abs, '.json')
  if (folder === 'combos') {
    const c = d as { country: string; industry: string }
    if (name !== `${c.country}--${c.industry}`) errors.push(`filename must be "${c.country}--${c.industry}.json"`)
    if (!COMBOS.some((x) => x.country === c.country && x.industry === c.industry))
      errors.push(`combo ${c.country}/${c.industry} is not listed in COMBOS (taxonomy.ts)`)
  } else if (d.slug !== name) {
    errors.push(`filename "${name}.json" must equal slug "${String(d.slug)}"`)
  }
  if (folder === 'countries') {
    const c = d as { slug: string; neighbors: string[] }
    if (c.neighbors.includes(c.slug)) errors.push('neighbors must not include the country itself')
  }
  // duplicate source URLs pointing to obviously generic homepages are a smell, not an error
  const json = JSON.stringify(d)
  if (/wikipedia\.org/i.test(json)) errors.push('Wikipedia is not an accepted source — use primary sources')
  if (/TODO|lorem ipsum|\[citation/i.test(json)) errors.push('placeholder text found (TODO / lorem ipsum / [citation)')
  return errors
}

/**
 * Cross-file checks of the equipment reference: every model belongs to an existing family of the
 * same machine type, generations are ordered without duplicates, predecessor/successor links
 * resolve, and every serial prefix named for a part is documented on the model itself.
 */
function validateKb(): string[] {
  const read = <T>(folder: 'families' | 'models'): T[] => {
    const dir = join(CONTENT, folder)
    if (!existsSync(dir)) return []
    const out: T[] = []
    for (const f of readdirSync(dir)) {
      if (!f.endsWith('.json')) continue
      try {
        const res = SCHEMAS[folder].safeParse(JSON.parse(readFileSync(join(dir, f), 'utf8').replace(/^﻿/, '')))
        if (res.success) out.push(res.data as T)
      } catch {
        /* reported by validate() */
      }
    }
    return out
  }
  const families = read<Family>('families')
  const models = read<Model>('models')
  const errors: string[] = []
  const bySlug = new Map(models.map((m) => [m.slug, m]))
  for (const m of models) {
    const at = `models/${m.slug}.json`
    const fam = families.find((f) => f.slug === m.family)
    if (!fam) errors.push(`${at}: family "${m.family}" has no (valid) file in content/families/`)
    else if (fam.machineType !== m.machineType) errors.push(`${at}: machineType "${m.machineType}" differs from its family ("${fam.machineType}")`)
    for (const [key, ref] of [
      ['predecessor', m.predecessor],
      ['successor', m.successor],
    ] as const) {
      if (ref?.slug && !bySlug.has(ref.slug)) errors.push(`${at}: ${key}.slug "${ref.slug}" has no (valid) file in content/models/ — use null until it exists`)
    }
    const own = new Set(m.serialPrefixes.map((p) => p.prefix))
    const seen = new Set<string>()
    for (const p of m.parts) {
      for (const px of p.prefixes) if (!own.has(px)) errors.push(`${at}: part ${p.number} names serial prefix ${px}, which is missing in serialPrefixes`)
      const k = `${p.number}|${p.scope}`
      if (seen.has(k)) errors.push(`${at}: part ${p.number} is listed twice with the same scope`)
      seen.add(k)
    }
    const dup = m.serialPrefixes.map((p) => `${p.prefix}|${p.appliesTo}`).filter((k, i, a) => a.indexOf(k) !== i)
    if (dup.length) errors.push(`${at}: duplicate serial prefix entries ${[...new Set(dup)].join(', ')}`)
  }
  for (const f of families) {
    const orders = models.filter((m) => m.family === f.slug).map((m) => m.order)
    if (new Set(orders).size !== orders.length) errors.push(`families/${f.slug}.json: two models of this family share the same "order"`)
    const years = f.milestones.map((x) => x.year)
    if (years.some((y, i) => i > 0 && y < years[i - 1])) errors.push(`families/${f.slug}.json: milestones must be sorted oldest first`)
  }
  return errors
}

/**
 * Market data (content/market): every file matches its schema, the import checks hold, the
 * editorial file of a country points at existing series and models, and its texts were reviewed
 * against the data vintage that is published with them.
 */
function validateMarket(): string[] {
  const dir = join(CONTENT, 'market')
  if (!existsSync(dir)) return []
  const errors: string[] = []
  const load = <T>(rel: string, schema: { safeParse: (v: unknown) => { success: boolean; data?: unknown; error?: { issues: { path: PropertyKey[]; message: string }[] } } }): T | null => {
    const file = join(dir, rel)
    if (!existsSync(file)) return null
    let json: unknown
    try {
      json = JSON.parse(readFileSync(file, 'utf8').replace(/^\uFEFF/, ''))
    } catch (e) {
      errors.push(`market/${rel}: invalid JSON: ${(e as Error).message}`)
      return null
    }
    const res = schema.safeParse(json)
    if (!res.success) {
      for (const i of res.error!.issues.slice(0, 12)) errors.push(`market/${rel}: ${i.path.join('.') || '(root)'}: ${i.message}`)
      return null
    }
    if (/wikipedia\.org/i.test(JSON.stringify(json))) errors.push(`market/${rel}: Wikipedia is not an accepted source`)
    return res.data as T
  }
  type Trade = import('../src/lib/market/schema.ts').Trade
  type Indicators = import('../src/lib/market/schema.ts').Indicators
  type MarketCountry = import('../src/lib/market/schema.ts').MarketCountry
  type MarketSources = import('../src/lib/market/schema.ts').MarketSources

  const groups = load<import('../src/lib/market/schema.ts').ProductGroups>('product-groups.json', ProductGroupsSchema)
  const sources = load<MarketSources>('sources.json', MarketSourcesSchema)
  load('changelog.json', ChangelogSchema)
  load('trade/_eu.json', EuTradeSchema)
  if (groups) {
    const known = new Set(groups.products.map((p) => p.code))
    const used = groups.groups.flatMap((g) => g.sumOf)
    for (const c of used) if (!known.has(c)) errors.push(`market/product-groups.json: group code ${c} has no entry in products`)
    const twice = used.filter((c, i) => used.indexOf(c) !== i)
    if (twice.length) errors.push(`market/product-groups.json: codes counted in two groups: ${[...new Set(twice)].join(', ')}`)
  }
  const list = (sub: string) => (existsSync(join(dir, sub)) ? readdirSync(join(dir, sub)).filter((f) => f.endsWith('.json') && !f.startsWith('_')) : [])
  const models = new Set(existsSync(join(CONTENT, 'models')) ? readdirSync(join(CONTENT, 'models')).map((f) => f.replace(/\.json$/, '')) : [])

  for (const f of list('trade')) {
    const t = load<Trade>(`trade/${f}`, TradeSchema)
    if (!t) continue
    if (t.country !== f.replace(/\.json$/, '')) errors.push(`market/trade/${f}: country "${t.country}" must equal the file name`)
    if (t.years.some((y, i) => i > 0 && y !== t.years[i - 1] + 1)) errors.push(`market/trade/${f}: years must be consecutive`)
    if (sources && !sources[t.source]) errors.push(`market/trade/${f}: source "${t.source}" is missing in market/sources.json`)
    // rounding in the source explains a few euros; anything larger means a code list is incomplete
    for (const c of t.checks) if (c.maxDifferenceEur > 100_000) errors.push(`market/trade/${f}: check failed (${c.check}): differs by EUR ${c.maxDifferenceEur}`)
  }
  const indicators = new Map<string, Indicators>()
  for (const f of list('indicators')) {
    const d = load<Indicators>(`indicators/${f}`, IndicatorsSchema)
    if (d) indicators.set(d.country, d)
  }
  for (const f of list('countries')) {
    const m = load<MarketCountry>(`countries/${f}`, MarketCountrySchema)
    if (!m) continue
    const at = `market/countries/${f}`
    if (m.country !== f.replace(/\.json$/, '')) errors.push(`${at}: country "${m.country}" must equal the file name`)
    const t = load<Trade>(`trade/${f}`, TradeSchema)
    if (!t) errors.push(`${at}: no imported trade data (market/trade/${f}) for this country`)
    else if (m.writtenAgainst.trade !== t.dataset.updated)
      errors.push(`${at}: texts were reviewed against trade data of ${m.writtenAgainst.trade}, but the imported data is of ${t.dataset.updated}. Re-check findings and demand texts against the new figures, then update writtenAgainst.trade`)
    const ind = indicators.get(m.country)
    if (ind) {
      const stamp = Object.values(ind.series).map((x) => x.dataset.updated).sort().pop()
      if (m.writtenAgainst.indicators !== stamp)
        errors.push(`${at}: texts were reviewed against indicators of ${m.writtenAgainst.indicators}, but the imported data is of ${stamp}. Re-check the texts, then update writtenAgainst.indicators`)
    }
    const ids = new Set(m.series.map((x) => x.id))
    if (ids.size !== m.series.length) errors.push(`${at}: series ids must be unique`)
    for (const c of m.charts) for (const id of c.series) if (!ids.has(id)) errors.push(`${at}: chart "${c.id}" names series "${id}", which does not exist`)
    for (const d of m.deployments) for (const s of d.models) if (!models.has(s)) errors.push(`${at}: deployment at "${d.site}" links model "${s}", which has no file in content/models/`)
    for (const s of m.series) {
      const periods = s.points.map((p) => p.period)
      if (periods.some((p, i) => i > 0 && p <= periods[i - 1])) errors.push(`${at}: series "${s.id}" must be sorted by period without duplicates`)
    }
    if (/TODO|lorem ipsum|\[citation/i.test(JSON.stringify(m))) errors.push(`${at}: placeholder text found`)
  }
  return errors
}

const args = process.argv.slice(2)
const files = args.length ? args : listAll()
let failed = 0
for (const f of files) {
  const errs = validate(f)
  const rel = relative(ROOT, resolve(f))
  if (errs.length) {
    failed++
    console.log(`✗ ${rel}`)
    for (const e of errs) console.log(`    - ${e}`)
  } else {
    console.log(`✓ ${rel}`)
  }
}
const kbErrors = validateKb()
if (kbErrors.length) {
  failed++
  console.log('✗ equipment reference (cross-file checks)')
  for (const e of kbErrors) console.log(`    - ${e}`)
}
const marketErrors = validateMarket()
if (marketErrors.length) {
  failed++
  console.log('✗ market data (content/market)')
  for (const e of marketErrors) console.log(`    - ${e}`)
} else if (existsSync(join(CONTENT, 'market'))) console.log('✓ market data (content/market)')
console.log(`\n${files.length - failed}/${files.length} valid`)
process.exit(failed ? 1 : 0)

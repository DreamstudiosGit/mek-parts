/**
 * Build-time loaders of the market data (/content/market) and the figures derived from it.
 *
 * Nothing here calls an external API: the statistics are imported by scripts/market/*.mjs and kept
 * in the repository, so every published number has a file, a retrieval date and a change log.
 *
 * Rules that the derived figures follow:
 *  - a group total is the sum of the subheadings named in product-groups.json, never a heading plus
 *    its own subheadings;
 *  - a year without an observation stays null (shown as "–"), it is never counted as zero when
 *    every component is missing;
 *  - trade values are import and export values, not market size, sales or fleet figures.
 */
import { existsSync, readFileSync, statSync } from 'node:fs'
import path from 'node:path'
import type { z } from 'zod'
import { countryMeta, getCountry } from '../content/load'
import { COUNTRIES } from '../content/taxonomy'
import {
  ChangelogSchema,
  EuTradeSchema,
  IndicatorsSchema,
  MarketCountrySchema,
  MarketSourcesSchema,
  ProductGroupsSchema,
  TradeSchema,
  type Changelog,
  type EuTrade,
  type Indicators,
  type MarketCountry,
  type MarketSources,
  type ProductGroups,
  type Trade,
} from './schema'

const DIR = path.join(process.cwd(), 'content', 'market')
const cache = new Map<string, { stamp: number; data: unknown }>()

function load<S extends z.ZodTypeAny>(rel: string, schema: S): z.infer<S> | null {
  const file = path.join(DIR, rel)
  // Production builds read each file once. In dev the cache is keyed by the file's modification
  // time, so an edited data file shows up immediately without re-validating it on every call.
  const prod = process.env.NODE_ENV === 'production'
  const hit = cache.get(rel)
  if (hit && prod) return hit.data as z.infer<S> | null
  const stamp = prod ? 0 : (statSync(file, { throwIfNoEntry: false })?.mtimeMs ?? -1)
  if (hit && hit.stamp === stamp) return hit.data as z.infer<S> | null
  let out: z.infer<S> | null = null
  if (existsSync(file)) {
    const parsed = schema.safeParse(JSON.parse(readFileSync(file, 'utf8').replace(/^﻿/, '')))
    if (!parsed.success) {
      const msg = parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('\n  ')
      throw new Error(`Invalid market data file content/market/${rel}:\n  ${msg}`)
    }
    out = parsed.data
  }
  cache.set(rel, { stamp, data: out })
  return out
}

export const getProductGroups = (): ProductGroups => load('product-groups.json', ProductGroupsSchema)!
export const getMarketSources = (): MarketSources => load('sources.json', MarketSourcesSchema) ?? {}
export const getChangelog = (): Changelog => load('changelog.json', ChangelogSchema) ?? []
export const getEuTrade = (): EuTrade | null => load('trade/_eu.json', EuTradeSchema)
export const getTrade = (country: string): Trade | null => load(`trade/${country}.json`, TradeSchema)
export const getIndicators = (country: string): Indicators | null => load(`indicators/${country}.json`, IndicatorsSchema)
export const getMarketCountry = (country: string): MarketCountry | null => load(`countries/${country}.json`, MarketCountrySchema)

/** Countries whose page carries a market analysis (imported trade data plus a reviewed editorial file). */
export const marketCountries = (): string[] => COUNTRIES.map((c) => c.slug).filter((s) => getTrade(s) && getMarketCountry(s))

export type Flow = 'import' | 'export'
export type GroupId = 'machines' | 'dumpers' | 'other-machinery' | 'parts' | 'drilling-parts'

export const group = (id: GroupId) => getProductGroups().groups.find((g) => g.id === id)!

/** Sum that keeps "no observation at all" apart from zero. */
function sumOrNull(values: (number | null | undefined)[]): number | null {
  const present = values.filter((v): v is number => typeof v === 'number')
  return present.length ? present.reduce((a, b) => a + b, 0) : null
}

/** Yearly value of a product group, aligned with trade.years. */
export function groupValues(t: Trade, id: GroupId, flow: Flow, key: 'value' | 'intraEU' | 'extraEU' = 'value'): (number | null)[] {
  const codes = group(id).sumOf
  return t.years.map((_, i) => sumOrNull(codes.map((c) => t.series[flow][c]?.[key][i])))
}

export const lastYear = (t: { years: number[] }) => t.years[t.years.length - 1]
export const at = (t: { years: number[] }, values: (number | null)[], year: number) => values[t.years.indexOf(year)] ?? null

/** Change between two values in percent, null if either is missing or the base is zero. */
export const pctChange = (from: number | null, to: number | null) => (from && to !== null ? ((to - from) / from) * 100 : null)

/**
 * A declared number of items is only shown when the value per item is plausible for a machine.
 * Comext carries occasional reporting errors in the supplementary unit (thousands of "machines"
 * worth a few euros each); such a cell is treated as not usable instead of being published.
 */
const MIN_UNIT_VALUE_EUR = 1000
export function usableUnits(value: number | null, units: number | null): number | null {
  if (value === null || units === null || units <= 0) return null
  return value / units < MIN_UNIT_VALUE_EUR ? null : units
}

export type ProductRow = {
  code: string
  label: string
  short: string
  machineType: string | null
  value: (number | null)[]
  /** number of items, summed from the eight-digit lines; null where not published or not usable */
  units: (number | null)[]
  lines: { code: string; label: string; value: (number | null)[]; units: (number | null)[] }[]
}

/** The subheadings of a group with their eight-digit lines. */
export function productRows(t: Trade, id: GroupId, flow: Flow): ProductRow[] {
  const cfg = getProductGroups()
  const cnLabel = new Map(cfg.cn8.map((c) => [c.code, c.label]))
  return group(id).sumOf.map((code) => {
    const p = cfg.products.find((x) => x.code === code)!
    const s = t.series[flow][code]
    const lines = p.cn8.map((cn) => {
      const l = t.series[flow][cn]
      return {
        code: cn,
        label: cnLabel.get(cn) ?? p.label,
        value: l?.value ?? t.years.map(() => null),
        units: t.years.map((_, i) => usableUnits(l?.value[i] ?? null, l?.units?.[i] ?? null)),
      }
    })
    return {
      code,
      label: p.label,
      short: p.short,
      machineType: p.machineType,
      value: s?.value ?? t.years.map(() => null),
      units: t.years.map((_, i) => (lines.length ? sumOrNull(lines.map((l) => l.units[i])) : null)),
      lines: lines.length > 1 ? lines : [],
    }
  })
}

/* ------------------------------------------------------------------ partners */

const regionNames = new Intl.DisplayNames(['en'], { type: 'region' })
/**
 * English name of a Comext partner code. ISO codes are named from the site taxonomy or the runtime's
 * region names; Comext's own codes (Q.. and X.. for stores, unspecified origin, Ceuta, Serbia …) keep
 * Eurostat's label without its historical notes in brackets.
 */
export function partnerName(code: string, eurostatLabel?: string): string {
  const site = COUNTRIES.find((c) => c.iso2 === code)
  if (site) return site.name
  if (!/^[QX]/.test(code) || code === 'XK') {
    try {
      const n = regionNames.of(code)
      if (n && n !== code) return n
    } catch {
      /* not a region code */
    }
  }
  return (eurostatLabel ?? code).replace(/\s*\(.*$/, '')
}

export type PartnerRow = { code: string; name: string; slug: string | null; value: number; share: number }

/** Partner countries of a product group in one year, largest first. Shares refer to the group total of that year. */
export function groupPartners(t: Trade, id: GroupId, flow: Flow, year: number): { rows: PartnerRow[]; total: number } {
  const i = t.years.indexOf(year)
  const acc = new Map<string, number>()
  for (const code of group(id).sumOf)
    for (const [p, values] of Object.entries(t.partners[flow][code] ?? {})) {
      const v = values[i]
      if (typeof v === 'number' && v !== 0) acc.set(p, (acc.get(p) ?? 0) + v)
    }
  const total = [...acc.values()].reduce((a, b) => a + b, 0)
  const rows = [...acc.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([code, value]) => {
      const site = COUNTRIES.find((c) => c.iso2 === code)
      return {
        code,
        name: partnerName(code, t.partnerLabels[code]),
        slug: site && getCountry(site.slug) && site.slug !== t.country ? site.slug : null,
        value,
        share: total ? (value / total) * 100 : 0,
      }
    })
  return { rows, total }
}

/** Top partners plus one "all other countries" row, so the list always adds up to the total. */
export function topPartners(t: Trade, id: GroupId, flow: Flow, year: number, n = 8) {
  const { rows, total } = groupPartners(t, id, flow, year)
  const top = rows.slice(0, n)
  const rest = rows.slice(n)
  const other = rest.reduce((s, r) => s + r.value, 0)
  return { top, other: rest.length ? { count: rest.length, value: other, share: total ? (other / total) * 100 : 0 } : null, total, partners: rows.length }
}

/* ------------------------------------------------------------- EU comparison */

export type EuRankRow = { code: string; name: string; slug: string | null; value: number; rank: number }

/** EU Member States ranked by the value of a product group in one year. */
export function euRanking(id: GroupId, flow: Flow, year: number): EuRankRow[] {
  const eu = getEuTrade()
  if (!eu) return []
  const i = eu.years.indexOf(year)
  if (i < 0) return []
  const codes = group(id).sumOf
  return Object.entries(eu.reporters)
    .map(([code, r]) => ({ code, value: sumOrNull(codes.map((c) => r[flow][c]?.[i])) }))
    .filter((r): r is { code: string; value: number } => r.value !== null)
    .sort((a, b) => b.value - a.value)
    .map((r, k) => {
      const site = COUNTRIES.find((c) => c.iso2 === r.code)
      return { code: r.code, name: partnerName(r.code), slug: site && getCountry(site.slug) ? site.slug : null, value: r.value, rank: k + 1 }
    })
}

/* ------------------------------------------------------------------- display */

const nf = (digits: number) => new Intl.NumberFormat('en-GB', { minimumFractionDigits: digits, maximumFractionDigits: digits })

/** "€253.3 million", "€7.9 million", "€0.4 million" — always millions, so columns compare. */
export const eurMillion = (v: number | null, digits = 1) => (v === null ? '–' : `€${nf(digits).format(v / 1e6)} million`)
/** Bare number of millions for table cells whose header carries the unit. */
export const millions = (v: number | null, digits = 1) =>
  v === null ? '–' : v > 0 && v / 1e6 < 0.5 / 10 ** digits ? `<${nf(digits).format(1 / 10 ** digits)}` : nf(digits).format(v / 1e6)
export const number = (v: number | null, digits = 0) => (v === null ? '–' : nf(digits).format(v))
export const percent = (v: number | null, digits = 0) =>
  v === null ? '–' : v > 0 && v < 0.5 / 10 ** digits ? `<${nf(digits).format(1 / 10 ** digits)}%` : `${nf(digits).format(v)}%`
export const signedPercent = (v: number | null, digits = 1) => (v === null ? '–' : `${v > 0 ? '+' : v < 0 ? '−' : ''}${nf(digits).format(Math.abs(v))}%`)
export const ordinal = (n: number) => {
  const s = ['th', 'st', 'nd', 'rd']
  const v = n % 100
  return `${n}${s[(v - 20) % 10] ?? s[v] ?? s[0]}`
}

/** "13 November 2026" from an ISO date or timestamp. */
export const longDate = (iso: string) =>
  new Date(`${iso.slice(0, 10)}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })

export const countryName = (slug: string) => countryMeta(slug)?.name ?? slug

/* ------------------------------------------------------------------ download */

/**
 * The imported trade figures of a country as CSV (one row per flow, product code and year), with
 * the source line Eurostat's reuse policy asks for. Only built from sources marked redistributable.
 */
export function tradeCsv(t: Trade): string {
  const cfg = getProductGroups()
  const src = getMarketSources()[t.source]
  const esc = (s: string) => {
    const text = /^[\s\uFEFF]*[=+\-@\t\r\n]/u.test(s) ? `'${s}` : s
    return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
  }
  const commentValue = (s: string) => s.replace(/[",\r\n\t]/g, ' ')
  const head = [
    `# ${commentValue(t.reporter.label)}: trade in construction machinery and parts, ${t.years[0]}-${lastYear(t)}`,
    `# Source: ${commentValue(src?.publisher ?? 'Eurostat')}; ${commentValue(src?.title ?? 'Comext')}; dataset ${commentValue(t.dataset.id)} (${commentValue(src?.url ?? 'https://ec.europa.eu/eurostat')}); as published on ${commentValue(t.dataset.updated.slice(0, 10))}; retrieved ${commentValue(t.retrieved)}.`,
    '# The values are unchanged from the source. MEK Parts selected the product codes and arranged the table; Eurostat is not responsible for this extract.',
    '# value_eur: statistical value in euro. tonnes: net mass. items: number of items (eight-digit CN lines only). Empty cell: no observation in the source.',
    '# level: hs6 = HS subheading, cn8 = EU Combined Nomenclature line (part of the hs6 above it, do not add both).',
  ]
  const rows = ['flow,level,code,description,year,value_eur,value_intra_eu_eur,value_extra_eu_eur,tonnes,items']
  const cell = (v: number | null | undefined) => (v === null || v === undefined ? '' : String(v))
  for (const flow of ['import', 'export'] as const)
    for (const p of cfg.products)
      for (const [level, code] of [['hs6', p.code], ...p.cn8.map((c) => ['cn8', c] as const)] as const) {
        const s = t.series[flow][code]
        if (!s) continue
        t.years.forEach((y, i) => {
          rows.push([flow, level, code, esc(t.labels[code] ?? p.label), y, cell(s.value[i]), cell(s.intraEU[i]), cell(s.extraEU[i]), cell(s.tonnes[i]), cell(s.units?.[i])].join(','))
        })
      }
  return `${[...head, ...rows].join('\n')}\n`
}

/**
 * Schemas of the market data in /content/market (zod). Two kinds of files live there:
 *
 *  - imported statistics (trade/, indicators/): written by scripts/market/*.mjs from public APIs,
 *    never edited by hand;
 *  - the editorial analysis per country (countries/): researched, source-checked findings, project
 *    registers and import rules, each with its citation.
 *
 * Used by the loaders (src/lib/market/load.ts) and by scripts/validate-content.ts.
 * Keep relative imports with explicit .ts extensions (Node type stripping).
 */
import { z } from 'zod'
import { countrySlug, industrySlug, machineTypeSlug, partCategorySlug, prose, SourceSchema, yearMonth } from '../content/schema.ts'

const num = z.number().nullable()
const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'YYYY-MM-DD')

/* ------------------------------------------------------ product classification */

export const ProductGroupsSchema = z.object({
  nomenclature: z.string(),
  groups: z.array(
    z.object({
      id: z.string(),
      label: z.string(),
      short: z.string(),
      heading: z.string().nullable(),
      definition: z.string(),
      sumOf: z.array(z.string()).min(1),
    }),
  ),
  products: z.array(
    z.object({
      code: z.string().regex(/^\d{6}$/),
      label: z.string(),
      short: z.string(),
      machineType: machineTypeSlug.nullable(),
      cn8: z.array(z.string().regex(/^\d{8}$/)),
    }),
  ),
  cn8: z.array(z.object({ code: z.string().regex(/^\d{8}$/), label: z.string() })),
})
export type ProductGroups = z.infer<typeof ProductGroupsSchema>

/* ------------------------------------------------------------- imported trade */

const TradeSeries = z.object({
  value: z.array(num),
  intraEU: z.array(num),
  extraEU: z.array(num),
  tonnes: z.array(num),
  units: z.array(num).optional(),
})
const Dataset = z.object({ id: z.string(), label: z.string(), updated: z.string() })

export const TradeSchema = z
  .object({
    schema: z.literal(1),
    country: countrySlug,
    reporter: z.object({ code: z.string().length(2), label: z.string() }),
    source: z.literal('eurostat-comext'),
    dataset: Dataset,
    retrieved: isoDate,
    currency: z.literal('EUR'),
    years: z.array(z.number().int()).min(2),
    queries: z.array(z.url()),
    labels: z.record(z.string(), z.string().nullable()),
    partnerLabels: z.record(z.string(), z.string()),
    series: z.object({ import: z.record(z.string(), TradeSeries), export: z.record(z.string(), TradeSeries) }),
    partners: z.object({
      import: z.record(z.string(), z.record(z.string(), z.array(num))),
      export: z.record(z.string(), z.record(z.string(), z.array(num))),
    }),
    checks: z.array(z.object({ check: z.string(), maxDifferenceEur: z.number() })),
  })
  .superRefine((d, ctx) => {
    const n = d.years.length
    for (const flow of ['import', 'export'] as const)
      for (const [code, s] of Object.entries(d.series[flow]))
        for (const key of ['value', 'intraEU', 'extraEU', 'tonnes', 'units'] as const)
          if (s[key] && s[key]!.length !== n) ctx.addIssue({ code: 'custom', message: `series.${flow}.${code}.${key} must have ${n} entries (one per year)` })
  })
export type Trade = z.infer<typeof TradeSchema>

export const EuTradeSchema = z.object({
  schema: z.literal(1),
  scope: z.string(),
  source: z.literal('eurostat-comext'),
  dataset: Dataset,
  retrieved: isoDate,
  currency: z.literal('EUR'),
  years: z.array(z.number().int()),
  queries: z.array(z.url()),
  reporters: z.record(
    z.string(),
    z.object({ label: z.string(), import: z.record(z.string(), z.array(num)), export: z.record(z.string(), z.array(num)) }),
  ),
})
export type EuTrade = z.infer<typeof EuTradeSchema>

/* -------------------------------------------------------- imported indicators */

export const IndicatorsSchema = z.object({
  schema: z.literal(1),
  country: countrySlug,
  geo: z.string(),
  source: z.literal('eurostat'),
  retrieved: isoDate,
  years: z.array(z.number().int()),
  series: z.record(
    z.string(),
    z.object({
      label: z.string(),
      unit: z.string(),
      decimals: z.number().int(),
      definition: z.string(),
      dataset: Dataset,
      query: z.url(),
      values: z.array(num),
      flags: z.array(z.string().nullable()),
    }),
  ),
})
export type Indicators = z.infer<typeof IndicatorsSchema>

/* -------------------------------------------------------------- source registry */

export const MarketSourcesSchema = z.record(
  z.string(),
  z.object({
    publisher: z.string(),
    title: z.string(),
    url: z.url(),
    /** what the publisher allows, in its own words or closely paraphrased */
    licence: z.string(),
    licenceUrl: z.url(),
    attribution: z.string(),
    /** true if figures may be republished and offered for download with attribution */
    redistributable: z.boolean(),
    accessed: yearMonth,
  }),
)
export type MarketSources = z.infer<typeof MarketSourcesSchema>

export const ChangelogSchema = z.array(
  z.object({
    date: isoDate,
    dataset: z.string(),
    country: z.string().nullable(),
    file: z.string(),
    sourceUpdated: z.string().nullable(),
    change: z.string(),
    valuesAdded: z.number().int(),
    valuesRevised: z.number().int(),
    valuesRemoved: z.number().int(),
    largestRevisions: z.array(z.object({ key: z.string(), from: num, to: num })),
  }),
)
export type Changelog = z.infer<typeof ChangelogSchema>

/* ------------------------------------------------------- editorial analysis */

/** How firm a figure is. Forecasts and plans are never shown as measurements. */
export const figureKind = z.enum(['final', 'provisional', 'forecast', 'estimate'])
export type FigureKind = z.infer<typeof figureKind>

const CuratedSeries = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  title: z.string().min(5).max(110),
  /** name of the line in a chart legend and readout, where the figure title already gives the context */
  short: z.string().min(3).max(36),
  unit: z.string().min(1).max(40),
  /** short unit for axis and table cells, e.g. "kt" */
  unitShort: z.string().min(1).max(16),
  decimals: z.number().int().min(0).max(3),
  geo: z.string().min(3).max(60),
  definition: z.string().min(10).max(320),
  points: z.array(z.object({ period: z.string().regex(/^\d{4}$/), value: num, kind: figureKind })).min(3),
  limits: z.string().max(320),
  source: SourceSchema,
})
export type CuratedSeries = z.infer<typeof CuratedSeries>

/** One figure on the page: one or more curated series of the same unit drawn together. */
const Chart = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  title: z.string().min(8).max(110),
  /** unit, scope and period in one line, e.g. "Thousand tonnes · mainland Portugal" */
  meta: z.string().min(4).max(120),
  series: z.array(z.string()).min(1).max(4),
  zero: z.boolean(),
  /** what the figure shows and what it does not, in one or two sentences */
  note: prose(8, 70),
})

const Finding = z.object({
  title: z.string().min(8).max(90),
  text: prose(20, 120),
  /** imported statistics (the figures are in this site's data files) or a cited publication */
  basis: z.enum(['trade-data', 'indicator-data', 'sourced']),
  sources: z.array(SourceSchema),
})

const Project = z.object({
  name: z.string().min(4).max(90),
  sector: z.enum(['rail', 'metro', 'airport', 'port', 'road', 'energy', 'water', 'mining', 'industry', 'programme']),
  owner: z.string().min(2).max(110),
  location: z.string().max(90).nullable(),
  /** physical scope as the source states it: km, MW, m3 … */
  scope: z.string().min(5).max(220),
  /** contract value or budget with currency, as stated; null if the source gives none */
  value: z.string().max(140).nullable(),
  status: z.string().min(5).max(200),
  kind: figureKind,
  source: SourceSchema,
})
export type MarketProject = z.infer<typeof Project>

const Rule = z.object({
  topic: z.string().min(3).max(70),
  text: prose(10, 90),
  /** date or period the rule was read for, e.g. "December 2026" */
  asOf: z.string().min(4).max(40),
  source: SourceSchema,
})

const Deployment = z.object({
  operator: z.string().min(2).max(90),
  site: z.string().min(2).max(110),
  industry: industrySlug,
  /** what the source says, with the models as it names them */
  equipment: z.string().min(5).max(260),
  /** slugs of model generations (content/models) the source names exactly */
  models: z.array(z.string().regex(/^[a-z0-9-]+$/)).max(8),
  machineTypes: z.array(machineTypeSlug).max(6),
  year: z.string().regex(/^\d{4}$/),
  kind: figureKind,
  source: SourceSchema,
})
export type MarketDeployment = z.infer<typeof Deployment>

const Demand = z.object({
  title: z.string().min(5).max(80),
  /** documented: a cited source or the imported statistics show it; plausible: engineering judgement, not proven */
  basis: z.enum(['documented', 'plausible']),
  text: prose(20, 110),
  machineTypes: z.array(machineTypeSlug).max(5),
  partCategories: z.array(partCategorySlug).max(5),
  sources: z.array(SourceSchema),
})

export const MarketCountrySchema = z.object({
  country: countrySlug,
  lastReviewed: yearMonth,
  /** "updated" stamps of the imported datasets the texts below were checked against */
  writtenAgainst: z.object({ trade: z.string(), indicators: z.string() }),
  /** answer-first summary of the market, quotable on its own */
  summary: prose(45, 120),
  findings: z.array(Finding).min(3).max(8),
  series: z.array(CuratedSeries).max(16),
  charts: z.array(Chart).max(8),
  projects: z.array(Project).max(30),
  importRules: z.array(Rule).max(14),
  deployments: z.array(Deployment).max(20),
  demand: z.array(Demand).max(8),
  /** what was looked for and is not publicly documented */
  gaps: z.array(z.string().min(20).max(360)).max(12),
})
export type MarketCountry = z.infer<typeof MarketCountrySchema>
export type MarketChart = z.infer<typeof Chart>

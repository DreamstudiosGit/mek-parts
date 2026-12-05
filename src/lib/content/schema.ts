/**
 * Content schemas (zod). Single source of truth for all JSON files in /content.
 * Used by the app (typed loaders) and by scripts/validate-content.ts.
 * Keep relative imports with explicit .ts extensions (Node type stripping).
 */
import { z } from 'zod'
import {
  CONTINENTS,
  COUNTRIES,
  ENGINES,
  GUIDES,
  INDUSTRIES,
  MACHINE_TYPES,
  PART_CATEGORIES,
  slugsOf,
} from './taxonomy.ts'

const words = (s: string) => s.trim().split(/\s+/).filter(Boolean).length
const wordRange = (min: number, max: number) =>
  z
    .string()
    .refine((s) => words(s) >= min && words(s) <= max, {
      message: `must be between ${min} and ${max} words`,
    })

const FORBIDDEN = [
  /authori[sz]ed\s+(cat|caterpillar)?\s*(dealer|distributor|reseller|partner)/i,
  /official\s+(cat|caterpillar)\s+(dealer|distributor|partner|supplier)/i,
  /\bcat\s+dealer\s+network\b.*\bmember\b/i,
  /certified\s+(cat|caterpillar)\s+dealer/i,
  /\b(we|We|our|Our|us)\b/,
]

/** Prose that will be rendered on the site. Checks guardrail phrases. */
export const prose = (min: number, max: number) =>
  wordRange(min, max).superRefine((s, ctx) => {
    for (const re of FORBIDDEN) {
      if (re.test(s)) {
        ctx.addIssue({
          code: 'custom',
          message: `forbidden phrase matched ${re} — write about "MEK Parts" in third person and never imply dealer authorization`,
        })
      }
    }
  })

export const slug = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'kebab-case slug')
export const yearMonth = z.string().regex(/^\d{4}-\d{2}$/, 'YYYY-MM')

export const continentSlug = z.enum(slugsOf(CONTINENTS))
export const countrySlug = z.enum(slugsOf(COUNTRIES))
export const industrySlug = z.enum(slugsOf(INDUSTRIES))
export const engineSlug = z.enum(slugsOf(ENGINES))
export const machineTypeSlug = z.enum(slugsOf(MACHINE_TYPES))
export const partCategorySlug = z.enum(slugsOf(PART_CATEGORIES))
export const guideSlug = z.enum(slugsOf(GUIDES))

export const SourceSchema = z.object({
  title: z.string().min(3).max(200),
  publisher: z.string().min(2).max(120),
  url: z.url({ protocol: /^https?$/ }),
  accessed: yearMonth,
})

export const FactSchema = z.object({
  statement: prose(6, 70),
  source: SourceSchema,
})

export const FaqSchema = z.object({
  q: z.string().min(10).max(170),
  a: prose(15, 130),
})

export const SeoSchema = z.object({
  title: z.string().min(20).max(60),
  description: z.string().min(70).max(158),
})

const common = {
  summary: prose(35, 90),
  intro: prose(70, 230),
  facts: z.array(FactSchema),
  faqs: z.array(FaqSchema).min(3).max(7),
  seo: SeoSchema,
  lastReviewed: yearMonth,
}

/* ------------------------------------------------------------------ engines */

export const EngineSchema = z.object({
  slug: engineSlug,
  name: z.string().min(3),
  fuel: z.enum(['diesel', 'gas', 'dual-fuel']),
  specs: z
    .array(z.object({ label: z.string().min(2).max(40), value: z.string().min(1).max(80), source: SourceSchema }))
    .min(2)
    .max(10),
  applications: z.array(
    z.enum(['machines', 'industrial', 'generator-sets', 'marine', 'oil-and-gas', 'gas-compression', 'locomotive', 'petroleum']),
  ).min(1),
  partGroups: z.array(z.string().min(3).max(60)).min(4).max(14),
  industries: z.array(industrySlug).min(1),
  ...common,
  facts: z.array(FactSchema).min(2).max(8),
})
export type Engine = z.infer<typeof EngineSchema>

/* ----------------------------------------------------------- machine types */

export const MachineModelSchema = z.object({
  model: z.string().min(2).max(30),
  engine: z.string().min(2).max(60),
  engineSlug: engineSlug.nullable(),
  keySpec: z.object({ label: z.string().max(40), value: z.string().max(60) }).nullable(),
  status: z.enum(['current', 'legacy']),
  source: SourceSchema,
})

export const MachineTypeSchema = z.object({
  slug: machineTypeSlug,
  name: z.string(),
  models: z.array(MachineModelSchema).min(3).max(24),
  partCategories: z.array(partCategorySlug).min(3),
  wearPoints: z
    .array(z.object({ title: z.string().min(3).max(60), text: prose(12, 60) }))
    .min(3)
    .max(6),
  industries: z.array(industrySlug).min(1),
  ...common,
  facts: z.array(FactSchema).min(2).max(8),
})
export type MachineType = z.infer<typeof MachineTypeSchema>

/* -------------------------------------------------------------- industries */

export const IndustrySchema = z.object({
  slug: industrySlug,
  name: z.string(),
  fleet: z
    .array(z.object({ machineType: machineTypeSlug, note: prose(8, 45) }))
    .min(2)
    .max(10),
  engines: z.array(engineSlug).min(1),
  partCategories: z.array(partCategorySlug).min(3),
  challenges: z
    .array(z.object({ title: z.string().min(3).max(60), text: prose(15, 70) }))
    .min(3)
    .max(5),
  ...common,
  facts: z.array(FactSchema).min(2).max(8),
})
export type Industry = z.infer<typeof IndustrySchema>

/* ---------------------------------------------------------- part categories */

export const PartCategorySchema = z.object({
  slug: partCategorySlug,
  name: z.string(),
  groups: z
    .array(z.object({ name: z.string().min(3).max(60), items: z.array(z.string().min(2).max(60)).min(2).max(12) }))
    .min(3)
    .max(10),
  machineTypes: z.array(machineTypeSlug).min(2),
  engines: z.array(engineSlug),
  industries: z.array(industrySlug).min(2),
  rfqTips: z.array(z.string().min(15).max(200)).min(3).max(6),
  ...common,
  facts: z.array(FactSchema).min(2).max(8),
})
export type PartCategory = z.infer<typeof PartCategorySchema>

/* --------------------------------------------------------------- continents */

export const ContinentSchema = z.object({
  slug: continentSlug,
  name: z.string(),
  highlights: z
    .array(z.object({ industry: industrySlug, text: prose(15, 70) }))
    .min(2)
    .max(6),
  ...common,
  facts: z.array(FactSchema).min(3).max(8),
})
export type Continent = z.infer<typeof ContinentSchema>

/* ---------------------------------------------------------------- countries */

export const CountrySchema = z.object({
  slug: countrySlug,
  name: z.string(),
  industries: z
    .array(
      z.object({
        industry: industrySlug,
        headline: z.string().min(10).max(90),
        text: prose(30, 130),
        regions: z.array(z.string().min(2).max(60)).max(6),
        commodities: z.array(z.string().min(2).max(40)).max(8),
      }),
    )
    .min(2)
    .max(5),
  logistics: z.object({
    landlocked: z.boolean(),
    seaports: z.array(z.string().min(2).max(80)).max(6),
    airports: z.array(z.string().min(2).max(80)).min(1).max(5),
    note: prose(15, 90),
    sources: z.array(SourceSchema).min(1),
  }),
  neighbors: z.array(countrySlug).max(6),
  ...common,
  facts: z.array(FactSchema).min(4).max(10),
})
export type Country = z.infer<typeof CountrySchema>

/* ------------------------------------------------------- country × industry */

export const ComboSchema = z.object({
  country: countrySlug,
  industry: industrySlug,
  h1: z.string().min(20).max(90),
  operations: z
    .array(
      z.object({
        name: z.string().min(2).max(80),
        operator: z.string().max(120).nullable(),
        location: z.string().max(80).nullable(),
        focus: z.string().max(80),
        source: SourceSchema,
      }),
    )
    .min(2)
    .max(10),
  equipment: z
    .array(z.object({ machineType: machineTypeSlug, note: prose(8, 45) }))
    .min(2)
    .max(8),
  engines: z.array(engineSlug),
  ...common,
  facts: z.array(FactSchema).min(3).max(8),
})
export type Combo = z.infer<typeof ComboSchema>

/* ------------------------------------------------------------------- guides */

export const GuideSchema = z.object({
  slug: guideSlug,
  title: z.string().min(15).max(90),
  description: z.string().min(70).max(158),
  author: z.string().min(3),
  datePublished: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  dateModified: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  readingMinutes: z.number().int().min(2).max(30),
  keyTakeaways: z.array(z.string().min(20).max(240)).min(3).max(6),
  sections: z
    .array(
      z.object({
        heading: z.string().min(5).max(90),
        body: z.string().min(80),
        table: z
          .object({ caption: z.string().max(140), columns: z.array(z.string()).min(2).max(6), rows: z.array(z.array(z.string())).min(1) })
          .nullable(),
      }),
    )
    .min(4)
    .max(12),
  faqs: z.array(FaqSchema).min(3).max(7),
  sources: z.array(SourceSchema).min(2),
  related: z.object({
    engines: z.array(engineSlug),
    partCategories: z.array(partCategorySlug),
    machineTypes: z.array(machineTypeSlug),
    industries: z.array(industrySlug),
  }),
  seo: SeoSchema,
})
export type Guide = z.infer<typeof GuideSchema>

export type Source = z.infer<typeof SourceSchema>
export type Fact = z.infer<typeof FactSchema>
export type Faq = z.infer<typeof FaqSchema>

/**
 * Schemas of the Cat equipment reference ("knowledge base"): model families, model generations and
 * the part numbers documented for them.
 *
 *   content/families/<slug>.json   one model line, e.g. cat-320 (history, milestones, FAQs)
 *   content/models/<slug>.json     one model generation, e.g. 320d (years, engines, serial prefixes,
 *                                  specifications, documented part numbers)
 *
 * Part numbers have no file of their own: the central part register (/part-numbers/<number>/) is
 * derived from the `parts` of all model files, so a fitment is recorded once, next to its source.
 * Families and models are not listed in taxonomy.ts — a new file is a new page.
 * Keep relative imports with explicit .ts extensions (Node type stripping).
 */
import { z } from 'zod'
import {
  FactSchema,
  FaqSchema,
  SeoSchema,
  SourceSchema,
  engineSlug,
  guideSlug,
  machineTypeSlug,
  partCategorySlug,
  prose,
  slug,
  yearMonth,
} from './schema.ts'

/** Cat part number in the dashed catalogue form: 1R-1808, 326-1644, 10R-4462. */
export const CAT_PART_NUMBER = /^[0-9][0-9A-Z]{1,2}-[0-9]{4}$/
export const partNumber = z.string().regex(CAT_PART_NUMBER, 'Cat part number in dashed upper-case form, e.g. 1R-1808 or 326-1644')

/** Serial number prefix: the three characters in front of the sequence number (FAL in FAL01234). */
export const serialPrefix = z.string().regex(/^[A-Z0-9]{2,3}$/, 'serial number prefix: 2–3 upper-case letters/digits, e.g. FAL')

const year = z.number().int().min(1925).max(2027)

/* ------------------------------------------------------------- key figures */

/**
 * Figures that are comparable across the generations of a family. `si` is the value in the fixed
 * unit below; `value` is the figure as the source prints it. Order = order in comparison tables.
 */
export const KEY_FIGURES = [
  { key: 'operating-weight', label: 'Operating weight', unit: 'kg', group: 'weights' },
  { key: 'net-power', label: 'Net power', unit: 'kW', group: 'engine' },
  { key: 'gross-power', label: 'Gross power', unit: 'kW', group: 'engine' },
  { key: 'engine-displacement', label: 'Engine displacement', unit: 'L', group: 'engine' },
  { key: 'rated-payload', label: 'Rated payload', unit: 't', group: 'performance' },
  { key: 'bucket-capacity', label: 'Bucket capacity', unit: 'm³', group: 'performance' },
  { key: 'blade-capacity', label: 'Blade capacity', unit: 'm³', group: 'performance' },
  { key: 'blade-width', label: 'Blade width', unit: 'mm', group: 'dimensions' },
  { key: 'max-dig-depth', label: 'Maximum digging depth', unit: 'mm', group: 'dimensions' },
  { key: 'max-reach', label: 'Maximum reach at ground level', unit: 'mm', group: 'dimensions' },
  { key: 'static-tipping-load', label: 'Static tipping load', unit: 'kg', group: 'performance' },
  { key: 'breakout-force', label: 'Breakout force', unit: 'kN', group: 'performance' },
  { key: 'max-travel-speed', label: 'Maximum travel speed', unit: 'km/h', group: 'performance' },
  { key: 'main-pump-flow', label: 'Main hydraulic pump flow', unit: 'L/min', group: 'hydraulics' },
  { key: 'system-pressure', label: 'Maximum hydraulic pressure', unit: 'kPa', group: 'hydraulics' },
  { key: 'fuel-tank', label: 'Fuel tank', unit: 'L', group: 'capacities' },
  { key: 'hydraulic-system', label: 'Hydraulic system incl. tank', unit: 'L', group: 'capacities' },
] as const

export type KeyFigureKey = (typeof KEY_FIGURES)[number]['key']
const keyFigureKey = z.enum(KEY_FIGURES.map((k) => k.key) as [KeyFigureKey, ...KeyFigureKey[]])

export const SPEC_GROUPS = [
  { key: 'engine', label: 'Engine' },
  { key: 'weights', label: 'Weights' },
  { key: 'dimensions', label: 'Dimensions & working range' },
  { key: 'performance', label: 'Performance' },
  { key: 'hydraulics', label: 'Hydraulic system' },
  { key: 'drivetrain', label: 'Drive, swing & travel' },
  { key: 'undercarriage', label: 'Undercarriage & tyres' },
  { key: 'capacities', label: 'Service refill capacities' },
  { key: 'other', label: 'Other' },
] as const

export type SpecGroupKey = (typeof SPEC_GROUPS)[number]['key']
const specGroup = z.enum(SPEC_GROUPS.map((g) => g.key) as [SpecGroupKey, ...SpecGroupKey[]])

/** Which configuration a value was published for ("320D L, reach boom, 800 mm shoes"). */
const appliesTo = z.string().min(2).max(140).nullable()

export const KeyFigureSchema = z.object({
  key: keyFigureKey,
  /** as printed in the source, with units: "21,300 kg (46,958 lb)" */
  value: z.string().min(1).max(80),
  /** the same value as a number in the unit fixed for this key (see KEY_FIGURES) */
  si: z.number().positive(),
  appliesTo,
  source: SourceSchema,
})
export type KeyFigure = z.infer<typeof KeyFigureSchema>

export const SpecSchema = z.object({
  group: specGroup,
  label: z.string().min(2).max(70),
  value: z.string().min(1).max(110),
  appliesTo,
  source: SourceSchema,
})
export type Spec = z.infer<typeof SpecSchema>

/* --------------------------------------------------------------- production */

export const ProductionSchema = z
  .object({
    /** first / last year of production; null = no reliable source found */
    from: year.nullable(),
    to: year.nullable(),
    /** still on Caterpillar's current product range */
    ongoing: z.boolean(),
    /**
     * manufacturer = stated by Caterpillar (press release, product literature)
     * third-party  = from an equipment database or dealer; Caterpillar does not publish the years
     * conflicting  = sources disagree; `basis` says how
     * unknown      = no usable source; from/to are null
     */
    certainty: z.enum(['manufacturer', 'third-party', 'conflicting', 'unknown']),
    /** one or two sentences: what the years rest on, and where sources disagree */
    basis: prose(8, 75),
    sources: z.array(SourceSchema).max(5),
  })
  .superRefine((p, ctx) => {
    if ((p.from !== null || p.to !== null) && p.sources.length === 0)
      ctx.addIssue({ code: 'custom', message: 'production years need at least one source' })
    if (p.from !== null && p.to !== null && p.to < p.from) ctx.addIssue({ code: 'custom', message: 'production.to is before production.from' })
    if (p.ongoing && p.to !== null) ctx.addIssue({ code: 'custom', message: 'ongoing production cannot have an end year' })
    if (p.certainty === 'unknown' && (p.from !== null || p.to !== null))
      ctx.addIssue({ code: 'custom', message: 'certainty "unknown" requires from and to to be null' })
  })

/* ------------------------------------------------------------ engine fitted */

export const ModelEngineSchema = z.object({
  /** as on the spec sheet: "Cat C6.4 ACERT", "Cat 3066 T" */
  name: z.string().min(3).max(60),
  /** engine page of this site if the family has one (taxonomy slug), else null */
  engineSlug: engineSlug.nullable(),
  /** "103 kW (138 hp) net, ISO 9249" — as printed */
  power: z.string().min(2).max(90).nullable(),
  displacement: z.string().min(2).max(40).nullable(),
  /** "U.S. EPA Tier 3 / EU Stage IIIA" — only if the source states it */
  emissions: z.string().min(2).max(110).nullable(),
  appliesTo,
  source: SourceSchema,
})
export type ModelEngine = z.infer<typeof ModelEngineSchema>

/* ------------------------------------------------------------ serial prefix */

export const SerialPrefixSchema = z.object({
  prefix: serialPrefix,
  /** model variant the prefix belongs to, exactly as the source names it: "320D L" */
  appliesTo: z.string().min(2).max(80),
  /** engine named for this prefix in the source, else null */
  engine: z.string().min(2).max(60).nullable(),
  /** serial range, build region or plant if the source states it: "FAL1-UP", "built in Akashi, Japan" */
  note: z.string().min(2).max(160).nullable(),
  source: SourceSchema,
})
export type SerialPrefix = z.infer<typeof SerialPrefixSchema>

/* ---------------------------------------------------------- part ↔ machine */

/**
 * Service positions used to line parts up across generations ("which engine oil filter fits which
 * 320?"). Use one of these wherever it fits; other positions may be written freely.
 */
export const SERVICE_POSITIONS = [
  'Engine oil filter',
  'Fuel filter',
  'Fuel filter (primary)',
  'Fuel filter (secondary)',
  'Fuel filter (in-line)',
  'Fuel/water separator',
  'Air filter (primary)',
  'Air filter (secondary)',
  'Engine crankcase breather',
  'DEF filter',
  'Hydraulic return filter',
  'Hydraulic pilot filter',
  'Hydraulic case drain filter',
  'Hydraulic oil filter',
  'Hydraulic tank breather',
  'Transmission filter',
  'Torque converter filter',
  'Steering / brake filter',
  'Cab air filter (fresh air)',
  'Cab air filter (recirculation)',
  'AC receiver dryer',
  'Fan / accessory belt',
  'Battery',
  'Bucket tooth',
  'Bucket adapter',
  'Side cutter',
  'Cutting edge',
  'End bit',
  'Ripper tip',
  'Track group (assembled with shoes)',
  'Track link assembly',
  'Track shoe',
  'Track shoe bolt',
  'Track shoe nut',
  'Track roller',
  'Carrier roller',
  'Idler',
  'Sprocket / segment',
  'Fuel injector',
  'Fuel injection pump',
  'Fuel priming pump',
  'Turbocharger',
  'Water pump',
  'Alternator',
  'Starting motor',
  'Hydraulic main pump',
  'Swing motor',
  'Travel motor / final drive',
  'Hydraulic cylinder seal kit',
] as const

export const SupersessionSchema = z.object({
  /** replaces = this number took over from `number`; replaced-by = `number` is the newer one */
  relation: z.enum(['replaces', 'replaced-by']),
  number: partNumber,
  note: z.string().min(3).max(160).nullable(),
  source: SourceSchema,
})

export const ModelPartSchema = z.object({
  number: partNumber,
  /** short catalogue name: "Engine oil filter" */
  name: z.string().min(3).max(80),
  /** service position — one of SERVICE_POSITIONS where it fits */
  position: z.string().min(3).max(60),
  category: partCategorySlug,
  /** maintenance = changed on a schedule · wear = consumed by work · repair = replaced on failure */
  role: z.enum(['maintenance', 'wear', 'repair']),
  /**
   * How well demand is documented (not how good the fitment is — fitment always needs a source):
   * scheduled  = the part is on a published maintenance schedule / PM kit, so demand recurs by interval
   * documented = a source documents demand directly (e.g. a dealer's list of most-ordered parts)
   * typical    = typical wear or repair part by engineering experience; frequency is an assumption
   */
  demand: z.enum(['scheduled', 'documented', 'typical']),
  /** service interval as printed ("every 500 service hours") — only if the source gives one */
  interval: z.string().min(3).max(70).nullable(),
  /** quantity per machine as printed, else null */
  quantity: z.string().min(1).max(30).nullable(),
  /** exactly what the source confirms: "320D L with C6.4 engine, serial prefix FAL" or "listed for 320D (no serial range given)" */
  scope: z.string().min(4).max(180),
  /** serial prefixes the source names for this part; empty if the source lists the model only */
  prefixes: z.array(serialPrefix).max(60),
  supersession: z.array(SupersessionSchema).max(4),
  note: z.string().min(3).max(220).nullable(),
  source: SourceSchema,
})
export type ModelPart = z.infer<typeof ModelPartSchema>

/* ------------------------------------------------------------------ models */

const modelRef = z.object({
  /** designation as written: "320C" */
  designation: z.string().min(2).max(40),
  /** slug of that model's file if it is (or will be) part of this reference, else null */
  slug: slug.nullable(),
})

export const ModelSchema = z.object({
  slug,
  /** slug of the family file in content/families/ */
  family: slug,
  machineType: machineTypeSlug,
  /** "320D" — without "Cat" */
  designation: z.string().min(2).max(30),
  /** "Cat 320D Hydraulic Excavator" */
  fullName: z.string().min(5).max(70),
  /** "D Series", "Next Generation" … as Caterpillar or the trade names the generation */
  generation: z.string().min(2).max(40),
  /** position in the family timeline, lowest = oldest; use steps of 10 so a generation can be inserted later */
  order: z.number().int().min(1).max(999),
  /** other spellings buyers type: "320DL", "320D L", "CAT 320 D", "320D LN" */
  aliases: z.array(z.string().min(2).max(40)).max(16),
  /** 'undocumented' when no source says whether Caterpillar still offers the model */
  status: z.enum(['current', 'legacy', 'undocumented']),
  production: ProductionSchema,
  predecessor: modelRef.nullable(),
  successor: modelRef.nullable(),
  /** configuration and regional variants sold under this generation */
  variants: z
    .array(
      z.object({
        name: z.string().min(2).max(40),
        text: prose(6, 60),
        /** markets the source names for this variant, else null */
        region: z.string().min(2).max(120).nullable(),
        source: SourceSchema,
      }),
    )
    .max(12),
  engines: z.array(ModelEngineSchema).min(1).max(8),
  serialPrefixes: z.array(SerialPrefixSchema).max(60),
  keyFigures: z.array(KeyFigureSchema).min(2).max(17),
  specs: z.array(SpecSchema).min(4).max(60),
  /** what changed against the predecessor — each point from a source */
  changes: z.array(z.object({ title: z.string().min(3).max(70), text: prose(8, 70), source: SourceSchema })).max(10),
  /** documented genuine Cat part numbers for this generation */
  parts: z.array(ModelPartSchema).max(120),
  /** open or contradictory points, stated plainly for the reader */
  dataGaps: z.array(prose(6, 70)).max(8),
  summary: prose(35, 90),
  intro: prose(60, 230),
  faqs: z.array(FaqSchema).min(2).max(6),
  seo: SeoSchema,
  lastReviewed: yearMonth,
})
export type Model = z.infer<typeof ModelSchema>

/* ---------------------------------------------------------------- families */

export const FamilySchema = z.object({
  slug,
  /** "Cat 320" */
  name: z.string().min(4).max(40),
  machineType: machineTypeSlug,
  /** "20-tonne class hydraulic excavator" */
  sizeClass: z.string().min(5).max(90),
  aliases: z.array(z.string().min(2).max(40)).max(16),
  /** dated events in the life of the model line, oldest first */
  milestones: z
    .array(z.object({ year, title: z.string().min(4).max(90), text: prose(8, 70), source: SourceSchema }))
    .min(3)
    .max(18),
  facts: z.array(FactSchema).min(2).max(10),
  dataGaps: z.array(prose(6, 70)).max(8),
  relatedGuides: z.array(guideSlug).max(6),
  summary: prose(35, 90),
  intro: prose(70, 260),
  faqs: z.array(FaqSchema).min(3).max(7),
  seo: SeoSchema,
  lastReviewed: yearMonth,
})
export type Family = z.infer<typeof FamilySchema>

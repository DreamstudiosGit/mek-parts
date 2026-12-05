/**
 * Loaders and derived indexes of the Cat equipment reference (families → model generations →
 * part numbers / serial prefixes). Build-time only (reads /content).
 *
 * Fitments are recorded once, in the model file. Everything else here is derived from them:
 * the part register, the serial prefix index and the cross-generation parts matrix.
 */
import { readdirSync, readFileSync, existsSync } from 'node:fs'
import path from 'node:path'
import type { z } from 'zod'
import { allPartNumbers, type PartNumber } from '../verified'
import {
  FamilySchema,
  KEY_FIGURES,
  ModelSchema,
  SERVICE_POSITIONS,
  type Family,
  type KeyFigureKey,
  type Model,
  type ModelPart,
  type SerialPrefix,
} from './kb-schema'
import { categoryMeta, machineMeta } from './load'
import type { Source } from './schema'
import { MACHINE_TYPES } from './taxonomy'

const CONTENT_DIR = path.join(process.cwd(), 'content')
/**
 * Production builds read every folder once. In dev a result is reused for a short time only, so a
 * new or edited content file shows up on the next page load while one page render (which asks for
 * the same folder hundreds of times) does not read and validate it again on every call.
 */
const DEV_TTL_MS = 2000
const cache = new Map<string, { at: number; value: unknown }>()
const cached = (key: string): { value: unknown } | undefined => {
  const hit = cache.get(key)
  return hit && (process.env.NODE_ENV === 'production' || Date.now() - hit.at < DEV_TTL_MS) ? hit : undefined
}

function memo<T>(key: string, make: () => T): T {
  const hit = cached(key)
  if (hit) return hit.value as T
  const v = make()
  cache.set(key, { at: Date.now(), value: v })
  return v
}

function loadFolder<S extends z.ZodTypeAny>(folder: string, schema: S): z.infer<S>[] {
  return memo(`folder:${folder}`, () => {
    const dir = path.join(CONTENT_DIR, folder)
    const items: z.infer<S>[] = []
    if (!existsSync(dir)) return items
    for (const file of readdirSync(dir).sort()) {
      if (!file.endsWith('.json')) continue
      // KB_SKIP_INVALID=1 lets a preview build run while files are still being written; never set it for a release build
      const lenient = process.env.KB_SKIP_INVALID === '1'
      let json: unknown
      try {
        const text = readFileSync(path.join(dir, file), 'utf8')
        json = JSON.parse(text.charCodeAt(0) === 0xfeff ? text.slice(1) : text)
      } catch (e) {
        if (lenient) continue
        throw new Error(`Invalid JSON in content/${folder}/${file}: ${(e as Error).message}`)
      }
      const parsed = schema.safeParse(json)
      if (!parsed.success) {
        if (lenient) continue
        const msg = parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join(' | ')
        throw new Error(`Invalid content file content/${folder}/${file}: ${msg}`)
      }
      items.push(parsed.data)
    }
    return items
  })
}

/* ------------------------------------------------------- families & models */

const typeOrder = new Map<string, number>(MACHINE_TYPES.map((m, i) => [m.slug, i]))

/** Families that have at least one model file, in machine-type order, then by name. */
export const getFamilies = (): Family[] =>
  memo('families', () => {
    const withModels = new Set(loadFolder('models', ModelSchema).map((m) => m.family))
    return loadFolder('families', FamilySchema)
      .filter((f) => withModels.has(f.slug))
      .sort(
        (a, b) =>
          (typeOrder.get(a.machineType) ?? 99) - (typeOrder.get(b.machineType) ?? 99) || a.name.localeCompare(b.name, 'en', { numeric: true }),
      )
  })

export const getFamily = (slug: string) => getFamilies().find((f) => f.slug === slug)

/** Model generations whose family file exists, oldest first within a family. */
export const getModels = (): Model[] =>
  memo('models', () => {
    const families = new Set(loadFolder('families', FamilySchema).map((f) => f.slug))
    return loadFolder('models', ModelSchema)
      .filter((m) => families.has(m.family))
      .sort((a, b) => a.family.localeCompare(b.family) || a.order - b.order)
  })

export const getModel = (slug: string) => getModels().find((m) => m.slug === slug)
export const modelsOfFamily = (family: string): Model[] => getModels().filter((m) => m.family === family)
export const familiesForMachineType = (machineType: string): Family[] => getFamilies().filter((f) => f.machineType === machineType)

/** Model generations fitted with an engine family that has its own page. */
export const modelsWithEngine = (engine: string): Model[] => getModels().filter((m) => m.engines.some((e) => e.engineSlug === engine))

/** Resolve a predecessor/successor reference to a model that has a page. */
export function linkedModel(ref: { designation: string; slug: string | null } | null): Model | undefined {
  if (!ref?.slug) return undefined
  return getModel(ref.slug)
}

/** "1991–1996", "2017–present", "from 2012", "years not documented" */
export function productionLabel(m: Pick<Model, 'production'>): string {
  const { from, to, ongoing } = m.production
  if (from && to) return from === to ? String(from) : `${from}–${to}`
  if (from && ongoing) return `${from}–present`
  if (from) return `from ${from}`
  if (to) return `until ${to}`
  return ongoing ? 'current model' : 'years not documented'
}

/**
 * Years the documented generations of a family cover: from the start of the oldest documented
 * generation to the end of the newest one, or to today while a generation is still built.
 * Null as soon as one end is not documented — a span is never pieced together from the middle of
 * the line, because "2011–today" would read as the age of the whole model line.
 */
export function familySpan(family: string): { from: number; to: number; ongoing: boolean } | null {
  const models = [...modelsOfFamily(family)].sort((a, b) => a.order - b.order)
  const from = models[0]?.production.from ?? null
  if (from === null) return null
  if (models.some((m) => m.production.ongoing)) return { from, to: new Date().getUTCFullYear(), ongoing: true }
  const ends = models.map((m) => m.production.to)
  if (ends.some((y) => y === null)) return null
  return { from, to: Math.max(from, ...(ends as number[])), ongoing: false }
}

export const keyFigure = (m: Model, key: KeyFigureKey) => m.keyFigures.find((k) => k.key === key)
export const keyFigureMeta = (key: KeyFigureKey) => KEY_FIGURES.find((k) => k.key === key)!

/** Key figures present in at least one generation of the family, in KEY_FIGURES order. */
export function comparableFigures(family: string) {
  const models = modelsOfFamily(family)
  return KEY_FIGURES.filter((k) => models.some((m) => keyFigure(m, k.key)))
}

/* ----------------------------------------------------------- part register */

export const compactNumber = (n: string) => n.replace(/-/g, '')
export const partSlug = (n: string) => n.toLowerCase()

export type PartFitment = { model: Model; part: ModelPart }
export type PartLink = {
  relation: 'replaces' | 'replaced-by'
  number: string
  note: string | null
  source: Source
}

export type PartEntry = {
  /** dashed form, e.g. 1R-1808 */
  number: string
  compact: string
  slug: string
  name: string
  category: string
  position: string
  roles: ModelPart['role'][]
  /** strongest demand basis across fitments: scheduled > documented > typical */
  demand: ModelPart['demand']
  /** documented fitments, in family/generation order */
  fitments: PartFitment[]
  supersession: PartLink[]
  /** the same number in the MEK Global catalogue (existing verified listings), if any */
  catalogue: (PartNumber & { group: string; slug: string })[]
}

const DEMAND_RANK = { scheduled: 0, documented: 1, typical: 2 } as const

/** Every part number documented for at least one model generation. These get a detail page. */
export const getParts = (): PartEntry[] =>
  memo('parts', () => {
    const catalogue = allPartNumbers()
    const map = new Map<string, PartEntry>()
    for (const model of getModels()) {
      for (const part of model.parts) {
        let e = map.get(part.number)
        if (!e) {
          e = {
            number: part.number,
            compact: compactNumber(part.number),
            slug: partSlug(part.number),
            name: part.name,
            category: part.category,
            position: part.position,
            roles: [],
            demand: part.demand,
            fitments: [],
            supersession: [],
            catalogue: catalogue.filter((c) => c.number === part.number),
          }
          map.set(part.number, e)
        }
        e.fitments.push({ model, part })
        if (!e.roles.includes(part.role)) e.roles.push(part.role)
        if (DEMAND_RANK[part.demand] < DEMAND_RANK[e.demand]) e.demand = part.demand
        for (const s of part.supersession) if (!e.supersession.some((x) => x.relation === s.relation && x.number === s.number)) e.supersession.push(s)
      }
    }
    return [...map.values()].sort((a, b) => a.number.localeCompare(b.number, 'en', { numeric: true }))
  })

export const getPart = (slugOrNumber: string) => {
  const s = slugOrNumber.toLowerCase()
  return getParts().find((p) => p.slug === s || p.compact.toLowerCase() === s)
}

/** Numbers that point at `number` as their replacement or predecessor (reverse supersession links). */
export function reverseSupersession(number: string): { from: PartEntry; link: PartLink }[] {
  return getParts().flatMap((p) => p.supersession.filter((s) => s.number === number).map((link) => ({ from: p, link })))
}

/** Parts of one model grouped by category, categories in taxonomy order. */
export function partsByCategory(model: Model): { category: string; name: string; parts: ModelPart[] }[] {
  const groups = new Map<string, ModelPart[]>()
  for (const p of model.parts) groups.set(p.category, [...(groups.get(p.category) ?? []), p])
  return [...groups.entries()]
    .map(([category, parts]) => ({
      category,
      name: categoryMeta(category)?.name ?? category,
      parts,
    }))
    .sort((a, b) => a.name.localeCompare(b.name))
}

/** Other documented parts on the same machines (same model, different number), most shared first. */
export function relatedParts(entry: PartEntry, limit = 12): PartEntry[] {
  const models = new Set(entry.fitments.map((f) => f.model.slug))
  return getParts()
    .filter((p) => p.number !== entry.number)
    .map((p) => ({
      p,
      shared: p.fitments.filter((f) => models.has(f.model.slug)).length,
      same: p.category === entry.category ? 1 : 0,
    }))
    .filter((x) => x.shared > 0)
    .sort((a, b) => b.same - a.same || b.shared - a.shared || a.p.number.localeCompare(b.p.number))
    .slice(0, limit)
    .map((x) => x.p)
}

/**
 * Cross-generation matrix of a family: one row per service position, one cell per generation,
 * each cell the part numbers documented for that generation. Only positions documented for at
 * least two generations are returned unless `all` is set.
 */
export function partsMatrix(family: string, all = false): { position: string; cells: { model: Model; parts: ModelPart[] }[] }[] {
  const models = modelsOfFamily(family)
  const positions = new Map<string, Map<string, ModelPart[]>>()
  for (const m of models)
    for (const p of m.parts) {
      const row = positions.get(p.position) ?? new Map<string, ModelPart[]>()
      row.set(m.slug, [...(row.get(m.slug) ?? []), p])
      positions.set(p.position, row)
    }
  const order = new Map<string, number>(SERVICE_POSITIONS.map((p, i) => [p, i]))
  return [...positions.entries()]
    .filter(([, row]) => all || row.size >= 2)
    .sort((a, b) => (order.get(a[0]) ?? 999) - (order.get(b[0]) ?? 999) || a[0].localeCompare(b[0]))
    .map(([position, row]) => ({
      position,
      cells: models.map((model) => ({
        model,
        parts: row.get(model.slug) ?? [],
      })),
    }))
}

/* ------------------------------------------------------- serial prefix index */

export type PrefixEntry = SerialPrefix & { model: Model; family: Family }

/** Every documented serial number prefix with the generation it belongs to, sorted A–Z. */
export const getPrefixes = (): PrefixEntry[] =>
  memo('prefixes', () =>
    getModels()
      .flatMap((model) => {
        const family = getFamily(model.family)
        return family ? model.serialPrefixes.map((p) => ({ ...p, model, family })) : []
      })
      .sort((a, b) => a.prefix.localeCompare(b.prefix) || a.model.order - b.model.order),
  )

/* ------------------------------------------------------------------ sources */

/** All sources of a model file in the order they are cited on its page. */
export function modelSources(m: Model): Source[] {
  return [
    ...m.production.sources,
    ...m.keyFigures.map((k) => k.source),
    ...m.engines.map((e) => e.source),
    ...m.variants.map((v) => v.source),
    ...m.serialPrefixes.map((p) => p.source),
    ...m.specs.map((s) => s.source),
    ...m.changes.map((c) => c.source),
    ...m.parts.flatMap((p) => [p.source, ...p.supersession.map((s) => s.source)]),
  ]
}

export function familySources(f: Family): Source[] {
  return [...f.milestones.map((x) => x.source), ...f.facts.map((x) => x.source)]
}

/* -------------------------------------------------------------------- hrefs */

export const kbHref = {
  family: (f: Pick<Family, 'slug' | 'machineType'>) => `/machines/${f.machineType}/${f.slug}/`,
  model: (m: Pick<Model, 'slug' | 'family' | 'machineType'>) => `/machines/${m.machineType}/${m.family}/${m.slug}/`,
  part: (number: string) => `/part-numbers/${partSlug(number)}/`,
  parts: '/part-numbers/',
  prefixes: '/serial-number-prefixes/',
  method: '/data-sources/',
}

/** "excavator" for a model — singular machine-type name used in headings. */
export const machineSingular = (machineType: string) => machineMeta(machineType)?.singular ?? 'machine'

/** Totals for hub pages and llms.txt. */
export function kbStats() {
  const models = getModels()
  return {
    families: getFamilies().length,
    models: models.length,
    parts: getParts().length,
    fitments: models.reduce((n, m) => n + m.parts.length, 0),
    prefixes: getPrefixes().length,
  }
}

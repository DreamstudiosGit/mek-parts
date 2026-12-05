/**
 * Build-time content loaders. Every JSON file is validated with its zod schema; an invalid
 * file fails the build loudly instead of shipping broken content.
 */
import { readdirSync, readFileSync, existsSync } from 'node:fs'
import path from 'node:path'
import type { z } from 'zod'
import {
  ComboSchema,
  ContinentSchema,
  CountrySchema,
  EngineSchema,
  GuideSchema,
  IndustrySchema,
  MachineTypeSchema,
  PartCategorySchema,
  type Combo,
  type Continent,
  type Country,
  type Engine,
  type Guide,
  type Industry,
  type MachineType,
  type PartCategory,
  type Source,
} from './schema'
import {
  CONTINENTS,
  COUNTRIES,
  ENGINES,
  GUIDES,
  INDUSTRIES,
  MACHINE_TYPES,
  PART_CATEGORIES,
} from './taxonomy'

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

function loadFolder<S extends z.ZodTypeAny>(folder: string, schema: S): z.infer<S>[] {
  const key = `folder:${folder}`
  const hit = cached(key)
  if (hit) return hit.value as z.infer<S>[]
  const dir = path.join(CONTENT_DIR, folder)
  const items: z.infer<S>[] = []
  if (existsSync(dir)) {
    for (const file of readdirSync(dir).sort()) {
      if (!file.endsWith('.json')) continue
      const raw = readFileSync(path.join(dir, file), 'utf8').replace(/^﻿/, '')
      const parsed = schema.safeParse(JSON.parse(raw))
      if (!parsed.success) {
        const msg = parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('\n  ')
        throw new Error(`Invalid content file content/${folder}/${file}:\n  ${msg}`)
      }
      items.push(parsed.data)
    }
  }
  cache.set(key, { at: Date.now(), value: items })
  return items
}

/** Sort entities in taxonomy order (stable, editorially chosen). */
function byTaxonomy<T>(items: T[], order: readonly { slug: string }[], get: (t: T) => string): T[] {
  const idx = new Map(order.map((o, i) => [o.slug, i]))
  return [...items].sort((a, b) => (idx.get(get(a)) ?? 999) - (idx.get(get(b)) ?? 999))
}

export const getEngines = (): Engine[] => byTaxonomy(loadFolder('engines', EngineSchema), ENGINES, (e) => e.slug)
export const getMachineTypes = (): MachineType[] =>
  byTaxonomy(loadFolder('machines', MachineTypeSchema), MACHINE_TYPES, (e) => e.slug)
export const getIndustries = (): Industry[] =>
  byTaxonomy(loadFolder('industries', IndustrySchema), INDUSTRIES, (e) => e.slug)
export const getCategories = (): PartCategory[] =>
  byTaxonomy(loadFolder('categories', PartCategorySchema), PART_CATEGORIES, (e) => e.slug)
export const getContinents = (): Continent[] =>
  byTaxonomy(loadFolder('continents', ContinentSchema), CONTINENTS, (e) => e.slug)
export const getCountries = (): Country[] => byTaxonomy(loadFolder('countries', CountrySchema), COUNTRIES, (e) => e.slug)
export const getCombos = (): Combo[] => loadFolder('combos', ComboSchema)
export const getGuides = (): Guide[] => byTaxonomy(loadFolder('guides', GuideSchema), GUIDES, (e) => e.slug)

export const getEngine = (slug: string) => getEngines().find((e) => e.slug === slug)
export const getMachineType = (slug: string) => getMachineTypes().find((e) => e.slug === slug)
export const getIndustry = (slug: string) => getIndustries().find((e) => e.slug === slug)
export const getCategory = (slug: string) => getCategories().find((e) => e.slug === slug)
export const getContinent = (slug: string) => getContinents().find((e) => e.slug === slug)
export const getCountry = (slug: string) => getCountries().find((e) => e.slug === slug)
export const getCombo = (country: string, industry: string) =>
  getCombos().find((c) => c.country === country && c.industry === industry)
export const getGuide = (slug: string) => getGuides().find((g) => g.slug === slug)

/* ------------------------------------------------------------ taxonomy info */

export const countryMeta = (slug: string) => COUNTRIES.find((c) => c.slug === slug)
export const continentMeta = (slug: string) => CONTINENTS.find((c) => c.slug === slug)
export const industryMeta = (slug: string) => INDUSTRIES.find((c) => c.slug === slug)
export const engineMeta = (slug: string) => ENGINES.find((c) => c.slug === slug)
export const machineMeta = (slug: string) => MACHINE_TYPES.find((c) => c.slug === slug)
export const categoryMeta = (slug: string) => PART_CATEGORIES.find((c) => c.slug === slug)

/* --------------------------------------------------------- derived relations */

export type ModelRef = { model: string; engine: string; machineType: string; machineName: string; status: string; source: Source }

/** All machine models (from machines/) that use a given engine family. */
export function modelsForEngine(engine: string): ModelRef[] {
  return getMachineTypes().flatMap((m) =>
    m.models
      .filter((x) => x.engineSlug === engine)
      .map((x) => ({ model: x.model, engine: x.engine, machineType: m.slug, machineName: m.name, status: x.status, source: x.source })),
  )
}

export function enginesForMachineType(machineType: string): string[] {
  const m = getMachineType(machineType)
  if (!m) return []
  return [...new Set(m.models.map((x) => x.engineSlug).filter((x): x is NonNullable<typeof x> => Boolean(x)))]
}

export function countriesForContinent(continent: string): Country[] {
  return getCountries().filter((c) => countryMeta(c.slug)?.continent === continent)
}

export function countriesForIndustry(industry: string): Country[] {
  return getCountries().filter((c) => c.industries.some((i) => i.industry === industry))
}

/** Combos whose parent country page exists (only these get a page). */
export const getLiveCombos = (): Combo[] => getCombos().filter((c) => getCountry(c.country))

export function combosForCountry(country: string): Combo[] {
  return getLiveCombos().filter((c) => c.country === country)
}

export function combosForIndustry(industry: string): Combo[] {
  return getLiveCombos().filter((c) => c.industry === industry)
}

/** Existence checks for cross-links (a link is only rendered when the target page exists). */
export const exists = {
  engine: (s: string) => Boolean(getEngine(s)),
  machine: (s: string) => Boolean(getMachineType(s)),
  industry: (s: string) => Boolean(getIndustry(s)),
  category: (s: string) => Boolean(getCategory(s)),
  continent: (s: string) => Boolean(getContinent(s)),
  country: (s: string) => Boolean(getCountry(s)),
  guide: (s: string) => Boolean(getGuide(s)),
}

export function machineTypesForIndustry(industry: string): MachineType[] {
  return getMachineTypes().filter((m) => m.industries.includes(industry as never))
}

export function enginesForIndustry(industry: string): Engine[] {
  return getEngines().filter((e) => e.industries.includes(industry as never))
}

export function categoriesForMachineType(machineType: string): PartCategory[] {
  return getCategories().filter((c) => c.machineTypes.includes(machineType as never))
}

export function guidesRelatedTo(kind: 'engines' | 'partCategories' | 'machineTypes' | 'industries', slug: string): Guide[] {
  return getGuides().filter((g) => (g.related[kind] as string[]).includes(slug))
}

/** URL helpers */
export const href = {
  engine: (slug: string) => `/engines/${slug}/`,
  machine: (slug: string) => `/machines/${slug}/`,
  industry: (slug: string) => `/industries/${slug}/`,
  category: (slug: string) => `/parts/${slug}/`,
  continent: (slug: string) => `/regions/${slug}/`,
  country: (slug: string) => {
    const c = countryMeta(slug)
    return `/regions/${c?.continent ?? 'world'}/${slug}/`
  },
  combo: (country: string, industry: string) => {
    const c = countryMeta(country)
    return `/regions/${c?.continent ?? 'world'}/${country}/${industry}/`
  },
  guide: (slug: string) => `/guides/${slug}/`,
}

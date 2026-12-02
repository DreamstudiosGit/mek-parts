import fleetsJson from './data/fleets.json'
import partsJson from './data/part-numbers.json'

/** Researched data that passed a mechanical source check (scripts/verify-research.mjs, scripts/mekglobal-verify.mjs). */
export type SourceRef = { url: string; title: string; publisher: string }
export type PartNumber = {
  /** Cat part number in the usual dashed form, e.g. 20R-9968 */
  number: string
  /** the same number without dash, as many buyers search it */
  compact: string
  name: string
  /** 'Reman' for Cat Reman parts, otherwise 'New' */
  kind: 'New' | 'Reman'
  /** engine / machine model the source lists the part for (may be empty on category pages) */
  fits: string
  source: SourceRef
}
export type Fleet = { project: string; commodity: string; equipment: string; year?: string; source: SourceRef }
export type PartGroup = 'engines' | 'machines' | 'categories'

type PartsData = Record<PartGroup, Record<string, PartNumber[]>>
const parts = partsJson as unknown as PartsData

export const fleetsFor = (country: string): Fleet[] => (fleetsJson as Record<string, Fleet[]>)[country] ?? []
export const partNumbersFor = (group: PartGroup, slug: string): PartNumber[] => parts[group]?.[slug] ?? []
export const allPartNumbers = () =>
  (['engines', 'machines', 'categories'] as const).flatMap((group) =>
    Object.entries(parts[group] ?? {}).flatMap(([slug, list]) => list.map((p) => ({ ...p, group, slug }))),
  )

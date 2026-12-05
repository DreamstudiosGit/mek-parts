/**
 * Sentences, titles and descriptions composed from part-register data. Pure functions (no JSX),
 * kept here so the hub, the detail pages and their metadata phrase things the same way.
 * Every composed sentence must stay grammatical for one or many models, types and families.
 */
import type { Model } from '@/lib/content/kb-schema'
import { getFamily, reverseSupersession, type PartEntry } from '@/lib/content/kb'
import { machineMeta } from '@/lib/content/load'

/** A word that must keep its case: acronyms (DEF, ACERT), model or engine names (C6.4, 320D), "O-ring", "°C". */
const keepCase = (w: string) => /[A-Z].*[A-Z]/.test(w) || /\d/.test(w) || /^[A-Z]-/.test(w) || w.includes('°')

/** Product and programme names that stay capitalised inside a sentence. */
const PROPER = new Set(['Reman', 'Advansys', 'Arctic', 'Tier', 'Stage'])
const bare = (w: string) => w.replace(/^[(]+|[),.;:]+$/g, '')
const isNumber = (w: string | undefined) => w !== undefined && /^\(?[\d.,]+$/.test(w)
/** A unit after a number keeps the case it was written in: "12 V", "90 Ah", "30 mm". */
const isUnit = (w: string, prev: string | undefined) => isNumber(prev) && /^(mm|cm|m|kg|t|kW|hp|V|A|Ah|CCA|L|kPa|psi|rpm|in|ft|h)$/.test(bare(w))

/** "Engine oil filter" → "engine oil filter"; "DEF filter" stays "DEF filter". Leading "Cat" is dropped. */
export function lowerName(name: string): string {
  return name
    .replace(/^cat®?\s+/i, '')
    .split(' ')
    .map((w, i, all) => (keepCase(w) || PROPER.has(bare(w)) || isUnit(w, all[i - 1]) ? w : w.toLowerCase()))
    .join(' ')
}

const SMALL = new Set(['a', 'an', 'and', 'or', 'of', 'for', 'with', 'to', 'in', 'on', 'the'])

/** "Engine oil filter" → "Engine Oil Filter" for page titles. */
export function titleName(name: string): string {
  return lowerName(name)
    .split(' ')
    .map((w, i, all) =>
      keepCase(w) || isUnit(w, all[i - 1]) || (i > 0 && SMALL.has(w))
        ? w
        : w.replace(/(^|[(/-])([a-z])/g, (_, p: string, c: string) => p + c.toUpperCase()),
    )
    .join(' ')
}

/** "a" or "an" for the word that follows (spoken form of acronyms included: an SCR, an O-ring). */
export function article(next: string): 'a' | 'an' {
  const w = next.trim()
  if (/^[A-Z]{2,}\b/.test(w) || /^[A-Z]-/.test(w)) return /^[AEFHILMNORSX]/.test(w) ? 'an' : 'a'
  if (/^(uni|use|usu|eu|one|once)/i.test(w)) return 'a'
  if (/^(hour|honest)/i.test(w)) return 'an'
  return /^[aeiou8]/i.test(w) || /^11/.test(w) ? 'an' : 'a'
}

/** "a", "a and b", "a, b and c" */
export function joinList(items: string[]): string {
  if (items.length <= 1) return items[0] ?? ''
  return `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`
}

/** Model generations of an entry, each once, in register (family/generation) order. */
export function entryModels(entry: PartEntry): Model[] {
  const seen = new Set<string>()
  return entry.fitments.map((f) => f.model).filter((m) => (seen.has(m.slug) ? false : (seen.add(m.slug), true)))
}

/** "excavator" / "excavators" */
function typeNoun(machineType: string, n: number): string {
  const meta = machineMeta(machineType)
  if (!meta) return n === 1 ? 'machine' : 'machines'
  return n === 1 ? meta.singular : meta.name.toLowerCase()
}

/** "the Cat 320D and 320D2 excavators and the Cat 950H wheel loader" */
export function modelsPhrase(models: Model[]): string {
  const byType = new Map<string, string[]>()
  for (const m of models) byType.set(m.machineType, [...(byType.get(m.machineType) ?? []), m.designation])
  return joinList([...byType.entries()].map(([type, names]) => `the Cat ${joinList(names)} ${typeNoun(type, names.length)}`))
}

/** Answer-first lead of a part page: what the number is, what it is documented for, how else it is written. */
export function partLead(entry: PartEntry): string {
  const models = entryModels(entry)
  const name = lowerName(entry.name)
  let target: string
  if (models.length <= 6) target = modelsPhrase(models)
  else {
    const families = [...new Set(models.map((m) => getFamily(m.family)?.name ?? `Cat ${m.designation}`))]
    target = `${models.length} Cat model generations in the ${joinList(families)} ${families.length === 1 ? 'family' : 'families'}`
  }
  const newer = replacementsOf(entry)
  const second = newer.length
    ? `It is also written ${entry.compact}, and a cited source lists ${joinList(newer)} as ${newer.length === 1 ? 'its replacement' : 'replacements'}.`
    : `It is also written ${entry.compact}.`
  return `Cat ${entry.number} is a genuine Cat ${name} documented for ${target}. ${second}`
}

/** Numbers a source names as replacing this one (its own links and links of other numbers pointing at it). */
export function replacementsOf(entry: PartEntry): string[] {
  const own = entry.supersession.filter((s) => s.relation === 'replaced-by').map((s) => s.number)
  const reverse = reverseSupersession(entry.number)
    .filter(({ link }) => link.relation === 'replaces')
    .map(({ from }) => from.number)
  return [...new Set([...own, ...reverse])]
}

/** Page title ≤ 60 characters including the " | MEK Parts" suffix where it fits. */
export function partTitle(entry: PartEntry): string {
  const name = titleName(entry.name)
  const base = `Cat ${entry.number}`
  const candidates = [`${base} ${name} – Fitment | MEK Parts`, `${base} ${name} | MEK Parts`, `${base} ${name} – Fitment`, `${base} ${name}`]
  const fit = candidates.find((c) => c.length <= 60)
  if (fit) return fit
  // very long names: cut at a word boundary
  const words = name.split(' ')
  while (words.length > 1 && (`${base} ${words.join(' ')}`.length > 60 || SMALL.has(words[words.length - 1].toLowerCase()))) words.pop()
  const short = `${base} ${words.join(' ')}`
  return short.length <= 60 ? short : `${base} Cat Part Number – Fitment`
}

/** Meta description, 70–158 characters, naming the documented models. */
export function partDescription(entry: PartEntry): string {
  const models = entryModels(entry)
  const name = lowerName(entry.name)
  const names = models.map((m) => m.designation)
  const head = `Cat ${entry.number} (${entry.compact}) ${name}`
  const withPrefixes = entry.fitments.some((f) => f.part.prefixes.length > 0)
  const tails = [
    (list: string) => `${head}: documented for the Cat ${list}, with ${withPrefixes ? 'serial number prefixes, ' : ''}service position and sources.`,
    (list: string) => `${head}: documented for the Cat ${list}, with sources.`,
    (list: string) => `${head}, documented for the Cat ${list}.`,
  ]
  const lists: string[] = []
  for (let n = names.length; n >= 1; n--)
    lists.push(n === names.length ? joinList(names) : `${names.slice(0, n).join(', ')} and ${names.length - n} more`)
  // the longest list of models that fits wins over the longer tail
  for (const l of lists)
    for (const t of tails) {
      let s = t(l)
      if (s.length < 70) s = `${s} Genuine Cat part, quoted by MEK Parts.`
      if (s.length <= 158) return s
    }
  const fallback = `Cat ${entry.number} ${name}: documented fitment, serial number prefixes and sources.`
  return fallback.length <= 158 ? fallback : `Cat ${entry.number}: documented fitment, serial number prefixes and sources for this genuine Cat part.`
}

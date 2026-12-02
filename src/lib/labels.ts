import { ENGINES, INDUSTRIES, MACHINE_TYPES, PART_CATEGORIES } from './content/taxonomy'

const map = (list: readonly { slug: string; name: string }[]) => Object.fromEntries(list.map((x) => [x.slug, x.name]))

export const ENGINE_LABELS = map(ENGINES)
export const MACHINE_LABELS = map(MACHINE_TYPES)
export const CATEGORIES_LABELS = map(PART_CATEGORIES)
export const INDUSTRY_LABELS = map(INDUSTRIES)

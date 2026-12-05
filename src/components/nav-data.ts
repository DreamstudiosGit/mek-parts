import { CONTINENTS, ENGINES, INDUSTRIES, MACHINE_TYPES, PART_CATEGORIES } from '@/lib/content/taxonomy'

export type NavSection = {
  label: string
  href: string
  intro: string
  columns?: number
  links: { label: string; href: string }[]
  /** look-up tools of the equipment reference, shown apart from the page list */
  tools?: { label: string; href: string }[]
}

export const NAV: NavSection[] = [
  {
    label: 'Parts',
    href: '/parts/',
    intro: 'Genuine Cat parts by system — from filters to final drives.',
    columns: 2,
    links: PART_CATEGORIES.map((c) => ({ label: c.name, href: `/parts/${c.slug}/` })),
    tools: [{ label: 'Part number register', href: '/part-numbers/' }],
  },
  {
    label: 'Engines',
    href: '/engines/',
    intro: 'Parts, components and complete Cat engines, C4.4 to C175 and G3600.',
    columns: 3,
    links: ENGINES.map((e) => ({ label: e.name.replace(/^Cat /, ''), href: `/engines/${e.slug}/` })),
  },
  {
    label: 'Machine parts',
    href: '/machines/',
    intro: 'Parts for Cat machines, sorted by machine type and model.',
    columns: 2,
    links: MACHINE_TYPES.map((m) => ({ label: m.name, href: `/machines/${m.slug}/` })),
    tools: [
      { label: 'Model histories', href: '/machines/#model-histories' },
      { label: 'Serial number prefix lookup', href: '/serial-number-prefixes/' },
    ],
  },
  {
    label: 'Industries',
    href: '/industries/',
    intro: 'What each industry runs — and which parts keep it running.',
    columns: 2,
    links: INDUSTRIES.map((i) => ({ label: i.name, href: `/industries/${i.slug}/` })),
  },
  {
    label: 'Regions',
    href: '/regions/',
    intro: 'Country pages with the industries, fleets and logistics that matter locally.',
    columns: 1,
    links: CONTINENTS.map((c) => ({ label: c.name, href: `/regions/${c.slug}/` })),
  },
  {
    label: 'Guides',
    href: '/guides/',
    intro: 'Practical know-how for parts buyers.',
    links: [],
  },
]

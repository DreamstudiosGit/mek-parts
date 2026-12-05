import {
  continentMeta,
  countryMeta,
  getCategory,
  getCombo,
  getContinent,
  getCountry,
  getEngine,
  getGuide,
  getIndustry,
  getMachineType,
  industryMeta,
} from './content/load'
import { getFamily, getModel, getPart, machineSingular } from './content/kb'

export const ogPath = (pagePath: string) => `/og/${pagePath.replace(/^\/|\/$/g, '') || 'home'}.png`

const STATIC: Record<string, { eyebrow: string; title: string }> = {
  '': { eyebrow: 'Independent supplier', title: 'Genuine Cat® parts. Below OEM list price.' },
  'request-a-quote': { eyebrow: 'Request for quotation', title: 'Request a quote for genuine Cat® parts' },
  parts: { eyebrow: 'Parts', title: 'Genuine Cat® parts, by system' },
  engines: { eyebrow: 'Engines', title: 'Cat® engine parts, components and complete engines' },
  machines: { eyebrow: 'Machine parts', title: 'Genuine parts for Cat® machines' },
  industries: { eyebrow: 'Industries', title: 'Parts for the fleet your industry runs' },
  regions: { eyebrow: 'Regions', title: 'Genuine Cat® parts, wherever the machines work' },
  guides: { eyebrow: 'Guides', title: 'Know-how for Cat® parts buyers' },
  about: { eyebrow: 'About', title: 'Genuine Cat® parts, sourced independently' },
  contact: { eyebrow: 'Contact', title: 'Talk to MEK Parts' },
  faq: { eyebrow: 'FAQ', title: 'Questions buyers ask before ordering' },
  'part-numbers': { eyebrow: 'Part number register', title: 'Cat® part numbers and the machines they fit' },
  'serial-number-prefixes': { eyebrow: 'Lookup', title: 'Cat® serial number prefix lookup' },
  'data-sources': { eyebrow: 'Reference', title: 'Sources and method of the Cat® equipment reference' },
}

/** Title and eyebrow for the social preview image of a page path (without leading/trailing slash). */
export function ogFor(p: string): { eyebrow: string; title: string } {
  if (STATIC[p]) return STATIC[p]
  const s = p.split('/')
  if (s[0] === 'engines' && s[1]) {
    const e = getEngine(s[1])
    if (e) return { eyebrow: 'Engine', title: `${e.name} engine parts & components` }
  }
  if (s[0] === 'machines' && s[1] && s[2]) {
    const model = s[3] ? getModel(s[3]) : undefined
    if (model) return { eyebrow: `${model.generation} · ${machineSingular(model.machineType)}`, title: `Cat® ${model.designation}: specifications, serial number prefixes and parts` }
    const family = getFamily(s[2])
    if (family) return { eyebrow: 'Model history', title: `${family.name.replace(/^Cat /, 'Cat® ')} ${machineSingular(family.machineType)}: generations, serial number prefixes and part numbers` }
  }
  if (s[0] === 'part-numbers' && s[1]) {
    const part = getPart(s[1])
    if (part) return { eyebrow: 'Cat part number', title: `Cat® ${part.number} ${part.name}` }
  }
  if (s[0] === 'machines' && s[1]) {
    const m = getMachineType(s[1])
    if (m) return { eyebrow: 'Machine parts', title: `Genuine parts for Cat® ${m.name.toLowerCase()}` }
  }
  if (s[0] === 'parts' && s[1]) {
    const c = getCategory(s[1])
    if (c) return { eyebrow: 'Parts', title: `Genuine Cat® ${c.name.toLowerCase()}` }
  }
  if (s[0] === 'industries' && s[1]) {
    const i = getIndustry(s[1])
    if (i) return { eyebrow: 'Industry', title: `Genuine Cat® parts for ${i.name.toLowerCase()}` }
  }
  if (s[0] === 'guides' && s[1]) {
    const g = getGuide(s[1])
    if (g) return { eyebrow: 'Guide', title: g.title }
  }
  if (s[0] === 'regions') {
    if (s.length === 2 && getContinent(s[1])) return { eyebrow: 'Region', title: `Genuine Cat® parts across ${continentMeta(s[1])!.name}` }
    if (s.length === 3 && getCountry(s[2])) return { eyebrow: continentMeta(s[1])?.name ?? 'Region', title: `Genuine Cat® parts for ${countryMeta(s[2])!.name}` }
    if (s.length === 4 && getCombo(s[2], s[3]))
      return { eyebrow: `${countryMeta(s[2])!.name} · ${industryMeta(s[3])!.name}`, title: getCombo(s[2], s[3])!.h1 }
  }
  return STATIC['']
}

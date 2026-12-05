import {
  continentMeta,
  countryMeta,
  getCategories,
  getLiveCombos,
  getContinents,
  getCountries,
  getEngines,
  getGuides,
  getIndustries,
  getMachineTypes,
  href,
  industryMeta,
  modelsForEngine,
} from '@/lib/content/load'
import { getFamilies, getModels, getParts, kbHref, modelsOfFamily, productionLabel } from '@/lib/content/kb'
import type { SearchEntry } from '@/lib/search'
import { allPartNumbers } from '@/lib/verified'

export const dynamic = 'force-static'

export function GET() {
  const e: SearchEntry[] = []
  for (const x of getEngines()) {
    const models = modelsForEngine(x.slug).map((m) => m.model)
    e.push({
      t: 'Engine',
      title: x.name,
      sub: x.specs.slice(0, 2).map((s) => `${s.label}: ${s.value}`).join(' · '),
      href: href.engine(x.slug),
      k: [x.slug.replace(/-/g, '.'), x.name.replace(/^Cat /, ''), ...x.partGroups, ...models].join(' '),
    })
  }
  // equipment reference: families, model generations (with spellings and serial prefixes), documented part numbers
  const documented = new Set(getParts().map((p) => p.number))
  const modelPages = new Set(getModels().map((m) => m.designation.toLowerCase()))
  for (const f of getFamilies()) {
    const gens = modelsOfFamily(f.slug)
    e.push({
      t: 'Model history',
      title: f.name,
      sub: `${gens.length} generations · ${gens.map((m) => m.designation).join(' · ')}`,
      href: kbHref.family(f),
      k: [...f.aliases, f.sizeClass, 'history generations years'].join(' '),
    })
  }
  for (const m of getModels())
    e.push({
      t: 'Model',
      title: `Cat ${m.designation}`,
      sub: `${productionLabel(m)} · ${[...new Set(m.engines.map((x) => x.name))].slice(0, 2).join(' / ')}`,
      href: kbHref.model(m),
      k: [...m.aliases, m.generation, ...m.serialPrefixes.map((p) => p.prefix), ...m.variants.map((v) => v.name), ...m.engines.map((x) => x.name)].join(' '),
    })
  for (const p of getParts())
    e.push({
      t: 'Part no.',
      title: p.number,
      sub: `${p.name} · ${[...new Set(p.fitments.map((f) => f.model.designation))].slice(0, 5).join(', ')}`,
      href: kbHref.part(p.number),
      k: `${p.compact} ${p.name} ${p.position} ${p.fitments.map((f) => `${f.model.designation} ${f.part.prefixes.join(' ')}`).join(' ')}`,
    })
  for (const p of allPartNumbers()) {
    if (documented.has(p.number)) continue
    e.push({
      t: 'Part no.',
      title: p.number,
      sub: [p.name, p.fits].filter(Boolean).join(' · '),
      href: (p.group === 'engines' ? href.engine(p.slug) : p.group === 'machines' ? href.machine(p.slug) : href.category(p.slug)) + '#part-numbers',
      k: `${p.compact} ${p.name} ${p.fits} ${p.kind === 'Reman' ? 'reman' : ''}`,
    })
  }
  for (const m of getMachineTypes()) {
    e.push({ t: 'Machine parts', title: `Cat ${m.name}`, sub: m.models.slice(0, 6).map((x) => x.model).join(' · '), href: href.machine(m.slug), k: m.models.map((x) => `${x.model} ${x.engine}`).join(' ') })
    for (const x of m.models) {
      // a generation with its own reference page is already listed above
      if (modelPages.has(x.model.toLowerCase())) continue
      e.push({ t: 'Model', title: `Cat ${x.model}`, sub: `${m.name} · ${x.engine}`, href: href.machine(m.slug), k: `${x.model} ${x.engine} ${m.name}` })
    }
  }
  for (const c of getCategories())
    e.push({ t: 'Parts', title: c.name, sub: c.groups.map((g) => g.name).slice(0, 4).join(' · '), href: href.category(c.slug), k: c.groups.flatMap((g) => [g.name, ...g.items]).join(' ') })
  for (const i of getIndustries())
    e.push({ t: 'Industry', title: i.name, sub: 'Genuine Cat parts for this industry', href: href.industry(i.slug) })
  for (const c of getContinents()) e.push({ t: 'Region', title: c.name, sub: 'Country pages', href: href.continent(c.slug) })
  for (const c of getCountries())
    e.push({
      t: 'Country',
      title: c.name,
      sub: `${continentMeta(countryMeta(c.slug)!.continent)?.name} · ${c.industries.map((i) => industryMeta(i.industry)?.short).join(', ')}`,
      href: href.country(c.slug),
      k: [countryMeta(c.slug)?.iso2, ...c.industries.flatMap((i) => [...i.regions, ...i.commodities]), ...c.logistics.seaports].join(' '),
    })
  for (const c of getLiveCombos())
    if (countryMeta(c.country))
      e.push({ t: 'Market', title: `${countryMeta(c.country)!.name} — ${industryMeta(c.industry)!.name}`, sub: c.h1, href: href.combo(c.country, c.industry), k: c.operations.map((o) => o.name).join(' ') })
  for (const g of getGuides()) e.push({ t: 'Guide', title: g.title, sub: g.description, href: href.guide(g.slug) })
  for (const p of [
    { t: 'Lookup', title: 'Part number register', sub: 'Cat part numbers and the machines they are documented for', href: kbHref.parts, k: 'part numbers lookup cross reference fitment' },
    { t: 'Lookup', title: 'Serial number prefix lookup', sub: 'Find the model generation behind a Cat serial number prefix', href: kbHref.prefixes, k: 'serial number prefix pin lookup' },
    { t: 'Page', title: 'Sources and method', sub: 'How the equipment reference is researched', href: kbHref.method, k: 'data sources method verification' },
    { t: 'Page', title: 'Request a quote', href: '/request-a-quote/', k: 'rfq quotation price offer contact' },
    { t: 'Page', title: 'Contact', href: '/contact/', k: 'whatsapp email phone' },
    { t: 'Page', title: 'About MEK Parts', href: '/about/', k: 'mek global company' },
    { t: 'Page', title: 'FAQ', href: '/faq/', k: 'questions genuine dealer delivery incoterm' },
  ])
    e.push(p)

  return new Response(JSON.stringify(e), {
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'public, max-age=3600' },
  })
}

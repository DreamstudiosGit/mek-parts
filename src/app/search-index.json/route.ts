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
  for (const p of allPartNumbers())
    e.push({
      t: 'Part no.',
      title: p.number,
      sub: [p.name, p.fits].filter(Boolean).join(' · '),
      href: (p.group === 'engines' ? href.engine(p.slug) : p.group === 'machines' ? href.machine(p.slug) : href.category(p.slug)) + '#part-numbers',
      k: `${p.compact} ${p.name} ${p.fits} ${p.kind === 'Reman' ? 'reman' : ''}`,
    })
  for (const m of getMachineTypes()) {
    e.push({ t: 'Machine parts', title: `Cat ${m.name}`, sub: m.models.slice(0, 6).map((x) => x.model).join(' · '), href: href.machine(m.slug), k: m.models.map((x) => `${x.model} ${x.engine}`).join(' ') })
    for (const x of m.models)
      e.push({ t: 'Model', title: `Cat ${x.model}`, sub: `${m.name} · ${x.engine}`, href: href.machine(m.slug), k: `${x.model} ${x.engine} ${m.name}` })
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

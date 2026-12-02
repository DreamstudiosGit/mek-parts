import { absoluteUrl, site } from '@/config/site'
import { COMPANY_FAQS } from './company-faq'
import {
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
} from './content/load'
import type { Fact, Source } from './content/schema'

const INDEPENDENCE =
  'MEK Parts is an independent supplier and is not affiliated with, authorized or endorsed by Caterpillar Inc. CAT® and CATERPILLAR® are trademarks of Caterpillar Inc., used here for identification only. MEK Parts is based in Madeira, Portugal (EU), and complies with EU sanctions and export-control law; it does not supply countries or end users subject to EU export bans such as Russia and Belarus.'

export function llmsTxt() {
  const L: string[] = []
  L.push(`# ${site.name}`, '')
  L.push(`> ${site.description}`, '')
  L.push(
    `MEK Parts supplies genuine Cat® (Caterpillar) parts, engines and components only, sourced through an international network at a discount to dealer list prices. It is part of ${site.parent.legalName} (${site.parent.url}). Quotes are requested via ${absoluteUrl('/request-a-quote/')}, WhatsApp (+${site.contact.whatsapp}) or e-mail (${site.contact.email}); price, availability, lead time, shipping mode and Incoterm are confirmed per quote.`,
    '',
    INDEPENDENCE,
    '',
  )
  L.push('## Key pages', '')
  L.push(`- [Request a quote](${absoluteUrl('/request-a-quote/')}): RFQ form for part numbers, parts lists and machine details`)
  L.push(`- [About MEK Parts](${absoluteUrl('/about/')}): company, relation to MEK Global, principles`)
  L.push(`- [FAQ](${absoluteUrl('/faq/')}): genuine parts, independence, quotes, delivery`)
  L.push(`- [Full text for LLMs](${absoluteUrl('/llms-full.txt')}): all facts with sources in one file`, '')
  L.push('## Part categories', '')
  for (const c of getCategories()) L.push(`- [${c.name}](${absoluteUrl(href.category(c.slug))}): ${c.groups.map((g) => g.name).join(', ')}`)
  L.push('', '## Engines', '')
  for (const e of getEngines()) L.push(`- [${e.name}](${absoluteUrl(href.engine(e.slug))}): ${e.specs.slice(0, 2).map((s) => `${s.label} ${s.value}`).join('; ')}`)
  L.push('', '## Machine types', '')
  for (const m of getMachineTypes()) L.push(`- [Cat ${m.name}](${absoluteUrl(href.machine(m.slug))}): models ${m.models.map((x) => x.model).join(', ')}`)
  L.push('', '## Industries', '')
  for (const i of getIndustries()) L.push(`- [${i.name}](${absoluteUrl(href.industry(i.slug))})`)
  L.push('', '## Regions and countries', '')
  for (const c of getContinents()) L.push(`- [${c.name}](${absoluteUrl(href.continent(c.slug))})`)
  for (const c of getCountries()) L.push(`- [${c.name}](${absoluteUrl(href.country(c.slug))}): ${c.industries.map((i) => industryMeta(i.industry)?.name).join(', ')}`)
  for (const c of getLiveCombos())
    if (countryMeta(c.country)) L.push(`- [${c.h1}](${absoluteUrl(href.combo(c.country, c.industry))})`)
  L.push('', '## Guides', '')
  for (const g of getGuides()) L.push(`- [${g.title}](${absoluteUrl(href.guide(g.slug))}): ${g.description}`)
  return L.join('\n') + '\n'
}

const src = (s: Source) => `${s.title} — ${s.publisher} (${s.url})`
const facts = (fs: Fact[]) => fs.map((f) => `- ${f.statement} [Source: ${src(f.source)}]`)

export function llmsFullTxt() {
  const L: string[] = [`# ${site.name} — full reference`, '', site.description, '', INDEPENDENCE, '']
  L.push('## Company FAQ', '')
  for (const f of COMPANY_FAQS) L.push(`### ${f.q}`, f.a, '')
  for (const e of getEngines()) {
    L.push(`## ${e.name} — ${absoluteUrl(href.engine(e.slug))}`, '', e.summary, '', e.intro, '')
    L.push('Specifications:', ...e.specs.map((s) => `- ${s.label}: ${s.value} [Source: ${src(s.source)}]`), '')
    const models = modelsForEngine(e.slug)
    if (models.length) L.push('Cat machines with this engine:', ...models.map((m) => `- Cat ${m.model} (${m.machineName}): ${m.engine} [Source: ${src(m.source)}]`), '')
    L.push('Facts:', ...facts(e.facts), '')
  }
  for (const m of getMachineTypes()) {
    L.push(`## Cat ${m.name} — ${absoluteUrl(href.machine(m.slug))}`, '', m.summary, '', m.intro, '')
    L.push('Models and engines:', ...m.models.map((x) => `- Cat ${x.model}: ${x.engine}${x.keySpec ? `; ${x.keySpec.label} ${x.keySpec.value}` : ''} (${x.status}) [Source: ${src(x.source)}]`), '')
    L.push('Facts:', ...facts(m.facts), '')
  }
  for (const c of getCategories()) L.push(`## ${c.name} — ${absoluteUrl(href.category(c.slug))}`, '', c.summary, '', ...facts(c.facts), '')
  for (const i of getIndustries()) L.push(`## ${i.name} — ${absoluteUrl(href.industry(i.slug))}`, '', i.summary, '', ...facts(i.facts), '')
  for (const c of getContinents()) L.push(`## ${c.name} — ${absoluteUrl(href.continent(c.slug))}`, '', c.summary, '', ...facts(c.facts), '')
  for (const c of getCountries()) {
    L.push(`## ${c.name} — ${absoluteUrl(href.country(c.slug))}`, '', c.summary, '')
    for (const i of c.industries) L.push(`- ${industryMeta(i.industry)?.name}: ${i.headline}. ${i.text}`)
    L.push('', ...facts(c.facts), `- Logistics: ${c.logistics.note}`, '')
  }
  for (const c of getLiveCombos()) {
    if (!countryMeta(c.country)) continue
    L.push(`## ${c.h1} — ${absoluteUrl(href.combo(c.country, c.industry))}`, '', c.summary, '')
    L.push(...c.operations.map((o) => `- ${o.name}${o.operator ? ` (${o.operator})` : ''}${o.location ? `, ${o.location}` : ''}: ${o.focus} [Source: ${src(o.source)}]`))
    L.push(...facts(c.facts), '')
  }
  for (const g of getGuides()) {
    L.push(`## ${g.title} — ${absoluteUrl(href.guide(g.slug))}`, '', g.description, '')
    L.push(...g.keyTakeaways.map((k) => `- ${k}`), '')
    for (const s of g.sections) L.push(`### ${s.heading}`, s.body.replace(/\*\*([^*]+)\*\*/g, '$1'), '')
    L.push('Sources:', ...g.sources.map((s) => `- ${src(s)}`), '')
  }
  return L.join('\n') + '\n'
}

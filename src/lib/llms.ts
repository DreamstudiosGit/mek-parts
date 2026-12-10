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
import { getFamilies, getModels, getParts, getPrefixes, kbHref, kbStats, modelsOfFamily, productionLabel } from './content/kb'
import type { Fact, Source } from './content/schema'
import {
  eurMillion,
  euRanking,
  getIndicators,
  getMarketCountry,
  getProductGroups,
  getTrade,
  groupValues,
  lastYear,
  longDate,
  marketCountries,
  ordinal,
  pctChange,
  signedPercent,
  topPartners,
  type GroupId,
} from './market/load'

const INDEPENDENCE =
  'MEK Parts is an independent supplier and is not affiliated with, authorized or endorsed by Caterpillar Inc. CAT® and CATERPILLAR® are trademarks of Caterpillar Inc., used here for identification only. MEK Parts is based in Madeira, Portugal (EU), and complies with EU sanctions and export-control law; it does not supply countries or end users subject to EU export bans such as Russia and Belarus.'

export function llmsTxt() {
  const L: string[] = []
  L.push(`# ${site.name}`, '')
  L.push(`> ${site.description}`, '')
  L.push(
    `MEK Parts supplies genuine Cat® (Caterpillar) parts, engines and components only, sourced through an international network at a discount to dealer list prices. It is part of ${site.parent.legalName} (${site.parent.url}). Request quotes by e-mail (${site.contact.quoteEmail}). The quote form at ${absoluteUrl('/request-a-quote/')} prepares a draft. Price, availability, lead time, shipping mode and Incoterm are confirmed per quote.`,
    '',
    INDEPENDENCE,
    '',
  )
  L.push('## Key pages', '')
  L.push(`- [Request a quote](${absoluteUrl('/request-a-quote/')}): prepare an e-mail with part numbers and machine details, then attach parts lists in your mail app`)
  L.push(`- [About MEK Parts](${absoluteUrl('/about/')}): company, relation to MEK Global, principles`)
  L.push(`- [FAQ](${absoluteUrl('/faq/')}): genuine parts, independence, quotes, delivery`)
  L.push(`- [Full text for LLMs](${absoluteUrl('/llms-full.txt')}): all facts with sources in one file`, '')
  L.push('## Part categories', '')
  for (const c of getCategories()) L.push(`- [${c.name}](${absoluteUrl(href.category(c.slug))}): ${c.groups.map((g) => g.name).join(', ')}`)
  L.push('', '## Engines', '')
  for (const e of getEngines()) L.push(`- [${e.name}](${absoluteUrl(href.engine(e.slug))}): ${e.specs.slice(0, 2).map((s) => `${s.label} ${s.value}`).join('; ')}`)
  L.push('', '## Machine types', '')
  for (const m of getMachineTypes()) L.push(`- [Cat ${m.name}](${absoluteUrl(href.machine(m.slug))}): models ${m.models.map((x) => x.model).join(', ')}`)
  if (getFamilies().length) {
    const st = kbStats()
    L.push('', '## Equipment reference: model histories', '')
    L.push(
      `Independent, source-cited reference to Cat model generations: production years, engines, specifications, serial number prefixes and documented genuine Cat part numbers. ${st.families} model families, ${st.models} generations, ${st.parts} part numbers, ${st.prefixes} serial number prefixes. Method: ${absoluteUrl(kbHref.method)}`,
      '',
    )
    for (const f of getFamilies()) {
      L.push(`- [${f.name} — model generations](${absoluteUrl(kbHref.family(f))}): ${f.sizeClass}`)
      for (const m of modelsOfFamily(f.slug))
        L.push(
          `  - [Cat ${m.designation}](${absoluteUrl(kbHref.model(m))}): ${productionLabel(m)}; ${[...new Set(m.engines.map((x) => x.name))].join(' / ')}${m.serialPrefixes.length ? `; serial number prefixes ${[...new Set(m.serialPrefixes.map((p) => p.prefix))].join(', ')}` : ''}`,
        )
    }
    L.push('', '## Equipment reference: lookup tools', '')
    L.push(`- [Part number register](${absoluteUrl(kbHref.parts)}): genuine Cat part numbers with the model generations and serial number prefixes they are documented for`)
    L.push(`- [Serial number prefix lookup](${absoluteUrl(kbHref.prefixes)}): model generation behind a Cat serial number prefix`)
    L.push(`- [Sources and method](${absoluteUrl(kbHref.method)}): how the reference is researched and what its labels mean`)
  }
  L.push('', '## Industries', '')
  for (const i of getIndustries()) L.push(`- [${i.name}](${absoluteUrl(href.industry(i.slug))})`)
  L.push('', '## Regions and countries', '')
  for (const c of getContinents()) L.push(`- [${c.name}](${absoluteUrl(href.continent(c.slug))})`)
  for (const c of getCountries()) L.push(`- [${c.name}](${absoluteUrl(href.country(c.slug))}): ${c.industries.map((i) => industryMeta(i.industry)?.name).join(', ')}`)
  for (const c of getLiveCombos())
    if (countryMeta(c.country)) L.push(`- [${c.h1}](${absoluteUrl(href.combo(c.country, c.industry))})`)
  if (marketCountries().length) {
    L.push('', '## Market data: construction equipment trade by country', '')
    L.push(
      `Import and export values of construction machinery and parts by country from official trade statistics, with construction and mining indicators, project registers and import rules. Trade values are not market size, unit sales or fleet figures, and no brand share is derived from them. Method and licences: ${absoluteUrl('/market-data/')}`,
      '',
    )
    for (const slug of marketCountries()) {
      const t = getTrade(slug)!
      const y = lastYear(t)
      const i = t.years.length - 1
      L.push(
        `- [${countryMeta(slug)?.name}: construction equipment trade ${t.years[0]}–${y}](${absoluteUrl(href.country(slug))}#trade): machinery imports ${eurMillion(groupValues(t, 'machines', 'import')[i])}, parts imports ${eurMillion(groupValues(t, 'parts', 'import')[i])} in ${y} (Eurostat Comext)`,
      )
    }
  }
  L.push('', '## Guides', '')
  for (const g of getGuides()) L.push(`- [${g.title}](${absoluteUrl(href.guide(g.slug))}): ${g.description}`)
  return L.join('\n') + '\n'
}

/** Market analysis of one country as plain text: every figure with its year, unit and source. */
function marketText(slug: string): string[] {
  const t = getTrade(slug)
  const m = getMarketCountry(slug)
  if (!t || !m) return []
  const name = countryMeta(slug)?.name ?? slug
  const y = lastYear(t)
  const y0 = t.years[0]
  const i = t.years.length - 1
  const tradeSrc = `Eurostat, Comext dataset ${t.dataset.id}, as published on ${longDate(t.dataset.updated)}`
  const L: string[] = [`### ${name}: construction equipment market data`, '', m.summary, '']
  L.push(`Trade in construction machinery and parts (statistical value in euro; import and export values, not market size, unit sales or fleet) [Source: ${tradeSrc}]:`)
  for (const g of getProductGroups().groups) {
    const imp = groupValues(t, g.id as GroupId, 'import')
    const exp = groupValues(t, g.id as GroupId, 'export')
    L.push(
      `- ${g.label} (${g.heading ? `HS ${g.heading}` : `HS ${g.sumOf.join(' + ')}`}): imports ${eurMillion(imp[i])} in ${y} (${eurMillion(imp[0])} in ${y0}, ${signedPercent(pctChange(imp[0], imp[i]), 0)}); exports ${eurMillion(exp[i])} in ${y}`,
    )
  }
  for (const [id, flow, label] of [['machines', 'import', 'Machinery imports'], ['parts', 'import', 'Parts imports'], ['parts', 'export', 'Parts exports']] as const) {
    const p = topPartners(t, id, flow, y, 5)
    L.push(`- ${label} ${y} by partner country: ${p.top.map((r) => `${r.name} ${eurMillion(r.value)} (${Math.round(r.share)}%)`).join(', ')}`)
  }
  const rank = euRanking('machines', 'import', y)
  const pos = rank.find((r) => r.slug === slug)
  if (pos) L.push(`- Rank among the ${rank.length} EU Member States by machinery imports in ${y}: ${ordinal(pos.rank)}`)
  L.push('')
  const ind = getIndicators(slug)
  if (ind) {
    const k = ind.years.length - 1
    L.push(`Construction and mining indicators, ${ind.years[k]} [Source: Eurostat]:`)
    for (const s of Object.values(ind.series))
      if (s.values[k] !== null) L.push(`- ${s.label}: ${s.values[k]} ${s.unit}${s.flags[k] === 'p' ? ' (provisional)' : s.flags[k] === 'e' ? ' (estimated)' : ''} [dataset ${s.dataset.id}]`)
    L.push('')
  }
  L.push('Findings:', ...m.findings.map((f) => `- ${f.title}. ${f.text}${f.sources.length ? ` [Source: ${f.sources.map(src).join('; ')}]` : f.basis === 'trade-data' ? ` [Source: ${tradeSrc}]` : ' [Source: Eurostat]'}`), '')
  for (const s of m.series)
    L.push(
      `Time series: ${s.title} (${s.unit}; ${s.geo}): ${s.points.filter((p) => p.value !== null).map((p) => `${p.period}: ${p.value}${p.kind === 'final' ? '' : ` (${p.kind})`}`).join(', ')}.${s.limits ? ` ${s.limits}` : ''} [Source: ${src(s.source)}]`,
    )
  if (m.series.length) L.push('')
  if (m.projects.length)
    L.push(
      'Large projects (public information; no statement about machines or suppliers on a site):',
      ...m.projects.map((p) => `- ${p.name} (${p.owner}): ${p.scope}${p.value ? ` Value: ${p.value}.` : ''} Status: ${p.status}${p.kind === 'final' ? '' : ` (${p.kind})`} [Source: ${src(p.source)}]`),
      '',
    )
  if (m.deployments.length)
    L.push(
      'Caterpillar equipment named in publications (as of the publication year; fleets change):',
      ...m.deployments.map((d) => `- ${d.operator}, ${d.site} (${d.year}): ${d.equipment} [Source: ${src(d.source)}]`),
      '',
    )
  if (m.demand.length)
    L.push('Parts demand:', ...m.demand.map((d) => `- ${d.basis === 'documented' ? 'Documented' : 'Plausible, not documented'}: ${d.title}. ${d.text}${d.sources.length ? ` [Source: ${d.sources.map(src).join('; ')}]` : ''}`), '')
  if (m.importRules.length) L.push('Import rules:', ...m.importRules.map((r) => `- ${r.topic} (as of ${r.asOf}): ${r.text} [Source: ${src(r.source)}]`), '')
  if (m.gaps.length) L.push('Not publicly documented:', ...m.gaps.map((g) => `- ${g}`), '')
  return L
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
  for (const f of getFamilies()) {
    L.push(`## ${f.name} model history — ${absoluteUrl(kbHref.family(f))}`, '', f.summary, '', f.intro, '')
    L.push('Milestones:', ...f.milestones.map((x) => `- ${x.year}: ${x.title}. ${x.text} [Source: ${src(x.source)}]`), '')
    L.push('Facts:', ...facts(f.facts), '')
    if (f.dataGaps.length) L.push('Not verified:', ...f.dataGaps.map((g) => `- ${g}`), '')
  }
  for (const m of getModels()) {
    const p = m.production
    L.push(`## Cat ${m.designation} (${m.generation}) — ${absoluteUrl(kbHref.model(m))}`, '', m.summary, '', m.intro, '')
    L.push(`Production: ${productionLabel(m)} (${p.certainty === 'manufacturer' ? 'Caterpillar data' : p.certainty === 'third-party' ? 'third-party data' : p.certainty === 'conflicting' ? 'sources disagree' : 'not documented'}). ${p.basis}${p.sources[0] ? ` [Source: ${src(p.sources[0])}]` : ''}`)
    if (m.predecessor) L.push(`Predecessor: Cat ${m.predecessor.designation}`)
    if (m.successor) L.push(`Successor: Cat ${m.successor.designation}`)
    L.push('', 'Engines:', ...m.engines.map((x) => `- ${x.name}${x.power ? `, ${x.power}` : ''}${x.emissions ? `, ${x.emissions}` : ''}${x.appliesTo ? ` (${x.appliesTo})` : ''} [Source: ${src(x.source)}]`), '')
    L.push('Key figures:', ...m.keyFigures.map((k) => `- ${k.key}: ${k.value}${k.appliesTo ? ` (${k.appliesTo})` : ''} [Source: ${src(k.source)}]`), '')
    if (m.serialPrefixes.length)
      L.push('Serial number prefixes:', ...m.serialPrefixes.map((x) => `- ${x.prefix}: ${x.appliesTo}${x.engine ? `, ${x.engine}` : ''}${x.note ? ` — ${x.note}` : ''} [Source: ${src(x.source)}]`), '')
    if (m.changes.length) L.push('Changes against the predecessor:', ...m.changes.map((c) => `- ${c.title}: ${c.text} [Source: ${src(c.source)}]`), '')
    if (m.parts.length)
      L.push(
        'Documented genuine Cat part numbers:',
        ...m.parts.map((x) => `- ${x.number} ${x.name} (${x.position}; ${x.demand} demand): ${x.scope}${x.interval ? `; ${x.interval}` : ''} [Source: ${src(x.source)}]`),
        '',
      )
    if (m.dataGaps.length) L.push('Not verified:', ...m.dataGaps.map((g) => `- ${g}`), '')
  }
  if (getParts().length) {
    L.push(`## Part number register — ${absoluteUrl(kbHref.parts)}`, '')
    for (const p of getParts())
      L.push(`- ${p.number} (${p.compact}) ${p.name}: documented for ${[...new Set(p.fitments.map((f) => `Cat ${f.model.designation}`))].join(', ')} — ${absoluteUrl(kbHref.part(p.number))}`)
    L.push('')
  }
  if (getPrefixes().length) {
    L.push(`## Serial number prefixes — ${absoluteUrl(kbHref.prefixes)}`, '')
    for (const x of getPrefixes()) L.push(`- ${x.prefix}: Cat ${x.model.designation} (${x.appliesTo})${x.engine ? `, ${x.engine}` : ''}`)
    L.push('')
  }
  for (const c of getCategories()) L.push(`## ${c.name} — ${absoluteUrl(href.category(c.slug))}`, '', c.summary, '', ...facts(c.facts), '')
  for (const i of getIndustries()) L.push(`## ${i.name} — ${absoluteUrl(href.industry(i.slug))}`, '', i.summary, '', ...facts(i.facts), '')
  for (const c of getContinents()) L.push(`## ${c.name} — ${absoluteUrl(href.continent(c.slug))}`, '', c.summary, '', ...facts(c.facts), '')
  for (const c of getCountries()) {
    L.push(`## ${c.name} — ${absoluteUrl(href.country(c.slug))}`, '', c.summary, '')
    for (const i of c.industries) L.push(`- ${industryMeta(i.industry)?.name}: ${i.headline}. ${i.text}`)
    L.push('', ...facts(c.facts), `- Logistics: ${c.logistics.note}`, '')
    L.push(...marketText(c.slug))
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

import Link from 'next/link'
import { Cite, type Citations } from '@/components/content-blocks'
import { Tag } from '@/components/kb/shared'
import { getModel, kbHref } from '@/lib/content/kb'
import { categoryMeta, exists, href, industryMeta, machineMeta } from '@/lib/content/load'
import type { Source } from '@/lib/content/schema'
import type { MarketCountry } from '@/lib/market/schema'
import { KindLegend, KindTag } from './blocks'

/* Sections built from the editorial market file of a country (content/market/countries/<slug>.json).
   Everything here was researched from cited publications and re-checked against them. */

const Cites = ({ sources, cite }: { sources: Source[]; cite: Citations }) => (
  <>
    {sources.map((s) => (
      <Cite key={s.url} n={cite.n(s)} />
    ))}
  </>
)

/** Sources of the editorial file in the order the sections render them. */
export function marketSources(m: MarketCountry, part: 'findings' | 'series' | 'projects' | 'deployments' | 'demand' | 'rules'): Source[] {
  if (part === 'findings') return m.findings.flatMap((f) => f.sources)
  if (part === 'series') return m.charts.flatMap((c) => c.series.map((id) => m.series.find((s) => s.id === id)?.source)).filter((s): s is Source => Boolean(s))
  if (part === 'projects') return m.projects.map((p) => p.source)
  if (part === 'deployments') return m.deployments.map((d) => d.source)
  if (part === 'demand') return m.demand.flatMap((d) => d.sources)
  return m.importRules.map((r) => r.source)
}

const BASIS = { 'trade-data': 'Trade data', 'indicator-data': 'National accounts', sourced: 'Cited source' } as const

/** What the figures say about this market, in a few quotable statements. */
export function Findings({ m, cite, dataCite }: { m: MarketCountry; cite: Citations; dataCite: { trade: number; indicators: number[] } }) {
  return (
    <ol className="cellgrid grid sm:grid-cols-2">
      {m.findings.map((f, i) => (
        <li key={f.title} className="flex flex-col bg-card p-5 sm:p-6">
          <p className="flex items-center justify-between gap-3">
            <span className="font-mono text-xs text-accent-2">{String(i + 1).padStart(2, '0')}</span>
            <Tag>{BASIS[f.basis]}</Tag>
          </p>
          <h3 className="mt-3 font-display text-xl leading-tight font-bold text-ink">{f.title}</h3>
          <p className="mt-2 leading-relaxed text-ink-2">
            {f.text}
            {f.basis === 'trade-data' && <Cite n={dataCite.trade} />}
            {f.basis === 'indicator-data' && f.sources.length === 0 && dataCite.indicators.map((n) => <Cite key={n} n={n} />)}
            <Cites sources={f.sources} cite={cite} />
          </p>
        </li>
      ))}
    </ol>
  )
}

const SECTOR: Record<MarketCountry['projects'][number]['sector'], string> = {
  rail: 'Rail',
  metro: 'Metro',
  airport: 'Airport',
  port: 'Port',
  road: 'Road',
  energy: 'Energy',
  water: 'Water',
  mining: 'Mining',
  industry: 'Industrial site',
  programme: 'Investment programme',
}

/** Projects shown before the rest of the register is folded away. Folded cards stay in the HTML. */
const PROJECTS_OPEN = 8

/** Register of large projects, each with scope, value and status as its source states them. */
export function Projects({ m, cite }: { m: MarketCountry; cite: Citations }) {
  const kinds = [...new Set(m.projects.map((p) => p.kind))]
  const card = (p: MarketCountry['projects'][number]) => (
          <li key={p.name} className="border border-line bg-card p-5 sm:p-6">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <span className="eyebrow text-accent">{SECTOR[p.sector]}</span>
              <KindTag kind={p.kind} />
            </div>
            <h3 className="mt-2 font-display text-xl leading-tight font-bold text-ink">{p.name}</h3>
            <p className="mt-1 text-sm text-muted">
              {p.owner}
              {p.location ? ` · ${p.location}` : ''}
            </p>
            <dl className="mt-4 grid gap-x-8 gap-y-3 text-[0.95rem] sm:grid-cols-[minmax(0,1.15fr)_minmax(0,0.7fr)_minmax(0,1.15fr)]">
              <div>
                <dt className="font-mono text-[0.68rem] tracking-wide text-muted uppercase">Scope</dt>
                <dd className="mt-1 leading-relaxed text-ink-2">{p.scope}</dd>
              </div>
              <div>
                <dt className="font-mono text-[0.68rem] tracking-wide text-muted uppercase">Value</dt>
                <dd className="mt-1 leading-relaxed text-ink-2">{p.value ?? 'Not stated in the source'}</dd>
              </div>
              <div>
                <dt className="font-mono text-[0.68rem] tracking-wide text-muted uppercase">Status</dt>
                <dd className="mt-1 leading-relaxed text-ink-2">
                  {p.status}
                  <Cite n={cite.n(p.source)} />
                </dd>
              </div>
            </dl>
          </li>
  )
  const first = m.projects.slice(0, PROJECTS_OPEN)
  const rest = m.projects.slice(PROJECTS_OPEN)
  return (
    <div>
      <ul className="space-y-3">{first.map(card)}</ul>
      {rest.length > 0 && (
        <details className="group mt-3">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 border border-line bg-card px-5 py-4 text-base font-semibold text-ink hover:text-accent-2 sm:px-6 [&::-webkit-details-marker]:hidden">
            <span>
              <span className="group-open:hidden">Show</span>
              <span className="hidden group-open:inline">Hide</span> {rest.length} more projects
              <span className="ml-2 font-normal text-muted">{[...new Set(rest.map((p) => SECTOR[p.sector].toLowerCase()))].join(', ')}</span>
            </span>
            <span aria-hidden className="font-mono text-lg text-accent-2 transition-transform group-open:rotate-45">
              +
            </span>
          </summary>
          <ul className="mt-3 space-y-3">{rest.map(card)}</ul>
        </details>
      )}
      <KindLegend kinds={kinds} className="mt-4" />
      <p className="mt-3 text-sm text-muted">
        The register describes public information about each project. It does not say which machines work on a site or who supplies them.
      </p>
    </div>
  )
}

/** Cat machines and engines that a publication names for a site in the country. */
export function Deployments({ m, cite }: { m: MarketCountry; cite: Citations }) {
  return (
    <>
      <div className="relative overflow-x-auto border border-line bg-card">
        <table className="table-spec table-stack sm:min-w-[40rem]">
          <caption className="sr-only">Caterpillar equipment named in publications for sites in the country, with the year of the publication</caption>
          <thead>
            <tr>
              <th scope="col">Operator and site</th>
              <th scope="col">What the source names</th>
              <th scope="col">Published</th>
            </tr>
          </thead>
          <tbody>
            {m.deployments.map((d) => {
              const models = d.models.map((s) => getModel(s)).filter((x): x is NonNullable<typeof x> => Boolean(x))
              return (
                <tr key={d.operator + d.site + d.source.url}>
                  <th scope="row" className="sm:w-[30%]">
                    <span className="block font-semibold text-ink">{d.operator}</span>
                    <span className="block text-sm font-normal text-ink-2">{d.site}</span>
                    <span className="mt-1 block font-mono text-[0.68rem] font-normal tracking-wide text-muted uppercase">{industryMeta(d.industry)?.short}</span>
                  </th>
                  <td className="text-ink-2">
                    {d.equipment}
                    <Cite n={cite.n(d.source)} />
                    {(models.length > 0 || d.machineTypes.length > 0) && (
                      <span className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm font-semibold">
                        {models.map((x) => (
                          <Link key={x.slug} href={kbHref.model(x)} className="link text-ink hover:text-accent-2">
                            Cat {x.designation} reference
                          </Link>
                        ))}
                        {d.machineTypes.filter(exists.machine).map((t) => (
                          <Link key={t} href={href.machine(t)} className="link text-ink hover:text-accent-2">
                            {machineMeta(t)?.name} parts
                          </Link>
                        ))}
                      </span>
                    )}
                  </td>
                  <td className="whitespace-nowrap">
                    <span className="block font-mono text-sm text-ink">
                      <span className="text-muted sm:hidden">Published </span>
                      {d.year}
                    </span>
                    {d.kind !== 'final' && (
                      <span className="mt-1 block">
                        <KindTag kind={d.kind} />
                      </span>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-sm text-muted">
        Each row repeats what the linked publication says, as of its date; fleets change. The operators named are not presented as customers
        of MEK Parts.
      </p>
    </>
  )
}

/** Duties, tax and product rules that apply to parts and machines entering the country. */
export function ImportRules({ m, cite }: { m: MarketCountry; cite: Citations }) {
  return (
    <dl className="divide-y divide-line border-y border-line">
      {m.importRules.map((r) => (
        <div key={r.topic} className="grid gap-x-8 gap-y-1 py-4 sm:grid-cols-[minmax(0,0.34fr)_minmax(0,1fr)]">
          <dt>
            <span className="block font-semibold text-ink">{r.topic}</span>
            <span className="mt-0.5 block font-mono text-[0.68rem] tracking-wide text-muted uppercase">As of {r.asOf}</span>
          </dt>
          <dd className="leading-relaxed text-ink-2">
            {r.text}
            <Cite n={cite.n(r.source)} />
          </dd>
        </div>
      ))}
    </dl>
  )
}

const DEMAND_BASIS = {
  documented: { label: 'Documented', tone: 'amber' as const, text: 'A cited publication or the imported statistics show it.' },
  plausible: { label: 'Plausible, not documented', tone: 'plain' as const, text: 'An engineering judgement. No figure for this market backs it.' },
}

/** Where parts demand comes from, with documented demand kept apart from engineering judgement. */
export function Demand({ m, cite, dataCite }: { m: MarketCountry; cite: Citations; dataCite: number }) {
  return (
    <div>
      <ul className="space-y-3">
        {m.demand.map((d) => (
          <li key={d.title} className="border border-line bg-card p-5 sm:p-6">
            <span title={DEMAND_BASIS[d.basis].text}>
              <Tag tone={DEMAND_BASIS[d.basis].tone}>{DEMAND_BASIS[d.basis].label}</Tag>
            </span>
            <h3 className="mt-3 font-display text-xl leading-tight font-bold text-ink">{d.title}</h3>
            <p className="mt-2 leading-relaxed text-ink-2">
              {d.text}
              {d.basis === 'documented' && d.sources.length === 0 && <Cite n={dataCite} />}
              <Cites sources={d.sources} cite={cite} />
            </p>
            {(d.machineTypes.length > 0 || d.partCategories.length > 0) && (
              <p className="mt-4 flex flex-wrap gap-x-5 gap-y-1.5 text-sm font-semibold">
                {d.machineTypes.filter(exists.machine).map((t) => (
                  <Link key={t} href={href.machine(t)} className="link text-ink hover:text-accent-2">
                    {machineMeta(t)?.name}
                  </Link>
                ))}
                {d.partCategories.filter(exists.category).map((c) => (
                  <Link key={c} href={href.category(c)} className="link text-accent-2 hover:text-accent">
                    {categoryMeta(c)?.name}
                  </Link>
                ))}
              </p>
            )}
          </li>
        ))}
      </ul>
      <dl className="mt-4 grid gap-x-6 gap-y-2 text-sm text-muted sm:grid-cols-2">
        {(Object.keys(DEMAND_BASIS) as (keyof typeof DEMAND_BASIS)[]).map((k) => (
          <div key={k}>
            <dt>
              <Tag tone={DEMAND_BASIS[k].tone}>{DEMAND_BASIS[k].label}</Tag>
            </dt>
            <dd className="mt-1 leading-snug">{DEMAND_BASIS[k].text}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

/** What was looked for and is not publicly documented. Published instead of being filled with estimates. */
export function Gaps({ m }: { m: MarketCountry }) {
  if (!m.gaps.length) return null
  return (
    <div className="border border-dashed border-line-2 bg-paper-2 p-5 sm:p-6">
      <ul className="list-[square] space-y-2 pl-5 leading-relaxed text-ink-2 marker:text-accent">
        {m.gaps.map((g) => (
          <li key={g}>{g}</li>
        ))}
      </ul>
    </div>
  )
}

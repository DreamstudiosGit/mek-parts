import Link from 'next/link'
import { Cite, type Citations } from '@/components/content-blocks'
import { Lead } from '@/components/detail'
import { familiesForMachineType, kbHref } from '@/lib/content/kb'
import { exists, href, machineMeta } from '@/lib/content/load'
import { euRanking, eurMillion, groupValues, lastYear, longDate, ordinal, pctChange, productRows, signedPercent } from '@/lib/market/load'
import type { MarketCountry, Trade } from '@/lib/market/schema'
import { StatTiles, type Stat } from './blocks'
import { MARKET_METHOD_PATH, tradeSource } from './trade-section'

/**
 * Opening of the market analysis: the reviewed summary, four headline figures from the imported
 * trade data, and the statement of what the figures are and are not.
 */
export function MarketOverview({ t, m, cite }: { t: Trade; m: MarketCountry; cite: Citations }) {
  const name = t.reporter.label
  const y = lastYear(t)
  const i = t.years.length - 1
  const n = cite.n(tradeSource(t))
  const machines = groupValues(t, 'machines', 'import')
  const parts = groupValues(t, 'parts', 'import')
  const partsOut = groupValues(t, 'parts', 'export')
  const rank = euRanking('machines', 'import', y)
  const pos = rank.find((r) => r.slug === t.country)

  const tile = (label: string, values: (number | null)[], context: string): Stat => ({
    label,
    value: eurMillion(values[i]),
    context,
    delta: `${signedPercent(pctChange(values[i - 1], values[i]))} vs ${y - 1}`,
    trend: values,
    cite: <Cite n={n} />,
  })
  const tiles: Stat[] = [
    tile('Imports of construction machinery', machines, `${y} · HS 8429, import value`),
    tile('Imports of machinery parts', parts, `${y} · HS 8431.41, 8431.42 and 8431.49, import value`),
    tile('Exports of machinery parts', partsOut, `${y} · HS 8431.41, 8431.42 and 8431.49, export value`),
    ...(pos
      ? [
          {
            label: 'Rank in the EU by machinery imports',
            value: ordinal(pos.rank),
            context: `of ${rank.length} Member States, ${y} · HS 8429`,
            cite: <Cite n={n} />,
          },
        ]
      : []),
  ]

  return (
    <div className="space-y-6">
      <Lead>{m.summary}</Lead>
      <StatTiles items={tiles} cols={tiles.length === 4 ? 4 : 3} />
      <p className="max-w-3xl text-sm leading-relaxed text-muted">
        The values are imports and exports recorded by customs and business surveys. They are not market size, unit sales or fleet
        figures, and they say nothing about brands. Trade data as published by Eurostat on {longDate(t.dataset.updated)}; the trend
        lines run from {t.years[0]} to {y}.{' '}
        <Link href={MARKET_METHOD_PATH} className="link text-ink-2">
          Sources and method
        </Link>
        . This analysis describes the market of {name}. It is not an offer: availability, price and delivery are confirmed in each quote.
      </p>
    </div>
  )
}

/** Anchor list for a long country page. */
export function OnThisPage({ items }: { items: { id: string; label: string }[] }) {
  return (
    <nav aria-label="On this page" className="border border-line bg-card px-5 py-4">
      <p className="eyebrow text-muted">On this page</p>
      <ol className="mt-3 grid gap-x-8 gap-y-1.5 text-[0.95rem] sm:grid-cols-2">
        {items.map((it, i) => (
          <li key={it.id} className="flex gap-3">
            <span className="pt-0.5 font-mono text-xs text-accent-2">{String(i + 1).padStart(2, '0')}</span>
            <a href={`#${it.id}`} className="link font-medium text-ink hover:text-accent-2">
              {it.label}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  )
}

/**
 * Reference pages for the machine types a country imports most, by import value of the customs
 * codes that map to one machine type. It links the trade categories to the model histories; it
 * does not say which makes or models were imported.
 */
export function MachineReference({ t, cite }: { t: Trade; cite: Citations }) {
  const y = lastYear(t)
  const i = t.years.length - 1
  const byType = new Map<string, { value: number; codes: string[] }>()
  for (const id of ['machines', 'dumpers'] as const)
    for (const r of productRows(t, id, 'import')) {
      if (!r.machineType || !r.value[i]) continue
      const cur = byType.get(r.machineType) ?? { value: 0, codes: [] }
      byType.set(r.machineType, { value: cur.value + (r.value[i] ?? 0), codes: [...cur.codes, `${r.short} (HS ${r.code.slice(0, 4)}.${r.code.slice(4)})`] })
    }
  const rows = [...byType.entries()]
    .sort((a, b) => b[1].value - a[1].value)
    .map(([type, v]) => ({ type, value: v.value, codes: v.codes, meta: machineMeta(type), families: familiesForMachineType(type) }))
    .filter((r) => r.meta && exists.machine(r.type))
    .slice(0, 5)
  if (!rows.length) return null
  return (
    <div>
      <div className="overflow-x-auto border border-line bg-card">
        <table className="table-spec table-stack sm:min-w-[36rem]">
          <caption className="sr-only">
            Machine types by import value of {t.reporter.label} in {y}, with links to the Cat model histories of each type
          </caption>
          <thead>
            <tr>
              <th scope="col">Machine type</th>
              <th scope="col" className="sm:text-right">
                Imports {y}, all makes
              </th>
              <th scope="col">Cat model histories, serial number prefixes and part numbers</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.type}>
                <th scope="row">
                  <Link href={href.machine(r.type)} className="link font-semibold text-ink hover:text-accent-2">
                    {r.meta!.name}
                  </Link>
                  <span className="mt-1 block text-sm font-normal text-muted">Customs category: {r.codes.join(', ')}</span>
                </th>
                <td className="whitespace-nowrap text-ink tabular-nums sm:text-right">
                  <span className="text-muted sm:hidden">Imports {y}, all makes: </span>
                  {eurMillion(r.value)}
                </td>
                <td>
                  {r.families.length ? (
                    <span className="flex flex-wrap gap-x-4 gap-y-1 text-sm font-semibold">
                      {r.families.map((f) => (
                        <Link key={f.slug} href={kbHref.family(f)} className="link text-ink hover:text-accent-2">
                          {f.name}
                        </Link>
                      ))}
                    </span>
                  ) : (
                    <span className="text-sm text-muted">No model history published yet</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-sm leading-relaxed text-muted">
        Import values cover all manufacturers and both new and used machines
        <Cite n={cite.n(tradeSource(t))} />; the customs data do not identify makes or models, and a customs category can be wider than the machine type it is listed under.
        The model histories are a reference for
        owners of these machine types. To identify a machine, use the{' '}
        <Link href={kbHref.prefixes} className="link text-ink-2">
          serial number prefix lookup
        </Link>{' '}
        or the{' '}
        <Link href={kbHref.parts} className="link text-ink-2">
          part number register
        </Link>
        .
      </p>
    </div>
  )
}

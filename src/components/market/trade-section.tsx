import Link from 'next/link'
import { Cite, type Citations } from '@/components/content-blocks'
import { ArrowRight } from '@/components/icons'
import { href, machineMeta } from '@/lib/content/load'
import type { Source } from '@/lib/content/schema'
import {
  at,
  euRanking,
  eurMillion,
  group,
  groupValues,
  lastYear,
  longDate,
  millions,
  number,
  ordinal,
  pctChange,
  percent,
  productRows,
  signedPercent,
  topPartners,
  type Flow,
  type GroupId,
} from '@/lib/market/load'
import type { Trade } from '@/lib/market/schema'
import { BarList, Figure, ReadingNotes, SeriesTable, type BarRow } from './blocks'
import { LineChart } from './line-chart'

export const MARKET_METHOD_PATH = '/market-data/'
export const tradeCsvPath = (country: string) => `/market-data/${country}-construction-equipment-trade.csv`

/** Citation of the imported trade dataset: names the dataset, the reporter and the data vintage. */
export function tradeSource(t: Trade): Source {
  return {
    title: `${t.dataset.label} (dataset ${t.dataset.id}), reporter ${t.reporter.label}, data as published on ${longDate(t.dataset.updated)}`,
    publisher: 'Eurostat (Comext)',
    url: 'https://ec.europa.eu/eurostat/web/international-trade-in-goods/database',
    accessed: t.retrieved.slice(0, 7),
  }
}

const hs = (code: string) => (code.length === 4 ? code : code.length === 6 ? `${code.slice(0, 4)}.${code.slice(4)}` : `${code.slice(0, 4)} ${code.slice(4, 6)} ${code.slice(6)}`)
const toMillions = (values: (number | null)[]) => values.map((v) => (v === null ? null : v / 1e6))

function PartnerList({ t, id, flow, year, title, n = 8 }: { t: Trade; id: GroupId; flow: Flow; year: number; title: string; n?: number }) {
  const { top, other, total } = topPartners(t, id, flow, year, n)
  const rows: BarRow[] = top.map((p) => ({
    key: p.code,
    label: p.name,
    href: p.slug ? href.country(p.slug) : null,
    value: p.value,
    display: millions(p.value),
    aside: percent(p.share),
  }))
  if (other) rows.push({ key: 'other', label: `${other.count} other countries`, value: other.value, display: millions(other.value), aside: percent(other.share), muted: true })
  return (
    <div className="bg-card p-5">
      <h4 className="font-display text-lg leading-tight font-bold text-ink">{title}</h4>
      <p className="mt-1 font-mono text-[0.68rem] tracking-wide text-muted uppercase">
        {year} · EUR million · share of {eurMillion(total)}
      </p>
      <div className="mt-3">
        <BarList rows={rows} label={`${title}, ${year}, in EUR million`} compact />
      </div>
    </div>
  )
}

/**
 * Imports and exports of construction machinery and parts, from the imported Eurostat data.
 * All sentences here state what the data file holds; interpretation lives in the editorial file.
 */
export function TradeSection({ t, cite }: { t: Trade; cite: Citations }) {
  const name = t.reporter.label
  const y = lastYear(t)
  const y0 = t.years[0]
  const n = cite.n(tradeSource(t))
  const groups: GroupId[] = ['machines', 'dumpers', 'other-machinery', 'parts', 'drilling-parts']
  const v = (id: GroupId, flow: Flow) => groupValues(t, id, flow)

  const machineRows = productRows(t, 'machines', 'import')
  const machineTotal = at(t, v('machines', 'import'), y) ?? 0
  const iy = t.years.indexOf(y)
  const tableYears = [...new Set([y0, y - 6 >= y0 ? y - 6 : y0, y - 2, y - 1, y])].filter((yr) => t.years.includes(yr)).sort()
  const euMachines = euRanking('machines', 'import', y)
  const euParts = euRanking('parts', 'import', y)
  const rankM = euMachines.find((r) => r.code === t.reporter.code)
  const rankP = euParts.find((r) => r.code === t.reporter.code)
  const intra = at(t, groupValues(t, 'machines', 'import', 'intraEU'), y)

  const categoryBars: BarRow[] = [...machineRows]
    .sort((a, b) => (b.value[iy] ?? 0) - (a.value[iy] ?? 0))
    .filter((r) => (r.value[iy] ?? 0) > 0)
    .map((r) => ({
      key: r.code,
      label: r.short,
      sub: `HS ${hs(r.code)}`,
      href: r.machineType && machineMeta(r.machineType) ? href.machine(r.machineType) : null,
      value: r.value[iy] ?? 0,
      display: millions(r.value[iy]),
      aside: percent(machineTotal ? ((r.value[iy] ?? 0) / machineTotal) * 100 : null),
    }))

  return (
    <div className="space-y-6">
      <p className="max-w-3xl leading-relaxed text-ink-2">
        Eurostat records what {name} imports and exports under the customs codes for earthmoving machinery, off-highway dumpers and their
        parts. The figures are trade values in euro for {y0} to {y}. They are not sales, market size or fleet numbers, and they do not
        separate manufacturers or new from used machines.
        <Cite n={n} />
      </p>

      <Figure
        id="trade-groups"
        title={`${name}: trade by product group, ${y0} and ${y}`}
        meta="EUR million · statistical value · partner: all countries"
        note={
          <>
            Each group is the sum of the HS subheadings named with it; no code is counted twice. A dash means that the source holds no
            observation.
          </>
        }
      >
        <div className="-mx-5 -my-5 overflow-x-auto sm:-mx-6">
          <table className="table-spec min-w-[40rem] tabular-nums">
            <caption className="sr-only">
              Imports and exports of {name} by product group in EUR million, {y0} and {y}
            </caption>
            <thead>
              <tr>
                <th scope="col">Product group</th>
                <th scope="col" className="text-right!">
                  Imports {y0}
                </th>
                <th scope="col" className="text-right!">
                  Imports {y}
                </th>
                <th scope="col" className="text-right!">
                  Change
                </th>
                <th scope="col" className="text-right!">
                  Exports {y}
                </th>
              </tr>
            </thead>
            <tbody>
              {groups.map((id) => {
                const g = group(id)
                const imp = v(id, 'import')
                const exp = v(id, 'export')
                return (
                  <tr key={id}>
                    <th scope="row" className="font-normal">
                      <span className="block font-semibold text-ink">{g.label}</span>
                      <span className="block font-mono text-xs text-muted">HS {g.heading ? hs(g.heading) : g.sumOf.map(hs).join(' + ')}</span>
                    </th>
                    <td className="text-right! text-ink-2">{millions(at(t, imp, y0))}</td>
                    <td className="text-right! font-semibold text-ink">{millions(at(t, imp, y))}</td>
                    <td className="text-right! text-ink-2">{signedPercent(pctChange(at(t, imp, y0), at(t, imp, y)), 0)}</td>
                    <td className="text-right! text-ink-2">{millions(at(t, exp, y))}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </Figure>

      <Figure
        id="trade-machines"
        title={`Imports and exports of earthmoving machinery, ${y0}–${y}`}
        meta={`HS 8429 · EUR million · ${name}`}
        table={
          <SeriesTable
            caption={`Imports and exports of earthmoving machinery (HS 8429) of ${name} in EUR million, ${y0} to ${y}`}
            years={t.years}
            columns={[
              { name: 'Imports', cells: v('machines', 'import').map((x) => millions(x)) },
              { name: 'of which from EU countries', cells: groupValues(t, 'machines', 'import', 'intraEU').map((x) => millions(x)) },
              { name: 'Exports', cells: v('machines', 'export').map((x) => millions(x)) },
            ]}
          />
        }
        note={
          <>
            In {y}, {name} imported earthmoving machinery worth {eurMillion(at(t, v('machines', 'import'), y))} (
            {signedPercent(pctChange(at(t, v('machines', 'import'), y - 1), at(t, v('machines', 'import'), y)))} against {y - 1}) and exported{' '}
            {eurMillion(at(t, v('machines', 'export'), y))}.{' '}
            {intra !== null && machineTotal > 0 && (
              <>
                {percent((intra / machineTotal) * 100)} of the import value was dispatched from other EU Member States.
              </>
            )}
            <Cite n={n} />
          </>
        }
      >
        <LineChart
          label={`Imports and exports of earthmoving machinery (HS 8429) of ${name}, ${y0} to ${y}, in EUR million`}
          years={t.years}
          prefix="€"
          suffix="m"
          series={[
            { name: 'Imports', values: toMillions(v('machines', 'import')) },
            { name: 'Exports', values: toMillions(v('machines', 'export')) },
          ]}
        />
      </Figure>

      <Figure
        id="trade-categories"
        title={`Machinery imports by category, ${y}`}
        meta={`HS 8429 subheadings · EUR million · share of ${eurMillion(machineTotal)}`}
        table={
          <div className="overflow-x-auto">
            <table className="table-spec min-w-[44rem] tabular-nums">
              <caption className="sr-only">
                Imports of earthmoving machinery of {name} by HS subheading and Combined Nomenclature line in EUR million, with the number of
                items declared in {y}
              </caption>
              <thead>
                <tr>
                  <th scope="col">Code</th>
                  <th scope="col">Category</th>
                  {tableYears.map((yr) => (
                    <th key={yr} scope="col" className="text-right!">
                      {yr}
                    </th>
                  ))}
                  <th scope="col" className="text-right!">
                    Items {y}
                  </th>
                </tr>
              </thead>
              <tbody>
                {machineRows.flatMap((r) => [
                  <tr key={r.code}>
                    <td className="font-mono text-sm whitespace-nowrap text-ink-2">{hs(r.code)}</td>
                    <th scope="row" className="font-semibold text-ink">
                      {r.label}
                    </th>
                    {tableYears.map((yr) => (
                      <td key={yr} className="text-right! text-ink">
                        {millions(at(t, r.value, yr))}
                      </td>
                    ))}
                    <td className="text-right! text-ink-2">{number(r.units[iy])}</td>
                  </tr>,
                  ...r.lines.map((l) => (
                    <tr key={l.code}>
                      <td className="pl-6! font-mono text-xs whitespace-nowrap text-muted">{hs(l.code)}</td>
                      <th scope="row" className="pl-6! text-sm font-normal text-ink-2">
                        {l.label}
                      </th>
                      {tableYears.map((yr) => (
                        <td key={yr} className="text-right! text-sm text-ink-2">
                          {millions(at(t, l.value, yr))}
                        </td>
                      ))}
                      <td className="text-right! text-sm text-ink-2">{number(l.units[iy])}</td>
                    </tr>
                  )),
                ])}
              </tbody>
            </table>
          </div>
        }
        note={
          <>
            Items are the number of machines declared at eight-digit level; they include compact and used machines, so they are not a count
            of full-size new machines. Indented rows are parts of the row above them.
            <Cite n={n} />
          </>
        }
      >
        <BarList rows={categoryBars} label={`Imports of earthmoving machinery of ${name} by category in ${y}, in EUR million`} />
      </Figure>

      <Figure
        id="trade-parts"
        title={`Imports and exports of machinery parts, ${y0}–${y}`}
        meta={`HS 8431.41, 8431.42 and 8431.49 · EUR million · ${name}`}
        table={
          <SeriesTable
            caption={`Imports and exports of parts for cranes, earthmoving and mining machinery (HS 8431.41, 8431.42, 8431.49) of ${name} in EUR million, ${y0} to ${y}`}
            years={t.years}
            columns={[
              { name: 'Imports', cells: v('parts', 'import').map((x) => millions(x)) },
              { name: 'Exports', cells: v('parts', 'export').map((x) => millions(x)) },
              { name: 'Drilling parts (8431.43), imports', cells: v('drilling-parts', 'import').map((x) => millions(x)) },
            ]}
          />
        }
        note={
          <>
            {group('parts').definition}
            <Cite n={n} />
          </>
        }
      >
        <LineChart
          label={`Imports and exports of parts for cranes, earthmoving and mining machinery of ${name}, ${y0} to ${y}, in EUR million`}
          years={t.years}
          prefix="€"
          suffix="m"
          series={[
            { name: 'Parts imports', values: toMillions(v('parts', 'import')) },
            { name: 'Parts exports', values: toMillions(v('parts', 'export')) },
          ]}
        />
      </Figure>

      <section aria-labelledby="trade-partners">
        <h3 id="trade-partners" className="font-display text-xl leading-tight font-bold text-ink">
          Trading partners, {y}
        </h3>
        <p className="mt-2 max-w-3xl leading-relaxed text-ink-2">
          For goods arriving from another EU Member State, the partner is the country the goods were dispatched from, which can differ
          from the country where they were made.
          <Cite n={n} />
        </p>
        <div className="cellgrid mt-4 grid lg:grid-cols-3">
          <PartnerList t={t} id="machines" flow="import" year={y} title="Machinery imports from" />
          <PartnerList t={t} id="parts" flow="import" year={y} title="Parts imports from" />
          <PartnerList t={t} id="parts" flow="export" year={y} title="Parts exports to" />
        </div>
      </section>

      {rankM && rankP && (
        <Figure
          id="trade-eu"
          title={`${name} among the EU Member States, ${y}`}
          meta="Imports from all countries · EUR million"
          table={
            <div className="overflow-x-auto">
              <table className="table-spec tabular-nums">
                <caption className="sr-only">
                  EU Member States by imports of earthmoving machinery (HS 8429) and of machinery parts (HS 8431.41, 8431.42, 8431.49) in {y},
                  EUR million
                </caption>
                <thead>
                  <tr>
                    <th scope="col" className="w-16">
                      Rank
                    </th>
                    <th scope="col">Member State</th>
                    <th scope="col" className="text-right!">
                      Machinery imports
                    </th>
                    <th scope="col" className="text-right!">
                      Parts imports
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {euMachines.map((r) => (
                    <tr key={r.code} className={r.code === t.reporter.code ? 'bg-accent-soft' : undefined}>
                      <td className="font-mono text-sm text-ink-2">{r.rank}</td>
                      <th scope="row" className={r.code === t.reporter.code ? 'font-bold text-ink' : 'font-medium text-ink'}>
                        {r.name}
                      </th>
                      <td className="text-right! text-ink">{millions(r.value, 0)}</td>
                      <td className="text-right! text-ink-2">{millions(euParts.find((p) => p.code === r.code)?.value ?? null, 0)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          }
          note={
            <>
              Ranked by import value, not by market size. The ranks are calculated by MEK Parts from the Eurostat values.
              <Cite n={n} />
            </>
          }
        >
          <p className="leading-relaxed text-ink-2">
            By import value, {name} ranked <strong className="font-semibold text-ink">{ordinal(rankM.rank)}</strong> of {euMachines.length} EU
            Member States for earthmoving machinery ({eurMillion(rankM.value)}) and{' '}
            <strong className="font-semibold text-ink">{ordinal(rankP.rank)}</strong> for machinery parts ({eurMillion(rankP.value)}) in {y}.
            The table lists all Member States.
          </p>
        </Figure>
      )}

      <ReadingNotes
        title="How to read these figures"
        items={[
          <>
            <strong className="font-semibold text-ink">Trade is not the market.</strong> Imports and exports measure goods crossing the
            border. Machines sold from stock held in the country, rental fleets and machines built in the country do not appear.
          </>,
          <>
            <strong className="font-semibold text-ink">No manufacturer is identified.</strong> Customs codes describe the type of machine,
            not its make. No Caterpillar share or Cat unit figure can be read from these statistics, and none is given here.
          </>,
          <>
            <strong className="font-semibold text-ink">Parts are understated.</strong> Only parts classified under heading 8431 are
            counted. Engine parts have their own heading (8409), as have oil and air filters (8421); there they are not recorded by the
            kind of machine they are for.
          </>,
          <>
            <strong className="font-semibold text-ink">Figures are revised.</strong> Eurostat updates past years. This page shows the
            dataset as published on {longDate(t.dataset.updated)}; every later change is recorded in the update log.
          </>,
          <>
            <strong className="font-semibold text-ink">Totals are calculated here.</strong> Eurostat publishes the value of each customs
            code. Group totals, shares, changes and ranks on this page are calculated by MEK Parts from those values; Eurostat is not
            responsible for them.
          </>,
        ]}
      >
        <p className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold">
          <a href={tradeCsvPath(t.country)} className="inline-flex items-center gap-1.5 text-accent-2 hover:underline" download>
            Download the trade data (CSV) <ArrowRight size={15} aria-hidden />
          </a>
          <Link href={MARKET_METHOD_PATH} className="inline-flex items-center gap-1.5 text-ink hover:text-accent-2">
            Sources and method of the market data <ArrowRight size={15} aria-hidden />
          </Link>
        </p>
      </ReadingNotes>
    </div>
  )
}

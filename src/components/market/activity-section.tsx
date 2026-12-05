import { Cite, type Citations } from '@/components/content-blocks'
import type { Source } from '@/lib/content/schema'
import { lastYear, number, pctChange, signedPercent } from '@/lib/market/load'
import type { Indicators, MarketCountry } from '@/lib/market/schema'
import { Figure, KindLegend, SeriesTable, StatTiles, type Stat } from './blocks'
import { LineChart } from './line-chart'

type Series = Indicators['series'][string]

/** Citation of one imported Eurostat dataset. Several indicators can share a dataset and therefore a citation. */
export function indicatorSource(s: Series, retrieved: string): Source {
  return {
    title: `${s.dataset.label} (dataset ${s.dataset.id}), data as published on ${s.dataset.updated.slice(0, 10)}`,
    publisher: 'Eurostat',
    url: `https://ec.europa.eu/eurostat/databrowser/view/${s.dataset.id}/default/table?lang=en`,
    accessed: retrieved.slice(0, 7),
  }
}

export const indicatorSources = (ind: Indicators): Source[] => Object.values(ind.series).map((s) => indicatorSource(s, ind.retrieved))

/** Eurostat observation flags that change how a value may be read. */
const FLAG: Record<string, string> = { p: 'provisional', e: 'estimated', b: 'break in series', f: 'forecast', d: 'definition differs' }
const flagWord = (flag: string | null) => (flag ? (FLAG[flag] ?? null) : null)

/** "€14.6 billion", "€874 million", "410.2 thousand", "113.0" depending on the indicator's unit. */
function display(s: Series, v: number | null): string {
  if (v === null) return '–'
  if (s.unit.startsWith('EUR million')) return v >= 1000 ? `€${number(v / 1000, 1)} billion` : `€${number(v, 0)} million`
  if (s.unit.startsWith('Thousand')) return `${number(v, 1)} thousand`
  if (s.unit.startsWith('%')) return `${number(v, 1)}%`
  return number(v, s.decimals)
}

const TILES = ['construction-gva', 'gfcf-other-structures', 'gfcf-dwellings', 'construction-employment', 'building-permits-dwellings', 'mining-gva']
const TILE_LABEL: Record<string, string> = {
  'construction-gva': 'Construction, gross value added',
  'gfcf-other-structures': 'Investment in non-residential buildings and civil engineering',
  'gfcf-dwellings': 'Investment in dwellings',
  'construction-employment': 'Employment in construction',
  'building-permits-dwellings': 'Dwellings in building permits',
  'mining-gva': 'Mining and quarrying, gross value added',
}
const SHORT: Record<string, string> = {
  'construction-production': 'Construction output',
  'construction-production-buildings': 'Buildings',
  'construction-production-civil': 'Civil engineering',
  'construction-gva': 'Construction GVA, € m',
  'construction-gva-share': 'Share of total GVA, %',
  'construction-gva-volume': 'Construction GVA, volume index',
  'gfcf-dwellings': 'Dwellings investment, € m',
  'gfcf-other-structures': 'Other structures investment, € m',
  'construction-employment': 'Employment, thousand',
  'building-permits-dwellings': 'Permitted dwellings, thousand',
  'mining-gva': 'Mining GVA, € m',
  'mining-production': 'Mining output index',
}

/**
 * Construction and mining activity: imported Eurostat indicators as tiles and one chart, followed
 * by the national time series of the editorial file (for example production by mineral).
 */
export function ActivitySection({ name, ind, market, cite }: { name: string; ind: Indicators | null; market: MarketCountry | null; cite: Citations }) {
  const y = ind ? lastYear(ind) : 0
  const y0 = ind ? ind.years[0] : 0
  const iy = ind ? ind.years.length - 1 : 0
  const S = ind?.series ?? {}

  const tiles: Stat[] = ind
    ? TILES.filter((id) => S[id] && S[id].values[iy] !== null).map((id) => {
        const s = S[id]
        const share = id === 'construction-gva' ? S['construction-gva-share']?.values[iy] : null
        return {
          label: TILE_LABEL[id],
          value: display(s, s.values[iy]),
          context: `${y}${share ? ` · ${number(share, 1)}% of total gross value added` : s.unit.includes('current prices') ? ' · current prices' : ''}`,
          flag: flagWord(s.flags[iy]) ?? undefined,
          delta: `${signedPercent(pctChange(s.values[0], s.values[iy]), 0)} since ${y0}`,
          trend: s.values,
          cite: <Cite n={cite.n(indicatorSource(s, ind.retrieved))} />,
        }
      })
    : []

  const prod = ['construction-production', 'construction-production-buildings', 'construction-production-civil'].filter((id) => S[id])
  const all = Object.keys(SHORT).filter((id) => S[id])
  const flagged = ind ? [...new Set(all.flatMap((id) => S[id].flags.filter((f): f is string => Boolean(f && FLAG[f]))))] : []
  const kinds = market ? [...new Set(market.series.flatMap((s) => s.points.map((p) => p.kind)))].filter((k) => k !== 'final') : []

  return (
    <div className="space-y-6">
      {ind && tiles.length > 0 && (
        <Figure
          id="activity-indicators"
          title={`${name}: construction and mining in the national accounts, ${y}`}
          meta={`Eurostat · ${y0}–${y} · trend line: ${y0} to ${y}`}
          table={
            <SeriesTable
              caption={`Construction and mining indicators of ${name}, ${y0} to ${y}`}
              years={ind.years}
              columns={all.map((id) => ({
                name: SHORT[id],
                cells: S[id].values.map((v) => (v === null ? null : number(v, S[id].unit.startsWith('EUR million') ? 0 : 1))),
                marks: S[id].flags.map((f) => (f && FLAG[f] ? f : null)),
              }))}
            />
          }
          note={
            <>
              Amounts are at current prices, so they include price increases; the volume index in the data table removes them.
              {flagged.length > 0 && <> Flags in the table: {flagged.map((f) => `${f} = ${FLAG[f]}`).join(', ')}.</>}
            </>
          }
        >
          <div className="-mx-5 -my-5 sm:-mx-6">
            <StatTiles items={tiles} cols={3} />
          </div>
        </Figure>
      )}

      {ind && prod.length > 0 && (
        <Figure
          id="activity-production"
          title={`Production in construction, ${y0}–${y}`}
          meta={`Volume index, 2021 = 100 · calendar adjusted · ${name}`}
          table={
            <SeriesTable
              caption={`Volume index of production in construction of ${name}, 2021 = 100, ${y0} to ${y}`}
              years={ind.years}
              columns={prod.map((id) => ({ name: S[id].label, cells: S[id].values.map((v) => (v === null ? null : number(v, 1))) }))}
            />
          }
          note={
            <>
              The index measures the volume of work done, not its value. Civil engineering covers roads, railways, utilities and other
              works that are not buildings.
              <Cite n={cite.n(indicatorSource(S[prod[0]], ind.retrieved))} />
            </>
          }
        >
          <LineChart
            label={`Volume index of production in construction of ${name}, 2021 = 100, ${y0} to ${y}`}
            years={ind.years}
            zero={false}
            series={prod.map((id) => ({ name: SHORT[id], values: S[id].values, notes: S[id].flags.map(flagWord) }))}
          />
        </Figure>
      )}

      {market?.charts.map((c) => {
        const series = c.series.map((id) => market.series.find((s) => s.id === id)).filter((s): s is NonNullable<typeof s> => Boolean(s))
        if (!series.length) return null
        const periods = [...new Set(series.flatMap((s) => s.points.map((p) => p.period)))].sort()
        const val = (s: (typeof series)[number], p: string) => s.points.find((x) => x.period === p)
        const sources = [...new Map(series.map((s) => [s.source.url, s.source])).values()]
        const marks = (k: string | undefined) => (k === 'provisional' ? 'p' : k === 'estimate' ? 'e' : k === 'forecast' ? 'f' : null)
        // axis and end labels carry a unit only when it is short; a long unit is named once in the line under the title
        const u = series.every((s) => s.unitShort === series[0].unitShort) ? series[0].unitShort : ''
        const affix = u === '€ m' ? { prefix: '€', suffix: 'm' } : { prefix: '', suffix: u && u.length <= 3 ? ` ${u}` : '' }
        return (
          <Figure
            key={c.id}
            id={`chart-${c.id}`}
            title={c.title}
            meta={c.meta}
            table={
              <SeriesTable
                caption={`${c.title} (${c.meta})`}
                years={periods}
                columns={series.map((s) => ({
                  name: `${s.title} (${s.unitShort})`,
                  cells: periods.map((p) => {
                    const v = val(s, p)?.value
                    return v === null || v === undefined ? null : number(v, s.decimals)
                  }),
                  marks: periods.map((p) => marks(val(s, p)?.kind)),
                }))}
              />
            }
            note={
              <>
                {c.note}
                {sources.map((s) => (
                  <Cite key={s.url} n={cite.n(s)} />
                ))}
              </>
            }
          >
            <LineChart
              label={`${c.title} (${c.meta})`}
              years={periods.map(Number)}
              zero={c.zero}
              decimals={Math.max(...series.map((s) => s.decimals))}
              prefix={affix.prefix}
              suffix={affix.suffix}
              series={series.map((s) => ({
                name: s.short,
                values: periods.map((p) => val(s, p)?.value ?? null),
                notes: periods.map((p) => {
                  const k = val(s, p)?.kind
                  return k && k !== 'final' ? k : null
                }),
              }))}
            />
          </Figure>
        )
      })}

      {kinds.length > 0 && <KindLegend kinds={kinds} />}
    </div>
  )
}

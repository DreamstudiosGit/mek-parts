import Link from 'next/link'
import type { CSSProperties } from 'react'
import { Cite, type Citations } from '@/components/content-blocks'
import { Container, cx } from '@/components/ui'
import type { Family, Model } from '@/lib/content/kb-schema'
import { kbHref, productionLabel } from '@/lib/content/kb'
import { ScrollBox } from './model-bits'

/**
 * Production timeline of a model family on a dark blueprint band.
 *
 * Pure CSS: every bar is absolutely positioned in percent of the year axis. Bars are placed only
 * from documented years; generations without any year are listed separately. Overlapping
 * generations (and labels that would run into each other at the minimum width) go into lanes.
 * The bars themselves form an ordered list of links, so the chart is also the accessible list.
 */

/** minimum width of the axis in rem — below that the band scrolls horizontally */
const TRACK_REM = 56
const LANE_REM = 4
/** horizontal room kept free after a label, in rem */
const GAP_REM = 1

type Placed = {
  model: Model
  start: number
  end: number
  kind: 'closed' | 'ongoing' | 'from-only' | 'to-only'
  lane: number
  /** label runs to the left of the bar end instead of right from its start (bars near the axis end) */
  alignEnd: boolean
}

/** Rough width of the one-line label "320D 2003–2011" in rem (mono: ~0.6em per character). */
const labelRem = (m: Model) => m.designation.length * 0.53 + 0.6 + productionLabel(m).length * 0.43

function place(models: Model[], now: number) {
  const placed: Placed[] = []
  const unplaced: Model[] = []
  for (const m of models) {
    const { from, to, ongoing } = m.production
    const base = { model: m, lane: 0, alignEnd: false }
    if (from !== null && to !== null) placed.push({ ...base, start: from, end: to, kind: 'closed' })
    else if (from !== null && ongoing)
      placed.push({
        ...base,
        start: from,
        end: Math.max(now, from),
        kind: 'ongoing',
      })
    else if (from !== null) placed.push({ ...base, start: from, end: from, kind: 'from-only' })
    else if (to !== null) placed.push({ ...base, start: to, end: to, kind: 'to-only' })
    else unplaced.push(m)
  }
  if (!placed.length) return { placed, unplaced, lo: 0, hi: 0, lanes: 0 }

  const lo = Math.min(...placed.map((p) => p.start))
  const hi = Math.max(lo + 1, ...placed.map((p) => p.end))
  const yearsPerRem = (hi - lo) / TRACK_REM

  // space each bar takes on its lane at the minimum width: the bar itself and its label
  const occ = new Map<Placed, { from: number; to: number }>()
  for (const p of placed) {
    const label = labelRem(p.model) * yearsPerRem
    // a label that would run past the axis end is right-aligned to the bar end instead
    p.alignEnd = p.start + label > hi + 1.5 * yearsPerRem && p.end - label >= lo
    const gap = GAP_REM * yearsPerRem
    // bars may touch (a changeover year shared by two generations); labels keep a gap
    const from = p.alignEnd ? Math.min(p.start, p.end - label - gap) : p.start
    const to = p.alignEnd ? p.end : Math.max(p.end, p.start + label + gap)
    occ.set(p, { from, to })
  }

  // greedy lane assignment: a lane is free once the previous bar and its label have ended
  const laneEnds: number[] = []
  for (const p of [...placed].sort((a, b) => occ.get(a)!.from - occ.get(b)!.from || a.model.order - b.model.order)) {
    const o = occ.get(p)!
    let lane = laneEnds.findIndex((end) => end <= o.from)
    if (lane === -1) lane = laneEnds.length
    laneEnds[lane] = o.to
    p.lane = lane
  }
  return { placed, unplaced, lo, hi, lanes: laneEnds.length }
}

function ticks(lo: number, hi: number) {
  const d = hi - lo
  const step = d <= 12 ? 1 : d <= 26 ? 2 : d <= 60 ? 5 : 10
  const out = new Set<number>([lo, hi])
  for (let y = Math.ceil(lo / step) * step; y < hi; y += step) {
    if (y - lo >= step * 0.6 && hi - y >= step * 0.6) out.add(y)
  }
  return [...out].sort((a, b) => a - b)
}

export function FamilyTimeline({ family, models, cite }: { family: Family; models: Model[]; cite: Citations }) {
  const now = new Date().getUTCFullYear()
  const { placed, unplaced, lo, hi, lanes } = place(models, now)
  const pct = (y: number) => ((y - lo) / (hi - lo)) * 100
  const hasOngoing = placed.some((p) => p.kind === 'ongoing')
  // a chart needs at least two generations and one real span; a single year or a row of open ends reads better as a list
  const chart = placed.length >= 2 && placed.some((p) => p.kind === 'closed' || p.kind === 'ongoing')
  const yearTicks = placed.length ? ticks(lo, hi) : []
  const name = family.name

  return (
    <section aria-labelledby="timeline" className="bg-blueprint py-16 text-white sm:py-20">
      <Container>
        <p className="eyebrow text-accent-bright">Timeline</p>
        <h2 id="timeline" className="mt-2 text-[1.7rem] leading-tight font-bold text-white sm:text-[2rem]">
          {name} production timeline
        </h2>
        {placed.length > 0 && (
          <p className="mt-3 max-w-2xl leading-relaxed text-fog">
            <span className={chart ? 'max-sm:hidden' : 'hidden'}>
              Each bar spans the documented production years of one generation. Generations built in parallel, for example regional models, run on
              separate lines.
              {placed.some((p) => p.kind === 'from-only' || p.kind === 'to-only') &&
                ' A bar that fades out marks a generation with only one documented year: the other end of its production run is open.'}
            </span>
            <span className={cx(chart && 'sm:hidden')}>The documented production years of each generation, oldest first.</span>
          </p>
        )}

        {chart && (
          <ScrollBox label={`${name} timeline, scrollable`} dark className="mt-10 bg-white/[0.02] max-sm:hidden">
            <div className="px-5 pt-6 pb-4" style={{ minWidth: `${TRACK_REM + 4}rem` }}>
              {/* coordinate box: 0 % = first documented year, 100 % = last (or this year) */}
              <div className="relative mr-8">
                {/* vertical year lines behind the bars */}
                <div aria-hidden="true" className="pointer-events-none absolute inset-0">
                  {yearTicks.map((y) => (
                    <span key={y} className="absolute top-0 bottom-0 w-px bg-white/[0.08]" style={{ left: `${pct(y)}%` }} />
                  ))}
                  {hasOngoing && hi === now && (
                    <span className="absolute top-0 bottom-0 border-l border-dashed border-accent-bright/50" style={{ left: '100%' }} />
                  )}
                </div>

                <ol aria-label={`Generations of the ${name} by production years`} className="relative" style={{ height: `${lanes * LANE_REM}rem` }}>
                  {[...placed]
                    .sort((a, b) => a.model.order - b.model.order)
                    .map((p) => {
                      const current = p.model.status === 'current'
                      const partial = p.kind === 'from-only' || p.kind === 'to-only'
                      const style: CSSProperties = {
                        left: `${pct(p.start)}%`,
                        width: `${pct(p.end) - pct(p.start)}%`,
                        top: `${p.lane * LANE_REM}rem`,
                      }
                      return (
                        <li key={p.model.slug} className="absolute h-[3.25rem]" style={style}>
                          <Link
                            href={kbHref.model(p.model)}
                            className="group absolute inset-y-0 left-0 flex min-w-[0.75rem] w-full flex-col justify-end"
                          >
                            <span className={cx('pointer-events-none mb-1.5 flex items-baseline gap-2 whitespace-nowrap', p.alignEnd && 'self-end')}>
                              <span className="font-mono text-sm font-semibold text-white group-hover:text-accent-bright">{p.model.designation}</span>
                              <span className="font-mono text-[0.68rem] tracking-wide text-fog">{productionLabel(p.model)}</span>
                              <span className="sr-only">, {p.model.generation}</span>
                              {partial && <span className="sr-only">, other end of production not documented</span>}
                            </span>
                            <span
                              aria-hidden="true"
                              className={cx(
                                'relative ml-[3px] block h-2.5 transition-colors',
                                !partial && 'border',
                                p.kind === 'from-only'
                                  ? 'w-14 border-l-2 border-white/60 bg-linear-to-r from-white/30 to-transparent group-hover:border-accent-bright group-hover:from-accent-bright/50'
                                  : p.kind === 'to-only'
                                    ? 'w-14 -translate-x-full border-r-2 border-white/60 bg-linear-to-l from-white/30 to-transparent group-hover:border-accent-bright group-hover:from-accent-bright/50'
                                    : current
                                      ? 'border-accent-bright bg-accent-bright/80 group-hover:bg-accent-bright'
                                      : 'border-white/40 bg-white/15 group-hover:border-accent-bright group-hover:bg-accent-bright/40',
                                p.kind === 'ongoing' && 'border-r-0',
                              )}
                            >
                              {/* open end: production continues */}
                              {p.kind === 'ongoing' && (
                                <span className="absolute top-1/2 left-full w-6 -translate-y-1/2 border-t-2 border-dashed border-accent-bright" />
                              )}
                            </span>
                          </Link>
                        </li>
                      )
                    })}
                </ol>

                {/* year axis */}
                <div aria-hidden="true" className="relative mt-3 h-6 border-t border-white/30">
                  {yearTicks.map((y, i) => (
                    <span
                      key={y}
                      className={cx(
                        'absolute top-0 flex flex-col font-mono text-[0.68rem] tracking-wide text-fog',
                        i === 0 ? 'items-start' : i === yearTicks.length - 1 ? 'items-end -translate-x-full' : 'items-center -translate-x-1/2',
                      )}
                      style={{ left: `${pct(y)}%` }}
                    >
                      <span className="block h-1.5 w-px bg-white/40" />
                      <span className="mt-1">{hasOngoing && y === now && i === yearTicks.length - 1 ? 'Today' : y}</span>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </ScrollBox>
        )}

        {placed.length > 0 && (
          /* narrow screens, and families with too few documented years for a chart, get a plain list */
          <ol
            aria-label={`Generations of the ${name} by production years`}
            className={cx('mt-8 divide-y divide-white/10 border-y border-white/10', chart ? 'sm:hidden' : 'sm:max-w-xl')}
          >
            {[...placed]
              .sort((a, b) => a.model.order - b.model.order)
              .map((p) => (
                <li key={p.model.slug}>
                  <Link href={kbHref.model(p.model)} className="flex items-baseline justify-between gap-4 py-3">
                    <span className="font-mono text-sm font-semibold text-white">{p.model.designation}</span>
                    <span className="font-mono text-xs text-fog">{productionLabel(p.model)}</span>
                  </Link>
                </li>
              ))}
          </ol>
        )}

        {unplaced.length > 0 && (
          <div className={cx(placed.length > 0 ? 'mt-8' : 'mt-8 border border-white/15 p-5')}>
            <h3 className="eyebrow text-fog">Years not documented</h3>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-fog">
              No reliable source gives production years for {unplaced.length === 1 ? 'this generation' : 'these generations'}
              {chart && (unplaced.length === 1 ? ', so it is not placed on the axis' : ', so they are not placed on the axis')}.
            </p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {unplaced.map((m) => (
                <li key={m.slug}>
                  <Link
                    href={kbHref.model(m)}
                    className="inline-block border border-dashed border-white/40 px-2.5 py-1 font-mono text-sm text-white hover:border-accent-bright hover:text-accent-bright"
                  >
                    {m.designation}
                    <span className="sr-only">, {m.generation}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}

        {family.milestones.length > 0 && (
          <div className="mt-14">
            <h3 className="eyebrow text-fog">Milestones</h3>
            <ol className="cellgrid cellgrid-dark mt-4 grid lg:grid-cols-2 [&_sup_a]:text-accent-bright">
              {family.milestones.map((x, i) => (
                <li key={i} className="grid grid-cols-[3.75rem_minmax(0,1fr)] gap-4 p-5">
                  <p className="font-mono text-sm font-medium text-accent-bright">
                    <time dateTime={String(x.year)}>{x.year}</time>
                  </p>
                  <div>
                    <h4 className="font-display text-lg leading-snug font-bold text-white">{x.title}</h4>
                    <p className="mt-1.5 leading-relaxed text-fog">
                      {x.text}
                      <Cite n={cite.n(x.source)} />
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        )}
      </Container>
    </section>
  )
}

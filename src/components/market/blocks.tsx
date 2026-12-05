import Link from 'next/link'
import type { ReactNode } from 'react'
import { ChevronDown } from '@/components/icons'
import { Tag } from '@/components/kb/shared'
import { cx } from '@/components/ui'
import type { FigureKind } from '@/lib/market/schema'

/* Server-rendered building blocks of the market sections. Every figure is plain HTML text; the
   charts only repeat what the tables next to them hold. */

/** A chart or table with its title, unit line, optional data table and source note. */
export function Figure({
  id,
  title,
  meta,
  children,
  table,
  note,
  className,
}: {
  id?: string
  title: ReactNode
  /** unit, period and scope in one line */
  meta?: ReactNode
  children: ReactNode
  /** the same figures as an HTML table, shown on request */
  table?: ReactNode
  note?: ReactNode
  className?: string
}) {
  return (
    <figure id={id} className={cx('scroll-mt-28 border border-line bg-card', className)}>
      <figcaption className="border-b border-line px-5 py-4 sm:px-6">
        <h3 className="font-display text-xl leading-tight font-bold text-ink">{title}</h3>
        {meta && <p className="mt-1 font-mono text-[0.7rem] tracking-wide text-muted uppercase">{meta}</p>}
      </figcaption>
      <div className="px-5 py-5 sm:px-6">{children}</div>
      {table && (
        <details className="group border-t border-line">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-3 text-sm font-semibold text-ink-2 hover:text-accent-2 sm:px-6">
            Data table
            <ChevronDown size={16} aria-hidden className="text-muted transition-transform duration-300 group-open:rotate-180" />
          </summary>
          <div className="border-t border-line">{table}</div>
        </details>
      )}
      {note && <p className="border-t border-line px-5 py-3 text-sm leading-relaxed text-muted sm:px-6">{note}</p>}
    </figure>
  )
}

/** Years down the side, one column per series. Missing observations are shown as a dash, never as 0. */
export function SeriesTable({
  caption,
  years,
  columns,
}: {
  caption: string
  years: (number | string)[]
  columns: { name: string; cells: (string | null)[]; marks?: (string | null)[] }[]
}) {
  return (
    <div className="overflow-x-auto">
      <table className="table-spec tabular-nums">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr>
            <th scope="col">Year</th>
            {columns.map((c) => (
              <th key={c.name} scope="col" className="text-right!">
                {c.name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {years.map((y, i) => (
            <tr key={y}>
              <th scope="row" className="font-mono text-sm font-medium text-ink-2">
                {y}
              </th>
              {columns.map((c) => (
                <td key={c.name} className="text-right! text-ink">
                  {c.cells[i] ?? '–'}
                  {c.marks?.[i] && <sup className="ml-0.5 font-mono text-[0.68em] text-muted">{c.marks[i]}</sup>}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export type BarRow = {
  key: string
  label: ReactNode
  /** short muted note after the label, e.g. the product code */
  sub?: ReactNode
  href?: string | null
  value: number
  display: string
  /** right-hand secondary figure, e.g. a share */
  aside?: string
  highlight?: boolean
  muted?: boolean
}

/**
 * Ranked horizontal bars as a list: label, thin bar, value at the tip. One hue, because the bars
 * show one measure; the highlighted row (the country the page is about) takes the accent.
 */
export function BarList({ rows, max, label, compact }: { rows: BarRow[]; max?: number; label: string; compact?: boolean }) {
  const top = max ?? Math.max(...rows.map((r) => r.value), 0)
  return (
    <ol aria-label={label} className={cx('divide-y divide-line', compact ? 'text-sm' : 'text-[0.95rem]')}>
      {rows.map((r) => (
        <li key={r.key} className={cx('grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-4', compact ? 'py-1.5' : 'py-2')}>
          <div className="min-w-0">
            <p className={cx('truncate', r.highlight ? 'font-bold text-ink' : r.muted ? 'text-muted' : 'font-medium text-ink')}>
              {r.href ? (
                <Link href={r.href} className="link hover:text-accent-2">
                  {r.label}
                </Link>
              ) : (
                r.label
              )}
              {r.sub && <span className="ml-2.5 font-mono text-xs font-normal text-muted">{r.sub}</span>}
            </p>
            <div aria-hidden className={cx('mt-1.5 h-2', compact && 'mt-1 h-1.5')}>
              <div
                className={cx('h-full min-w-0.5 rounded-r-[4px]', r.highlight ? 'bg-chart-2' : r.muted ? 'bg-line-2' : 'bg-chart-1')}
                style={{ width: `${top ? Math.max(0.4, (r.value / top) * 100) : 0}%` }}
              />
            </div>
          </div>
          <p className="text-right whitespace-nowrap tabular-nums">
            <span className={cx('font-semibold', r.muted ? 'text-ink-2' : 'text-ink')}>{r.display}</span>
            {r.aside && <span className="ml-2 inline-block w-11 text-right text-muted">{r.aside}</span>}
          </p>
        </li>
      ))}
    </ol>
  )
}

/** Small trend line for a figure tile: de-emphasised line, the latest point in the series colour. */
export function Sparkline({ values, width = 132, height = 36 }: { values: (number | null)[]; width?: number; height?: number }) {
  const pts = values.map((v, i) => ({ v, i })).filter((p): p is { v: number; i: number } => p.v !== null)
  if (pts.length < 2) return null
  const min = Math.min(...pts.map((p) => p.v))
  const max = Math.max(...pts.map((p) => p.v))
  const px = (i: number) => 4 + (i / (values.length - 1)) * (width - 8)
  const py = (v: number) => height - 5 - ((v - min) / (max - min || 1)) * (height - 10)
  const last = pts[pts.length - 1]
  return (
    <svg viewBox={`0 0 ${width} ${height}`} width={width} height={height} aria-hidden className="block">
      <path
        d={pts.map((p, n) => `${n ? 'L' : 'M'}${px(p.i).toFixed(1)},${py(p.v).toFixed(1)}`).join('')}
        fill="none"
        stroke="var(--color-line-2)"
        strokeWidth={2}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <circle cx={px(last.i)} cy={py(last.v)} r={3.5} fill="var(--color-chart-1)" stroke="var(--color-card)" strokeWidth={2} />
    </svg>
  )
}

export type Stat = {
  label: string
  value: string
  /** what the value is measured in or refers to, e.g. "2025 · HS 8429" */
  context: string
  /** signed change with the period it is compared with, e.g. "+24.0% vs 2024" */
  delta?: string
  trend?: (number | null)[]
  /** e.g. "provisional" */
  flag?: string
  cite?: ReactNode
}

/** Headline figures. Each tile names its year and definition, so a single tile can be quoted on its own. */
export function StatTiles({ items, cols = 4 }: { items: Stat[]; cols?: 2 | 3 | 4 }) {
  return (
    <dl className={cx('cellgrid grid', cols === 4 && 'sm:grid-cols-2 xl:grid-cols-4', cols === 3 && 'sm:grid-cols-3', cols === 2 && 'sm:grid-cols-2')}>
      {items.map((s) => (
        <div key={s.label} className="flex flex-col bg-card p-5">
          <dt className="font-mono text-[0.68rem] leading-snug tracking-wide text-muted uppercase">{s.label}</dt>
          <dd className="mt-2 flex flex-1 flex-col">
            <span className="font-display text-[1.9rem] leading-none font-bold text-ink">
              {s.value}
              {s.cite}
            </span>
            <span className="mt-2 text-sm leading-snug text-ink-2">
              {s.context}
              {s.flag && (
                <>
                  {' '}
                  <Tag>{s.flag}</Tag>
                </>
              )}
            </span>
            {(s.delta || s.trend) && (
              <span className="mt-auto flex items-end justify-between gap-3 pt-4">
                {s.delta && <span className="text-sm font-semibold text-ink tabular-nums">{s.delta}</span>}
                {s.trend && <Sparkline values={s.trend} width={96} height={30} />}
              </span>
            )}
          </dd>
        </div>
      ))}
    </dl>
  )
}

const KIND: Record<FigureKind, { label: string; tone: 'plain' | 'amber'; text: string }> = {
  final: { label: 'Reported', tone: 'plain', text: 'A measured figure or a completed event, as reported by the source.' },
  provisional: { label: 'Provisional', tone: 'plain', text: 'Published by the source as provisional; it may be revised.' },
  forecast: { label: 'Planned', tone: 'amber', text: 'A plan, budget or target date stated by the source. It has not happened yet.' },
  estimate: { label: 'Estimate', tone: 'amber', text: 'An estimate made by the source, not a measurement.' },
}

/** Says whether a figure is a measurement, a provisional value, a plan or an estimate. */
export function KindTag({ kind }: { kind: FigureKind }) {
  return (
    <span title={KIND[kind].text}>
      <Tag tone={KIND[kind].tone}>{KIND[kind].label}</Tag>
    </span>
  )
}

export function KindLegend({ kinds, className }: { kinds: FigureKind[]; className?: string }) {
  return (
    <dl className={cx('flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted', className)}>
      {kinds.map((k) => (
        <div key={k} className="flex items-baseline gap-2">
          <dt>
            <KindTag kind={k} />
          </dt>
          <dd className="leading-snug">{KIND[k].text}</dd>
        </div>
      ))}
    </dl>
  )
}

/** Bordered note for definitions and limits of the figures. */
export function ReadingNotes({ title, items, children }: { title: string; items: ReactNode[]; children?: ReactNode }) {
  return (
    <div className="border border-dashed border-line-2 bg-paper-2 p-5 sm:p-6">
      <h3 className="eyebrow text-muted">{title}</h3>
      <ul className="mt-3 list-[square] space-y-2 pl-5 text-[0.95rem] leading-relaxed text-ink-2 marker:text-accent">
        {items.map((it, i) => (
          <li key={i}>{it}</li>
        ))}
      </ul>
      {children}
    </div>
  )
}

'use client'

import { useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'

export type ChartSeries = {
  name: string
  values: (number | null)[]
  /** per-point note shown in the readout, e.g. "provisional" */
  notes?: (string | null)[]
}

type Props = {
  /** accessible name: what the chart shows, with unit and period */
  label: string
  years: number[]
  series: ChartSeries[]
  decimals?: number
  prefix?: string
  suffix?: string
  /** start the value axis at zero (amounts); off for index series */
  zero?: boolean
  height?: number
}

/** Categorical series colours (validated for colour-vision deficiency against the card surface, see globals.css). */
const COLORS = ['var(--color-chart-1)', 'var(--color-chart-2)', 'var(--color-chart-3)', 'var(--color-chart-4)']
const SSR_WIDTH = 720

function niceTicks(min: number, max: number, target = 4) {
  const span = max - min || Math.abs(max) || 1
  const raw = span / target
  const mag = 10 ** Math.floor(Math.log10(raw))
  const n = raw / mag
  const step = (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * mag
  const lo = Math.floor(min / step) * step
  const hi = Math.ceil(max / step) * step
  const ticks: number[] = []
  for (let v = lo; v <= hi + step / 2; v += step) ticks.push(Math.round(v / step) * step)
  return { lo, hi, ticks, step }
}

/**
 * Line chart for yearly series: 2px lines, end labels, a legend for two or more series and a
 * crosshair readout that lists every series for the year under the pointer (arrow keys do the same).
 * The figures themselves are also in the data table next to the chart, so nothing depends on hovering.
 */
export function LineChart({ label, years, series, decimals = 1, prefix = '', suffix = '', zero = true, height = 280 }: Props) {
  const wrap = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(SSR_WIDTH)
  const [active, setActive] = useState<number | null>(null)
  const id = useId()

  useEffect(() => {
    const el = wrap.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setWidth(Math.max(280, Math.round(e.contentRect.width))))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const fmt = (v: number) => `${prefix}${v.toLocaleString('en-GB', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}${suffix}`
  const narrow = width < 520
  const endLabels = series.length <= 4 && !narrow
  const all = series.flatMap((s) => s.values).filter((v): v is number => v !== null)
  const { lo, hi, ticks, step } = niceTicks(zero ? Math.min(0, ...all) : Math.min(...all), Math.max(...all))
  const tickDecimals = step < 1 ? 1 : 0
  const fmtTick = (v: number) => `${prefix}${v.toLocaleString('en-GB', { minimumFractionDigits: tickDecimals, maximumFractionDigits: tickDecimals })}${suffix}`

  const longestEnd = endLabels ? Math.max(...series.map((s) => fmt(s.values.findLast((v) => v !== null) ?? 0).length)) : 0
  const m = { top: 14, right: endLabels ? 18 + longestEnd * 7.2 : 14, bottom: 28, left: 12 + Math.max(...ticks.map((t) => fmtTick(t).length)) * 7 }
  const w = width - m.left - m.right
  const h = height - m.top - m.bottom
  const x = (i: number) => m.left + (years.length > 1 ? (i / (years.length - 1)) * w : w / 2)
  const y = (v: number) => m.top + h - ((v - lo) / (hi - lo || 1)) * h

  const path = (values: (number | null)[]) => {
    let d = ''
    let pen = false
    values.forEach((v, i) => {
      if (v === null) pen = false
      else {
        d += `${pen ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`
        pen = true
      }
    })
    return d
  }

  // end labels: one per series at its last value, pushed apart when two lines end close together
  const ends = series
    .map((s, k) => {
      const i = s.values.findLastIndex((v) => v !== null)
      return i < 0 ? null : { k, i, v: s.values[i] as number, y: y(s.values[i] as number) }
    })
    .filter((e): e is NonNullable<typeof e> => e !== null)
    .sort((a, b) => a.y - b.y)
  for (let n = 1; n < ends.length; n++) if (ends[n].y - ends[n - 1].y < 15) ends[n].y = ends[n - 1].y + 15

  const everyOther = years.length * 34 > w
  const showYear = (i: number) => !everyOther || (years.length - 1 - i) % 2 === 0

  const pick = (clientX: number) => {
    const el = wrap.current
    if (!el) return
    const px = clientX - el.getBoundingClientRect().left
    const i = Math.round(((px - m.left) / (w || 1)) * (years.length - 1))
    setActive(Math.max(0, Math.min(years.length - 1, i)))
  }
  const onMove = (e: PointerEvent) => pick(e.clientX)
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault()
      const d = e.key === 'ArrowRight' ? 1 : -1
      setActive((a) => Math.max(0, Math.min(years.length - 1, (a ?? (d > 0 ? -1 : years.length)) + d)))
    } else if (e.key === 'Escape') setActive(null)
    else if (e.key === 'Home') setActive(0)
    else if (e.key === 'End') setActive(years.length - 1)
  }

  const tipLeft = active === null ? 0 : x(active)
  const tipRight = active !== null && tipLeft > width * 0.6

  return (
    <div>
      {series.length > 1 && (
        <ul className="mb-3 flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-ink-2">
          {series.map((s, k) => (
            <li key={s.name} className="flex items-center gap-2">
              <span aria-hidden className="h-0.5 w-5 rounded-full" style={{ background: COLORS[k % COLORS.length] }} />
              {s.name}
            </li>
          ))}
        </ul>
      )}
      <div
        ref={wrap}
        className="relative touch-pan-y outline-offset-4 select-none"
        tabIndex={0}
        role="group"
        aria-label={`${label}. Use the left and right arrow keys to read the values year by year; the data table below holds all figures.`}
        aria-describedby={active !== null ? `${id}-tip` : undefined}
        onPointerMove={onMove}
        onPointerDown={onMove}
        onPointerLeave={() => setActive(null)}
        onKeyDown={onKey}
        onBlur={() => setActive(null)}
      >
        <svg viewBox={`0 0 ${width} ${height}`} width="100%" height={height} role="img" aria-label={label} className="block overflow-visible">
          {ticks.map((t) => (
            <g key={t}>
              <line x1={m.left} x2={m.left + w} y1={y(t)} y2={y(t)} stroke="var(--color-line)" strokeWidth={1} />
              <text x={m.left - 8} y={y(t)} dy="0.32em" textAnchor="end" className="fill-muted font-mono text-[11px] tabular-nums">
                {fmtTick(t)}
              </text>
            </g>
          ))}
          {years.map(
            (yr, i) =>
              showYear(i) && (
                <text key={yr} x={x(i)} y={height - 8} textAnchor="middle" className="fill-muted font-mono text-[11px] tabular-nums">
                  {yr}
                </text>
              ),
          )}
          {active !== null && <line x1={x(active)} x2={x(active)} y1={m.top} y2={m.top + h} stroke="var(--color-line-2)" strokeWidth={1} />}
          {series.map((s, k) => (
            <path key={s.name} d={path(s.values)} fill="none" stroke={COLORS[k % COLORS.length]} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
          ))}
          {ends.map((e) => (
            <g key={e.k}>
              <circle cx={x(e.i)} cy={y(e.v)} r={4} fill={COLORS[e.k % COLORS.length]} stroke="var(--color-card)" strokeWidth={2} />
              {endLabels && (
                <text x={x(e.i) + 10} y={e.y} dy="0.34em" className="fill-ink text-[12.5px] font-semibold tabular-nums">
                  {fmt(e.v)}
                </text>
              )}
            </g>
          ))}
          {active !== null &&
            series.map((s, k) => {
              const v = s.values[active]
              return v === null ? null : <circle key={s.name} cx={x(active)} cy={y(v)} r={4.5} fill={COLORS[k % COLORS.length]} stroke="var(--color-card)" strokeWidth={2} />
            })}
        </svg>
        {active !== null && (
          <div
            id={`${id}-tip`}
            role="status"
            className="pointer-events-none absolute top-1 z-10 min-w-36 border border-line-2 bg-card px-3 py-2 text-sm shadow-[0_6px_20px_rgb(16_34_44/0.12)]"
            style={{ left: tipLeft, transform: tipRight ? 'translateX(calc(-100% - 12px))' : 'translateX(12px)' }}
          >
            <p className="font-mono text-[0.7rem] tracking-wide text-muted">{years[active]}</p>
            <ul className="mt-1 space-y-0.5">
              {series.map((s, k) => {
                const v = s.values[active]
                const note = s.notes?.[active]
                return (
                  <li key={s.name} className="flex items-baseline gap-2 whitespace-nowrap">
                    <span aria-hidden className="h-0.5 w-3 shrink-0 translate-y-[-0.25em] rounded-full" style={{ background: COLORS[k % COLORS.length] }} />
                    <span className="font-semibold text-ink tabular-nums">{v === null ? 'no data' : fmt(v)}</span>
                    <span className="text-muted">
                      {s.name}
                      {note ? ` (${note})` : ''}
                    </span>
                  </li>
                )
              })}
            </ul>
          </div>
        )}
      </div>
    </div>
  )
}

'use client'

import { useRouter } from 'next/navigation'
import { memo, useCallback, useEffect, useId, useMemo, useRef, useState, useSyncExternalStore, type CSSProperties, type MouseEvent, type PointerEvent } from 'react'
import type { MapData } from '@/lib/world-map-data'
import { ArrowRight } from './icons'
import { cx } from './ui'

type View = { x: number; y: number; w: number; h: number }
type Box = [number, number, number, number]

let dataPromise: Promise<MapData> | null = null
const loadMap = () => (dataPromise ??= fetch('/world-map-data.json', { cache: 'no-cache' }).then((r) => r.json() as Promise<MapData>))

const subscribeTouch = (cb: () => void) => {
  const mq = window.matchMedia('(hover: none)')
  mq.addEventListener('change', cb)
  return () => mq.removeEventListener('change', cb)
}
const isTouch = () => window.matchMedia('(hover: none)').matches

const REGION_ORDER = ['africa', 'middle-east', 'asia', 'europe', 'north-america', 'latin-america', 'oceania']
const LIFT_LAYERS = [0.14, 0.28, 0.42, 0.56, 0.7, 0.84]

function union(boxes: Box[]): Box | null {
  if (!boxes.length) return null
  return boxes.reduce<Box>((a, b) => [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])], [Infinity, Infinity, -Infinity, -Infinity])
}

/** Smallest view with the container's aspect ratio that contains `box` plus padding. */
function fit(box: Box, aspect: number, pad = 0.12): View {
  let w = Math.max(box[2] - box[0], 60) * (1 + pad * 2)
  let h = Math.max(box[3] - box[1], 60) * (1 + pad * 2)
  if (w / h < aspect) w = h * aspect
  else h = w / aspect
  return { x: (box[0] + box[2]) / 2 - w / 2, y: (box[1] + box[3]) / 2 - h / 2, w, h }
}

/* ------------------------------------------------------------------ static shapes (never re-rendered on hover) */
const Shapes = memo(function Shapes({ data, uid, active }: { data: MapData; uid: string; active?: string }) {
  return (
    <g className="wm-shapes">
      {data.countries.map((c) => {
        const delay = Math.round((Math.hypot(c.m[0] - data.hub[0], c.m[1] - data.hub[1]) / data.w) * 1100)
        const path = (
          <path
            id={`${uid}-${c.k}`}
            d={c.d}
            data-k={c.k}
            vectorEffect="non-scaling-stroke"
            className={cx('wm-c', c.s ? (c.s === active ? 'wm-active' : 'wm-page') : c.x ? 'wm-x' : 'wm-none')}
            style={c.s ? ({ ['--d' as string]: delay } as CSSProperties) : undefined}
          />
        )
        return c.h ? (
          <a key={c.k} href={c.h} tabIndex={-1} aria-hidden data-k={c.k}>
            {path}
          </a>
        ) : (
          <g key={c.k}>{path}</g>
        )
      })}
    </g>
  )
})

/** Dots for countries that are only a few pixels wide on the world view, so they stay visible and can be picked. */
const Dots = memo(function Dots({ data, active }: { data: MapData; active?: string }) {
  return (
    <g>
      {data.countries
        .filter((c) => c.s && Math.max(c.m[2] - c.m[0], c.m[3] - c.m[1]) < 44)
        .map((c) => (
          <a key={c.k} href={c.h} tabIndex={-1} aria-hidden data-k={c.k}>
            <g style={{ transform: `translate(${(c.m[0] + c.m[2]) / 2}px, ${(c.m[1] + c.m[3]) / 2}px) scale(var(--u))` }}>
              <circle r={9} data-k={c.k} className="wm-dot-hit" />
              <circle r={3.2} data-k={c.k} className={cx('wm-dot', c.s === active && 'wm-dot-active')} />
            </g>
          </a>
        ))}
    </g>
  )
})

export function InteractiveMap({
  focus,
  active,
  compact,
  className,
  label = 'Interactive world map of the MEK Parts country pages',
}: {
  /** country slugs the initial view zooms to (default: the whole world) */
  focus?: string[]
  /** slug of the country whose page this is */
  active?: string
  /** small variant for page headers: no region filter, no legend */
  compact?: boolean
  className?: string
  label?: string
}) {
  const uid = `wm${useId().replace(/[^a-z0-9]/gi, '')}`
  const router = useRouter()
  const boxRef = useRef<HTMLDivElement>(null)
  const svgRef = useRef<SVGSVGElement>(null)
  const viewRef = useRef<View | null>(null)
  const tween = useRef(0)
  const drag = useRef<{ x: number; y: number; view: View; moved: boolean } | null>(null)
  const leaveTimer = useRef(0)

  const [data, setData] = useState<MapData | null>(null)
  const [size, setSize] = useState<{ w: number; h: number } | null>(null)
  const [view, setView] = useState<View | null>(null)
  const [region, setRegion] = useState<string>('world')
  const [hover, setHover] = useState<string | null>(null)
  const [shown, setShown] = useState<{ k: string; leaving: boolean } | null>(null)
  const [entered, setEntered] = useState<'no' | 'in' | 'ready'>('no')
  const touch = useSyncExternalStore(subscribeTouch, isTouch, () => false)
  const focusKey = focus?.join(',') ?? ''

  // ---- load the geometry when the map comes near the viewport
  useEffect(() => {
    const el = boxRef.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setSize({ w: e.contentRect.width, h: e.contentRect.height }))
    ro.observe(el)
    let cancelled = false
    const near = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        near.disconnect()
        loadMap().then((d) => !cancelled && setData(d), () => {})
      },
      { rootMargin: '700px 0px' },
    )
    near.observe(el)
    const seen = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        seen.disconnect()
        setEntered('in')
        window.setTimeout(() => !cancelled && setEntered('ready'), 2400)
      },
      { threshold: 0.25 },
    )
    seen.observe(el)
    return () => {
      cancelled = true
      ro.disconnect()
      near.disconnect()
      seen.disconnect()
    }
  }, [])

  const byKey = useMemo(() => new Map(data?.countries.map((c) => [c.k, c]) ?? []), [data])
  const regions = useMemo(() => {
    if (!data) return []
    const names = new Map<string, string>()
    data.countries.forEach((c) => c.r && c.rn && names.set(c.r, c.rn))
    return REGION_ORDER.filter((r) => names.has(r)).map((r) => ({ slug: r, name: names.get(r)!, count: data.countries.filter((c) => c.r === r).length }))
  }, [data])
  const pageCount = useMemo(() => data?.countries.filter((c) => c.s).length ?? 0, [data])

  const aspect = size && size.h > 0 ? size.w / size.h : 2.19
  const worldView = useCallback((d: MapData) => fit([0, 0, d.w, d.h], aspect, 0.01), [aspect])
  const targetFor = useCallback(
    (d: MapData, r: string): View => {
      if (r === 'world') return worldView(d)
      const box = union(d.countries.filter((c) => (r === 'focus' ? c.s && focus?.includes(c.s) : c.r === r)).map((c) => c.m))
      return box ? fit(box, aspect, r === 'focus' ? 0.22 : 0.1) : worldView(d)
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps -- focusKey stands for the focus array
    [aspect, worldView, focusKey],
  )

  // ---- hover → lifted country (kept briefly while it drops back)
  const changeHover = useCallback((next: string | null) => {
    window.clearTimeout(leaveTimer.current)
    setHover(next)
    if (next) setShown({ k: next, leaving: false })
    else {
      setShown((s) => (s ? { ...s, leaving: true } : s))
      leaveTimer.current = window.setTimeout(() => setShown(null), 240)
    }
  }, [])

  const apply = useCallback((v: View) => {
    viewRef.current = v
    const svg = svgRef.current
    if (!svg) return
    svg.setAttribute('viewBox', `${v.x.toFixed(1)} ${v.y.toFixed(1)} ${v.w.toFixed(1)} ${v.h.toFixed(1)}`)
    svg.style.setProperty('--u', String(v.w / (svg.clientWidth || 1000)))
  }, [])

  const goTo = useCallback(
    (to: View, animate = true) => {
      cancelAnimationFrame(tween.current)
      const from = viewRef.current
      if (!animate || !from || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        apply(to)
        setView(to)
        return
      }
      changeHover(null)
      const start = performance.now()
      const step = (now: number) => {
        const t = Math.min(1, (now - start) / 850)
        const e = 1 - Math.pow(1 - t, 4)
        apply({ x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e, w: from.w + (to.w - from.w) * e, h: from.h + (to.h - from.h) * e })
        if (t < 1) tween.current = requestAnimationFrame(step)
        else setView(to)
      }
      tween.current = requestAnimationFrame(step)
    },
    [apply, changeHover],
  )

  // ---- initial view and re-fit when the container changes shape
  const initial = focus?.length ? 'focus' : 'world'
  useEffect(() => {
    if (!data || !size) return
    goTo(targetFor(data, region === 'world' ? initial : region), false)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- re-fit only on data / size changes
  }, [data, size?.w, size?.h])
  useEffect(
    () => () => {
      cancelAnimationFrame(tween.current)
      window.clearTimeout(leaveTimer.current)
    },
    [],
  )

  const keyOf = (t: EventTarget | null) => (t instanceof Element ? (t.closest('[data-k]')?.getAttribute('data-k') ?? null) : null)

  const onPointerMove = (e: PointerEvent<SVGSVGElement>) => {
    const d = drag.current
    if (d && viewRef.current && data) {
      const svg = svgRef.current!
      const scale = d.view.w / svg.clientWidth
      const dx = (e.clientX - d.x) * scale
      const dy = (e.clientY - d.y) * scale
      if (Math.abs(e.clientX - d.x) + Math.abs(e.clientY - d.y) > 5) d.moved = true
      if (d.moved) {
        const v = { ...d.view, x: Math.min(data.w - d.view.w * 0.3, Math.max(-d.view.w * 0.7, d.view.x - dx)), y: Math.min(data.h - d.view.h * 0.3, Math.max(-d.view.h * 0.7, d.view.y - dy)) }
        apply(v)
        if (hover) changeHover(null)
      }
      return
    }
    if (e.pointerType === 'touch') return
    const k = keyOf(e.target)
    const c = k ? byKey.get(k) : undefined
    const next = c && (c.s || c.x) ? c.k : null
    if (next !== hover) changeHover(next)
  }
  const onPointerDown = (e: PointerEvent<SVGSVGElement>) => {
    if (!viewRef.current || e.button !== 0) return
    cancelAnimationFrame(tween.current)
    drag.current = { x: e.clientX, y: e.clientY, view: viewRef.current, moved: false }
  }
  const endDrag = () => {
    const d = drag.current
    if (d?.moved && viewRef.current) setView(viewRef.current)
    // keep the "moved" flag for the click that follows a drag
    window.setTimeout(() => (drag.current = null), 0)
  }
  const onClick = (e: MouseEvent<SVGSVGElement>) => {
    if (drag.current?.moved) return e.preventDefault()
    const k = keyOf(e.target)
    const c = k ? byKey.get(k) : undefined
    if (!c || !(c.s || c.x)) {
      changeHover(null)
      return
    }
    const touch = window.matchMedia('(hover: none)').matches
    if (touch && hover !== c.k) {
      e.preventDefault() // first tap shows the card, the card's button opens the page
      changeHover(c.k)
      return
    }
    if (c.h && !e.metaKey && !e.ctrlKey && !e.shiftKey) {
      e.preventDefault()
      router.push(c.h)
    }
  }

  const zoom = (factor: number) => {
    const v = viewRef.current
    if (!v || !data) return
    const max = worldView(data)
    const w = Math.min(max.w, Math.max(260, v.w * factor))
    const h = w / aspect
    setRegion('custom')
    goTo(w >= max.w ? max : { x: v.x + (v.w - w) / 2, y: v.y + (v.h - h) / 2, w, h })
  }
  const pick = (r: string) => {
    if (!data) return
    setRegion(r)
    goTo(targetFor(data, r === 'world' ? initial : r))
  }

  // ---- info card position (screen px inside the container)
  const cur = shown ? byKey.get(shown.k) : undefined
  let card: { left: number; top: number; from: string } | null = null
  if (cur && view && size && hover) {
    const px = size.w / view.w
    const CW = 256
    const CH = cur.s ? 178 : 132
    const cx0 = (cur.a[0] - view.x) * px
    const top = (cur.m[1] - view.y) * px
    const bottom = (cur.m[3] - view.y) * px
    const left = (cur.m[0] - view.x) * px
    const right = (cur.m[2] - view.x) * px
    const clampX = (x: number) => Math.min(size.w - CW - 8, Math.max(8, x))
    const clampY = (y: number) => Math.min(size.h - CH - 8, Math.max(8, y))
    if (top - 30 - CH >= 4) card = { left: clampX(cx0 - CW / 2), top: top - 30 - CH, from: '0 10px' }
    else if (bottom + 16 + CH <= size.h - 4) card = { left: clampX(cx0 - CW / 2), top: bottom + 16, from: '0 -10px' }
    else if (right + 18 + CW <= size.w - 4) card = { left: right + 18, top: clampY((top + bottom) / 2 - CH / 2), from: '-10px 0' }
    else if (left - 18 - CW >= 4) card = { left: left - 18 - CW, top: clampY((top + bottom) / 2 - CH / 2), from: '10px 0' }
    else card = { left: clampX(cx0 - CW / 2), top: 8, from: '0 -10px' }
  }

  // phones: the card sits in a fixed panel under the map instead of covering it
  const narrow = touch && size ? size.w < 520 : false
  const body = !cur ? null : cur.s ? (
    <>
      <p className="eyebrow text-[0.6rem] text-fog">{cur.rn}</p>
      <p className="mt-1 font-display text-xl leading-tight font-bold text-white">{cur.n}</p>
      {cur.i && cur.i.length > 0 && (
        <ul className="mt-2.5 flex flex-wrap gap-1.5">
          {cur.i.map((t) => (
            <li key={t} className="border border-white/15 px-1.5 py-0.5 font-mono text-[0.62rem] tracking-wide text-white/85">
              {t}
            </li>
          ))}
        </ul>
      )}
      <a
        href={cur.h}
        onClick={(e) => {
          if (e.metaKey || e.ctrlKey || e.shiftKey) return
          e.preventDefault()
          router.push(cur.h!)
        }}
        className="nudge mt-3 inline-flex items-center gap-2 text-sm font-semibold text-accent-bright"
      >
        Open country page <ArrowRight size={15} />
      </a>
    </>
  ) : (
    <>
      <p className="eyebrow text-[0.6rem] text-fog">Not supplied</p>
      <p className="mt-1 font-display text-xl leading-tight font-bold text-white">{cur.n}</p>
      <p className="mt-2 text-sm leading-snug text-fog">EU export restrictions apply. MEK Parts does not supply this country.</p>
    </>
  )

  return (
    <div className={cx('wm relative', className)}>
      {!compact && (
        <div className="mb-5 flex flex-wrap items-center gap-2" role="group" aria-label="Zoom to a region">
          {[{ slug: 'world', name: 'World', count: pageCount }, ...regions].map((r) => (
            <button
              key={r.slug}
              type="button"
              onClick={() => pick(r.slug)}
              aria-pressed={region === r.slug}
              className={cx(
                'inline-flex min-h-11 items-center md:min-h-9 gap-2 border px-3.5 text-sm font-semibold transition-colors duration-300',
                region === r.slug ? 'border-amber bg-amber text-night' : 'border-white/20 text-white/85 hover:border-white/60 hover:text-white',
              )}
            >
              {r.name}
              {data && <span className={cx('font-mono text-[0.68rem] font-normal', region === r.slug ? 'text-night/70' : 'text-fog')}>{r.count}</span>}
            </button>
          ))}
        </div>
      )}

      <div
        ref={boxRef}
        role="group"
        aria-label={label}
        className={cx('wm-stage relative overflow-hidden border border-white/10', compact ? 'aspect-[4/3]' : 'aspect-[1/1] sm:aspect-[2/1] lg:aspect-[2.19/1]')}
        data-state={entered}
      >
        <div aria-hidden className="wm-glow pointer-events-none absolute inset-0" />
        {data ? (
          <svg
            ref={svgRef}
            aria-hidden
            className={cx('wm-svg absolute inset-0 h-full w-full touch-pan-y select-none', view ? 'opacity-100' : 'opacity-0')}
            preserveAspectRatio="xMidYMid meet"
            data-dim={hover ? '' : undefined}
            onPointerMove={onPointerMove}
            onPointerDown={onPointerDown}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
            onPointerLeave={() => {
              endDrag()
              if (!window.matchMedia('(hover: none)').matches) changeHover(null)
            }}
            onClick={onClick}
          >
            <defs>
              <pattern id={`${uid}-hatch`} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45) scale(4)">
                <rect width="7" height="7" fill="rgb(255 255 255 / 0.03)" />
                <line x1="0" y1="0" x2="0" y2="7" stroke="rgb(255 255 255 / 0.2)" strokeWidth="1.6" />
              </pattern>
              <linearGradient id={`${uid}-top`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#ffd27a" />
                <stop offset="1" stopColor="#faa921" />
              </linearGradient>
              <filter id={`${uid}-blur`} x="-30%" y="-30%" width="160%" height="180%">
                <feGaussianBlur stdDeviation={view ? (view.w / (size?.w || 1000)) * 7 : 20} />
              </filter>
            </defs>
            <path d={data.graticule} className="wm-graticule" vectorEffect="non-scaling-stroke" />
            <g style={{ ['--hatch' as string]: `url(#${uid}-hatch)` } as CSSProperties}>
              <Shapes data={data} uid={uid} active={active} />
            </g>
            <Dots data={data} active={active} />

            {/* hub */}
            <g className="pointer-events-none" style={{ transform: `translate(${data.hub[0]}px, ${data.hub[1]}px) scale(var(--u))` }}>
              <circle r="5" className="wm-ping" />
              <rect x="-3.6" y="-3.6" width="7.2" height="7.2" transform="rotate(45)" fill="#faa921" stroke="#0b1c25" strokeWidth="1.4" />
              {!compact && (
                <text x="-10" y="4" textAnchor="end" className="wm-hub-label max-sm:hidden">
                  MEK Parts · Madeira
                </text>
              )}
            </g>

            {/* lifted country */}
            {cur && shown && (
              <g className="wm-lift pointer-events-none" data-leaving={shown.leaving ? '' : undefined} key={cur.k}>
                {cur.s ? (
                  <>
                    <path d={cur.d} className="wm-shadow" filter={`url(#${uid}-blur)`} />
                    {LIFT_LAYERS.map((f, i) => (
                      <path key={f} d={cur.d} className="wm-side" style={{ ['--f' as string]: f, ['--shade' as string]: i / (LIFT_LAYERS.length - 1) } as CSSProperties} />
                    ))}
                    <path d={cur.d} className="wm-top" fill={`url(#${uid}-top)`} vectorEffect="non-scaling-stroke" style={{ ['--f' as string]: 1 } as CSSProperties} />
                  </>
                ) : (
                  <path d={cur.d} className="wm-x-hi" vectorEffect="non-scaling-stroke" />
                )}
              </g>
            )}
          </svg>
        ) : (
          // eslint-disable-next-line @next/next/no-img-element -- lightweight placeholder until the geometry has loaded
          !focus?.length && <img src="/world-map.svg" alt="" loading="lazy" className="absolute inset-0 h-full w-full object-contain opacity-60" />
        )}

        {/* info card: floats next to the country (wide screens) */}
        {!narrow && card && cur && (
          <div
            key={cur.k}
            className="wm-card absolute z-10 w-64"
            style={{ left: card.left, top: card.top, ['--from' as string]: card.from } as CSSProperties}
            role="status"
          >
            <div className="relative border border-white/15 bg-night-2/95 p-4 shadow-[0_24px_60px_-18px_rgb(0_0_0/0.8)] backdrop-blur-md">
              <span aria-hidden className="absolute -top-px -left-px h-4 w-4 border-t-2 border-l-2 border-amber" />
              {body}
            </div>
          </div>
        )}

        {/* zoom controls */}
        {data && (
          <div className="absolute right-3 bottom-3 z-10 flex flex-col border border-white/15 bg-night/80 backdrop-blur-sm">
            <button type="button" onClick={() => zoom(0.62)} aria-label="Zoom in" className="h-11 w-11 text-lg md:h-9 md:w-9 leading-none text-white/85 transition-colors hover:bg-white/10 hover:text-white">
              +
            </button>
            <button type="button" onClick={() => zoom(1.6)} aria-label="Zoom out" className="h-11 w-11 border-t md:h-9 md:w-9 border-white/15 text-lg leading-none text-white/85 transition-colors hover:bg-white/10 hover:text-white">
              −
            </button>
          </div>
        )}

        {!compact && data && (
          <p className="pointer-events-none absolute bottom-3 left-3 z-10 flex max-w-[calc(100%-4.5rem)] flex-wrap items-center gap-x-5 gap-y-1 bg-night/75 px-2.5 py-1.5 text-xs text-fog backdrop-blur-sm">
            <span className="inline-flex items-center gap-2">
              <span aria-hidden className="h-2.5 w-2.5 border border-amber/80 bg-amber/40" /> {pageCount} country pages
            </span>
            <span className="inline-flex items-center gap-2">
              <span aria-hidden className="wm-legend-x h-2.5 w-2.5 border border-white/30" /> Not supplied (EU sanctions)
            </span>
            <span className="hidden md:inline">Hover a country · click to open · drag to move</span>
          </p>
        )}
      </div>
      {narrow && data && (
        <div className="relative mt-3 min-h-[9.5rem] border border-white/12 bg-night-2/70 p-4" aria-live="polite">
          <span aria-hidden className="absolute -top-px -left-px h-4 w-4 border-t-2 border-l-2 border-amber" />
          {cur && hover ? <div key={cur.k} className="animate-fade [animation-duration:0.4s]">{body}</div> : <p className="text-sm leading-relaxed text-fog">Tap a country to see its industries and open its page.</p>}
        </div>
      )}
      <p className="sr-only">All country pages shown on this map are also available as text links on the Regions page.</p>
    </div>
  )
}

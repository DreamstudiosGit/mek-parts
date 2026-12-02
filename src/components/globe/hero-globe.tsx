'use client'

import { AnimatePresence, motion } from 'motion/react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import type { GlobeHandle, GlobeMarket, GlobeMeta } from './scene'

function canRunGlobe() {
  if (typeof window === 'undefined') return false
  if (!window.matchMedia('(min-width: 1024px)').matches) return false
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false
  const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
  if (conn?.saveData) return false
  try {
    const c = document.createElement('canvas')
    return Boolean(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}

/**
 * Interactive three.js globe for the hero. Loads after the page is idle (three.js is code-split),
 * so it never delays the first paint. `onStatus` tells the parent whether to keep the video fallback.
 */
export function HeroGlobe({ onStatus }: { onStatus: (s: 'unsupported' | 'loading' | 'ready') => void }) {
  const hostRef = useRef<HTMLDivElement>(null)
  const tipRef = useRef<HTMLDivElement>(null)
  const router = useRouter()
  const [market, setMarket] = useState<GlobeMarket | null>(null)
  const [ready, setReady] = useState(false)
  const [count, setCount] = useState(0)

  useEffect(() => {
    if (!canRunGlobe()) {
      onStatus('unsupported')
      return
    }
    onStatus('loading')
    let handle: GlobeHandle | null = null
    let cancelled = false
    const boot = async () => {
      try {
        const [mod, meta, buf] = await Promise.all([
          import('./scene'),
          fetch('/globe-meta.json').then((r) => r.json() as Promise<GlobeMeta>),
          fetch('/globe-points.bin').then((r) => r.arrayBuffer()),
        ])
        if (cancelled || !hostRef.current) return
        setCount(meta.markets.length + 1)
        handle = await mod.createGlobe(hostRef.current, meta, new Int16Array(buf), {
          tooltip: tipRef.current,
          onHover: setMarket,
          onSelect: (m) => router.push(m.href),
          onReady: () => {
            setReady(true)
            onStatus('ready')
          },
        })
      } catch {
        onStatus('unsupported')
      }
    }
    const hasIdle = 'requestIdleCallback' in window
    const id = hasIdle ? window.requestIdleCallback(() => void boot(), { timeout: 1500 }) : window.setTimeout(() => void boot(), 400)
    return () => {
      cancelled = true
      if (hasIdle) window.cancelIdleCallback(id)
      else clearTimeout(id)
      handle?.dispose()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="hero-media absolute inset-y-0 right-0 hidden w-[68%] lg:block">
      <motion.div
        ref={hostRef}
        className="absolute inset-0"
        initial={{ opacity: 0, scale: 0.96 }}
        animate={ready ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.96 }}
        transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
      />
      {/* fades so the copy on the left stays readable */}
      <div aria-hidden className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-night to-transparent" />
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-night to-transparent" />

      {/* tooltip, positioned every frame by the scene */}
      <div ref={tipRef} className="pointer-events-none absolute top-0 left-0 z-10 will-change-transform">
        <AnimatePresence>
          {market && (
            <motion.div
              key={market.slug}
              initial={{ opacity: 0, y: 8, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 4, scale: 0.98 }}
              transition={{ type: 'spring', stiffness: 420, damping: 32 }}
              className="ml-5 -translate-y-1/2 border border-white/15 bg-night/90 px-4 py-3 shadow-2xl backdrop-blur-md"
            >
              <p className="eyebrow text-[0.6rem] text-accent-bright">{market.region}</p>
              <p className="mt-1 font-display text-xl leading-tight font-bold whitespace-nowrap text-white">{market.name}</p>
              {market.industries && <p className="mt-1 text-xs whitespace-nowrap text-fog">{market.industries}</p>}
              <p className="mt-2 text-xs font-semibold whitespace-nowrap text-white">Click to open country page →</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {ready && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.2, duration: 0.6 }}
            className="absolute right-8 bottom-8 flex items-center gap-4 font-mono text-[0.65rem] tracking-[0.16em] text-fog uppercase"
          >
            <span className="flex items-center gap-2">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent-bright opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-accent-bright" />
              </span>
              Drag to explore · {count} markets
            </span>
            <Link href="/regions/" className="pointer-events-auto border-b border-white/25 pb-0.5 text-white hover:border-accent-bright">
              All regions
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

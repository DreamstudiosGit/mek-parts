'use client'

import { useEffect, useRef } from 'react'

/**
 * Pointer spotlight: brightens the blueprint grid and adds a warm glow around the cursor.
 * Mouse/pen only, rAF-throttled, disabled for reduced motion. Purely decorative.
 */
export function Spotlight() {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current
    const host = el?.parentElement
    if (!el || !host) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !window.matchMedia('(hover: hover)').matches) return
    let raf = 0
    let x = 0
    let y = 0
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return
      const r = host.getBoundingClientRect()
      x = e.clientX - r.left
      y = e.clientY - r.top
      if (!raf)
        raf = requestAnimationFrame(() => {
          raf = 0
          el.style.setProperty('--mx', `${x}px`)
          el.style.setProperty('--my', `${y}px`)
          el.style.opacity = '1'
        })
    }
    const onLeave = () => (el.style.opacity = '0')
    host.addEventListener('pointermove', onMove)
    host.addEventListener('pointerleave', onLeave)
    return () => {
      host.removeEventListener('pointermove', onMove)
      host.removeEventListener('pointerleave', onLeave)
      cancelAnimationFrame(raf)
    }
  }, [])
  return <div ref={ref} aria-hidden className="spotlight pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500" />
}

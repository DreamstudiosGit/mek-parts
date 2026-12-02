'use client'

import { usePathname } from 'next/navigation'
import { useEffect, useLayoutEffect, useRef } from 'react'

const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect

/**
 * Site-wide motion controller (styles: "reveal system" in globals.css). Renders nothing.
 *
 * - Reveal on scroll: elements with `.reveal` / `.reveal-group` / `.reveal-media` that are BELOW the fold when the page
 *   is ready get `data-reveal="pending"` (hidden) and switch to `data-reveal="in"` once they scroll into view. They
 *   animate once; the attribute is removed afterwards. Anything already visible is never touched, so there is no
 *   flash, and without JavaScript (or with reduced motion) everything is simply visible.
 * - Lazy images with `.img-fade` fade in when they have loaded instead of popping in.
 * - Client-side page changes get a short cross-fade of <main>.
 */
export function Motion() {
  const pathname = usePathname()
  const previous = useRef(pathname)

  useIsoLayoutEffect(() => {
    if (previous.current === pathname) return
    previous.current = pathname
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const main = document.getElementById('main')
    if (!main) return
    main.classList.add('page-enter')
    const t = window.setTimeout(() => main.classList.remove('page-enter'), 600)
    return () => {
      window.clearTimeout(t)
      main.classList.remove('page-enter')
    }
  }, [pathname])

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return
    let io: IntersectionObserver | undefined
    let frame = 0
    const timers: number[] = []
    const marked: HTMLElement[] = []
    const undo: Array<() => void> = []

    const setup = () => {
      const fold = window.innerHeight * 0.9
      io = new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            if (!e.isIntersecting) continue
            const el = e.target as HTMLElement
            io?.unobserve(el)
            el.dataset.reveal = 'in'
            timers.push(window.setTimeout(() => delete el.dataset.reveal, 2600))
          }
        },
        { rootMargin: '0px 0px -7% 0px' },
      )
      for (const el of document.querySelectorAll<HTMLElement>('.reveal:not([data-reveal]), .reveal-group:not([data-reveal]), .reveal-media:not([data-reveal])')) {
        const r = el.getBoundingClientRect()
        // already visible, or parked sideways in a horizontal scroller (would stay hidden until swiped): leave as is
        if (r.top < fold || r.left >= window.innerWidth || r.right <= 0) continue
        el.dataset.reveal = 'pending'
        marked.push(el)
        io.observe(el)
      }
      for (const img of document.querySelectorAll<HTMLImageElement>('img.img-fade[loading="lazy"]')) {
        if (img.complete || 'loading' in img.dataset) continue
        img.dataset.loading = ''
        const done = () => delete img.dataset.loading
        img.addEventListener('load', done, { once: true })
        img.addEventListener('error', done, { once: true })
        undo.push(() => {
          img.removeEventListener('load', done)
          img.removeEventListener('error', done)
          done()
        })
      }
    }
    // two frames: after a client-side navigation the router has reset the scroll position by then
    frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(setup)
    })

    return () => {
      cancelAnimationFrame(frame)
      io?.disconnect()
      timers.forEach((t) => window.clearTimeout(t))
      marked.forEach((el) => delete el.dataset.reveal)
      undo.forEach((f) => f())
    }
  }, [pathname])

  return null
}

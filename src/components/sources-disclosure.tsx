'use client'

import { useEffect, useRef, type ReactNode } from 'react'
import { ChevronDown } from './icons'

/**
 * Source list that stays closed until asked for. A native <details>, so it works without JavaScript and the links stay
 * in the HTML. The script only adds one thing: a citation such as [3] opens the list before the browser jumps to it.
 */
export function SourcesDisclosure({
  titleId,
  count,
  meta,
  children,
}: {
  titleId: string
  count: number
  meta?: ReactNode
  children: ReactNode
}) {
  const ref = useRef<HTMLDetailsElement>(null)

  useEffect(() => {
    const reveal = (hash: string) => {
      const el = ref.current
      const target = document.getElementById(hash.slice(1))
      if (!el || !target || !el.contains(target)) return null
      if (!el.open) {
        // open without the animation, so the jump lands on the final position
        el.classList.remove('smooth')
        el.open = true
        requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('smooth')))
      }
      return target
    }
    // capture phase: runs before the browser scrolls, also when the hash is already in the address bar
    const onClick = (e: MouseEvent) => {
      const link = e.target instanceof Element ? e.target.closest('a[href^="#"]') : null
      if (link) reveal(link.getAttribute('href') ?? '')
    }
    const onHash = () => reveal(window.location.hash)?.scrollIntoView()

    document.addEventListener('click', onClick, true)
    window.addEventListener('hashchange', onHash)
    onHash()
    return () => {
      document.removeEventListener('click', onClick, true)
      window.removeEventListener('hashchange', onHash)
    }
  }, [])

  return (
    <details ref={ref} className="smooth group">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-muted hover:text-accent-2">
        <span className="flex flex-wrap items-baseline gap-x-5 gap-y-1">
          <h2 id={titleId} className="eyebrow">
            Sources ({count})
          </h2>
          {meta && <span className="text-sm">{meta}</span>}
        </span>
        <ChevronDown size={20} className="shrink-0 transition-transform duration-300 group-open:rotate-180" />
      </summary>
      {children}
    </details>
  )
}

'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { ReactNode } from 'react'

/**
 * Logo link to the home page. On the home page itself a click scrolls back to the top of the hero
 * (a plain Link to the current page would not move); from other pages it navigates and lands at the top.
 */
export function HomeLink({ className, label, children }: { className?: string; label: string; children: ReactNode }) {
  const pathname = usePathname()
  return (
    <Link
      href="/"
      scroll
      aria-label={label}
      className={className}
      onClick={(e) => {
        if (pathname !== '/' || e.metaKey || e.ctrlKey || e.shiftKey) return
        e.preventDefault()
        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })
        if (window.location.hash) history.replaceState(null, '', '/')
      }}
    >
      {children}
    </Link>
  )
}

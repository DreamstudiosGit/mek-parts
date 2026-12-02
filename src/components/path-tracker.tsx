'use client'

import { usePathname } from 'next/navigation'
import { useEffect } from 'react'
import { recordPath } from '@/lib/nav-history'

/** Remembers the previous page path in memory so the quote form can tell which page a request came from. */
export function PathTracker() {
  const p = usePathname()
  useEffect(() => recordPath(p), [p])
  return null
}

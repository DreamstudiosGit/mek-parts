'use client'

import { useSyncExternalStore } from 'react'

const subscribe = () => () => {}
const getRef = () => {
  const ref = new URLSearchParams(window.location.search).get('ref') ?? ''
  return /^MP-\d{6}-[A-Z0-9]{5}$/.test(ref) ? ref : ''
}

/** Shows the quote reference from the URL (client only, page stays static). */
export function RefNumber() {
  const ref = useSyncExternalStore(subscribe, getRef, () => '')
  if (!ref) return null
  return (
    <p className="mt-8 inline-flex items-center gap-4 border border-white/20 px-5 py-4">
      <span className="eyebrow text-fog">Your reference</span>
      <span className="font-mono text-xl tracking-wider text-white">{ref}</span>
    </p>
  )
}

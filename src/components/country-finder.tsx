'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import { ArrowRight, Search } from './icons'

export type FinderCountry = { name: string; href: string; region: string; industries: string }

/** Instant country filter for the regions hub (the full lists below stay crawlable and work without JS). */
export function CountryFinder({ countries }: { countries: FinderCountry[] }) {
  const [q, setQ] = useState('')
  const hits = useMemo(() => {
    const t = q.trim().toLowerCase()
    if (!t) return []
    return countries
      .filter((c) => `${c.name} ${c.region} ${c.industries}`.toLowerCase().includes(t))
      .sort((a, b) => Number(!a.name.toLowerCase().startsWith(t)) - Number(!b.name.toLowerCase().startsWith(t)))
      .slice(0, 12)
  }, [q, countries])

  return (
    <div className="js-only max-w-2xl">
      <label htmlFor="country-finder" className="eyebrow mb-3 block text-fog">
        <span className="text-accent-bright">Find</span> — your country or industry
      </label>
      <div className="relative flex items-center border border-white/25 bg-white/[0.04] focus-within:border-accent-bright">
        <Search size={20} className="pointer-events-none absolute left-4 text-fog" />
        <input
          id="country-finder"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={`${countries.length} countries — e.g. Chile, Kuwait, mining`}
          autoComplete="off"
          className="h-14 w-full bg-transparent pr-4 pl-12 text-lg text-white outline-none placeholder:text-white/60"
          aria-describedby="country-finder-status"
        />
      </div>
      <p id="country-finder-status" className="sr-only" aria-live="polite">
        {q ? `${hits.length} countries found` : ''}
      </p>
      {hits.length > 0 && (
        <ul className="mt-3 grid gap-px border border-white/15 bg-white/10 sm:grid-cols-2">
          {hits.map((c) => (
            <li key={c.href} className="bg-night-2">
              <Link href={c.href} className="group flex items-center justify-between gap-3 px-4 py-3 hover:bg-white/5">
                <span>
                  <span className="block font-semibold text-white group-hover:text-accent-bright">{c.name}</span>
                  <span className="block text-xs text-fog">
                    {c.region} · {c.industries}
                  </span>
                </span>
                <ArrowRight size={16} className="shrink-0 text-fog group-hover:text-accent-bright" />
              </Link>
            </li>
          ))}
        </ul>
      )}
      {q && hits.length === 0 && (
        <p className="mt-3 text-sm text-fog">
          No country page yet — MEK Parts still quotes worldwide.{' '}
          <Link href="/request-a-quote/" className="font-semibold text-white underline underline-offset-4">
            Send a request
          </Link>
          .
        </p>
      )}
    </div>
  )
}

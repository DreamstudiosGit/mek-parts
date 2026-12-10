'use client'

import { useRouter } from 'next/navigation'
import { useId, useState } from 'react'
import { looksLikePartNumber, normalizePartNumbers } from '@/lib/search'
import { ArrowRight, Search as SearchIcon } from './icons'
import { loadIndex, SearchResults, useSearchResults } from './search'

/**
 * The "data plate" search on the home page. Works without JavaScript (plain GET to the quote form);
 * with JavaScript it shows live results and turns part numbers into a pre-filled quote request.
 */
export function HeroSearch() {
  const [q, setQ] = useState('')
  const [focused, setFocused] = useState(false)
  const [active, setActive] = useState(0)
  const { items, ready } = useSearchResults(q)
  const router = useRouter()
  const listId = useId()
  const open = focused && q.trim().length > 0 && items.length > 0

  return (
    <form
      action="/request-a-quote/"
      method="get"
      role="search"
      onPointerEnter={() => loadIndex()}
      onSubmit={(e) => {
        e.preventDefault()
        const term = q.trim()
        if (!term) return
        if (looksLikePartNumber(term)) return router.push(`/request-a-quote/?parts=${encodeURIComponent(normalizePartNumbers(term))}`)
        // index not loaded yet: don't guess — send the term to the quote form as topic
        if (!ready || !items[active]) return router.push(`/request-a-quote/?topic=${encodeURIComponent(term.slice(0, 120))}`)
        router.push(items[active].href)
      }}
      className="relative"
    >
      <label htmlFor="hero-q" className="eyebrow mb-3 flex items-center justify-between text-fog">
        <span>
          <span className="text-accent-bright">Quote</span> —{' '}
          {/* short wording on phones so the label stays on one line */}
          <span className="sm:hidden">part number, model or engine</span>
          <span className="hidden sm:inline">enter Cat part numbers, a model or an engine</span>
        </span>
        <span className="hidden font-mono text-[0.65rem] text-white/60 sm:inline" aria-hidden>
          e.g. 1R-0750 · 793F · C15
        </span>
      </label>
      <div className="relative flex items-stretch border border-white/25 bg-white/[0.04] backdrop-blur-sm transition-colors focus-within:border-accent-bright">
        <SearchIcon size={22} className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-fog" />
        <input
          id="hero-q"
          name="topic"
          value={q}
          onChange={(e) => {
            setQ(e.target.value)
            setActive(0)
          }}
          onFocus={() => {
            setFocused(true)
            loadIndex()
          }}
          onBlur={() => setFocused(false)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') {
              e.preventDefault()
              setActive((a) => Math.min(a + 1, items.length - 1))
            } else if (e.key === 'ArrowUp') {
              e.preventDefault()
              setActive((a) => Math.max(a - 1, 0))
            } else if (e.key === 'Escape') setQ('')
          }}
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-activedescendant={open ? `${listId}-${active}` : undefined}
          aria-autocomplete="list"
          autoComplete="off"
          spellCheck={false}
          placeholder="e.g. 1R-0750 or C15"
          className="h-16 min-w-0 flex-1 bg-transparent pr-3 pl-13 font-mono text-lg tracking-wide text-white uppercase outline-none placeholder:font-sans placeholder:tracking-normal placeholder:text-white/60 placeholder:normal-case sm:h-[4.5rem] sm:text-xl"
        />
        <button type="submit" className="btn btn-primary m-2 min-h-0 px-4 sm:px-6">
          <span className="sr-only sm:not-sr-only">{looksLikePartNumber(q) ? 'Get quote' : q.trim() ? 'Find' : 'Get quote'}</span>
          <ArrowRight size={18} />
        </button>
      </div>
      {open && (
        <div className="absolute inset-x-0 top-full z-30 mt-2 border border-white/15 bg-night-2/95 shadow-2xl backdrop-blur-md">
          <SearchResults items={items} active={active} onPick={(h) => router.push(h)} onHover={setActive} listId={listId} dark />
        </div>
      )}
    </form>
  )
}

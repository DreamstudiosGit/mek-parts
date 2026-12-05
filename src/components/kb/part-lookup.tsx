'use client'

import Link from 'next/link'
import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { looksLikePartNumber, normalizePartNumbers } from '@/lib/search'
import { quoteHref } from '@/lib/quote'
import { ArrowRight, Close, Search as SearchIcon } from '../icons'
import { cx } from '../ui'

type Basis = '' | 'scheduled' | 'documented' | 'typical'
export type LookupCategory = { slug: string; name: string; count: number }

const BASES: { key: Basis; label: string }[] = [
  { key: '', label: 'Any basis' },
  { key: 'scheduled', label: 'Scheduled' },
  { key: 'documented', label: 'Documented' },
  { key: 'typical', label: 'Typical' },
]

const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[®™]/g, '')
    .trim()

/** "1R 1808" → "1R1808" when the spaced form is a single part number; otherwise the query itself if it is a list of numbers. */
function partNumberQuery(q: string): string | null {
  if (looksLikePartNumber(q)) return q
  const joined = q.replace(/\s+/g, '')
  return joined && looksLikePartNumber(joined) ? joined : null
}

/**
 * Filters the server-rendered part register in place. Rows carry data-q (search text), data-num
 * (compact upper-case number), data-cat and data-basis; groups carry data-group. Without JavaScript
 * this component is hidden (.js-only) and the full register stays visible.
 */
export function PartLookup({ scopeId, categories, total }: { scopeId: string; categories: LookupCategory[]; total: number }) {
  const [q, setQ] = useState('')
  const [cat, setCat] = useState('')
  const [basis, setBasis] = useState<Basis>('')
  const [shown, setShown] = useState(total)
  const [missing, setMissing] = useState<string[]>([])
  const rows = useRef<HTMLElement[] | null>(null)
  const groups = useRef<HTMLElement[] | null>(null)
  const inputId = useId()
  const statusId = useId()

  const apply = useCallback(
    (query: string, category: string, base: Basis) => {
      const scope = document.getElementById(scopeId)
      if (!scope) return
      rows.current ??= [...scope.querySelectorAll<HTMLElement>('[data-row]')]
      groups.current ??= [...scope.querySelectorAll<HTMLElement>('[data-group]')]

      const pnq = partNumberQuery(query)
      const numbers = pnq ? normalizePartNumbers(pnq).split(', ').map((n) => n.replace(/-/g, '')) : []
      const tokens = pnq
        ? []
        : norm(query)
            .split(/[\s,;/]+/)
            .map((t) => (t === 'cat' ? '' : t))
            .filter(Boolean)
      const found = new Set<string>()
      let count = 0

      for (const row of rows.current) {
        const num = row.dataset.num ?? ''
        const hay = row.dataset.q ?? ''
        // "found" ignores the chips: a number hidden by a filter is still in the register
        if (numbers.includes(num)) found.add(num)
        let ok = (!category || row.dataset.cat === category) && (!base || row.dataset.basis === base)
        if (ok && numbers.length) ok = numbers.includes(num)
        else if (ok && tokens.length) ok = tokens.every((t) => hay.includes(t))
        row.hidden = !ok
        if (ok) count++
      }
      for (const g of groups.current) g.hidden = !g.querySelector('[data-row]:not([hidden])')

      setShown(count)
      setMissing(numbers.length ? normalizePartNumbers(pnq!).split(', ').filter((n) => !found.has(n.replace(/-/g, ''))) : [])

      const url = new URL(window.location.href)
      if (query.trim()) url.searchParams.set('q', query.trim())
      else url.searchParams.delete('q')
      window.history.replaceState(window.history.state, '', url)
    },
    [scopeId],
  )

  // deep links: /part-numbers/?q=1R-1808
  useEffect(() => {
    const initial = new URLSearchParams(window.location.search).get('q')
    if (!initial) return
    const t = window.setTimeout(() => {
      setQ(initial)
      apply(initial, '', '')
    }, 0)
    return () => window.clearTimeout(t)
  }, [apply])

  const filtered = q.trim() !== '' || cat !== '' || basis !== ''
  const reset = () => {
    setQ('')
    setCat('')
    setBasis('')
    apply('', '', '')
  }

  const chip = (pressed: boolean) =>
    cx(
      'inline-flex min-h-9 items-center gap-2 border px-2.5 py-1.5 font-mono text-[0.7rem] tracking-wide uppercase transition-colors',
      pressed ? 'border-navy bg-navy text-white' : 'border-line-2 bg-card text-ink-2 hover:border-ink',
    )

  return (
    <div className="js-only border border-line bg-card">
      <form
        role="search"
        aria-label="Part number register"
        onSubmit={(e) => e.preventDefault()}
        className="border-b border-line p-4 sm:p-5"
      >
        <label htmlFor={inputId} className="eyebrow mb-3 flex flex-wrap items-center justify-between gap-2 text-muted">
          <span>
            <span className="text-accent-2">Lookup</span> — part number, part name or model
          </span>
          <span className="font-mono text-[0.65rem] normal-case tracking-normal text-muted" aria-hidden>
            e.g. 1R-1808 · 1r1808 · oil filter · 320D
          </span>
        </label>
        <div className="relative flex items-stretch border border-field bg-paper transition-colors focus-within:border-ink focus-within:shadow-[0_0_0_3px_rgb(250_169_33/0.35)]">
          <SearchIcon size={20} className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted" />
          <input
            id={inputId}
            type="search"
            value={q}
            onChange={(e) => {
              setQ(e.target.value)
              apply(e.target.value, cat, basis)
            }}
            onKeyDown={(e) => {
              if (e.key === 'Escape' && q) {
                e.preventDefault()
                setQ('')
                apply('', cat, basis)
              }
            }}
            aria-describedby={statusId}
            autoComplete="off"
            spellCheck={false}
            placeholder="Cat part number, part name or model"
            className="h-14 min-w-0 flex-1 bg-transparent pr-3 pl-12 font-mono text-lg tracking-wide text-ink uppercase outline-none placeholder:font-sans placeholder:text-base placeholder:tracking-normal placeholder:text-muted placeholder:normal-case [&::-webkit-search-cancel-button]:hidden"
          />
          {q && (
            <button
              type="button"
              onClick={() => {
                setQ('')
                apply('', cat, basis)
                document.getElementById(inputId)?.focus()
              }}
              className="px-4 text-muted hover:text-ink"
              aria-label="Clear search"
            >
              <Close size={18} />
            </button>
          )}
        </div>

        <div className="mt-4 grid gap-3 lg:grid-cols-[auto_minmax(0,1fr)] lg:gap-x-4">
          <p id={`${inputId}-cat`} className="eyebrow pt-2.5 text-muted">
            Category
          </p>
          <div
            role="group"
            aria-labelledby={`${inputId}-cat`}
            className="scrollbar-none -mx-4 flex gap-1.5 overflow-x-auto px-4 max-sm:pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 [&>button]:shrink-0"
          >
            <button type="button" aria-pressed={cat === ''} className={chip(cat === '')} onClick={() => {
                setCat('')
                apply(q, '', basis)
              }}
            >
              All
            </button>
            {categories.map((c) => (
              <button
                key={c.slug}
                type="button"
                aria-pressed={cat === c.slug}
                className={chip(cat === c.slug)}
                onClick={() => {
                  const next = cat === c.slug ? '' : c.slug
                  setCat(next)
                  apply(q, next, basis)
                }}
              >
                {c.name}
                <span className={cat === c.slug ? 'text-white/70' : 'text-muted'}>{c.count}</span>
              </button>
            ))}
          </div>
          <p id={`${inputId}-basis`} className="eyebrow pt-2.5 text-muted">
            Basis
          </p>
          <div role="group" aria-labelledby={`${inputId}-basis`} className="flex flex-wrap gap-1.5">
            {BASES.map((b) => (
              <button
                key={b.key || 'any'}
                type="button"
                aria-pressed={basis === b.key}
                className={chip(basis === b.key)}
                onClick={() => {
                  setBasis(b.key)
                  apply(q, cat, b.key)
                }}
              >
                {b.label}
              </button>
            ))}
          </div>
        </div>
      </form>

      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-5">
        <p id={statusId} role="status" aria-live="polite" className="font-mono text-xs tracking-wide text-muted">
          {filtered ? (
            <>
              <span className="text-ink">{shown}</span> of {total} {total === 1 ? 'entry' : 'entries'} shown
            </>
          ) : (
            <>
              {total} {total === 1 ? 'entry' : 'entries'} in the register
            </>
          )}
        </p>
        {filtered && (
          <button type="button" onClick={reset} className="link font-mono text-xs tracking-wide text-ink-2 hover:text-accent-2">
            Clear search and filters
          </button>
        )}
      </div>

      {missing.length > 0 && (
        <div className="border-t border-dashed border-line-2 bg-paper-2 px-4 py-5 sm:px-5">
          <p className="eyebrow text-accent-2">Not in the register yet</p>
          <p className="mt-2 max-w-2xl leading-relaxed text-ink-2">
            <span className="font-mono font-medium text-ink">{missing.join(', ')}</span> {missing.length === 1 ? 'is' : 'are'} not listed here. The
            register only holds numbers with a cited fitment, so a missing entry says nothing about whether the part is available. MEK Parts
            can quote {missing.length === 1 ? 'it' : 'them'} and confirm the current number against the serial number.
          </p>
          <Link href={quoteHref({ parts: missing.join(', ') })} className="btn btn-primary mt-4" data-umami-event="register_missing_quote">
            Request a quote for {missing.length === 1 ? missing[0] : `${missing.length} numbers`}
            <ArrowRight size={18} />
          </Link>
        </div>
      )}

      {shown === 0 && missing.length === 0 && (
        <div className="border-t border-dashed border-line-2 bg-paper-2 px-4 py-5 sm:px-5">
          <p className="eyebrow text-muted">No match</p>
          <p className="mt-2 max-w-2xl leading-relaxed text-ink-2">
            No entry matches this search with these filters. Try the number without the hyphen, a shorter part name or the model
            designation alone. MEK Parts also quotes numbers that are not listed here.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <button type="button" onClick={reset} className="btn btn-ghost">
              Clear search and filters
            </button>
            <Link href={quoteHref(q.trim() ? { topic: q.trim().slice(0, 120) } : {})} className="btn btn-primary">
              Ask MEK Parts <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}

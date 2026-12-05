'use client'

import Link from 'next/link'
import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react'
import { quoteHref } from '@/lib/quote'
import { ArrowRight, Close, Search as SearchIcon } from '../icons'
import { cx } from '../ui'

/**
 * How the input was read. Formats follow content/guides/find-cat-serial-number-prefix.json
 * (Caterpillar's guided search help): a 17-character PIN whose last eight characters are the serial
 * number; an 8-character PIN / serial number = 3-character prefix + 5-digit sequence ID (00001–99999).
 */
export type PrefixReading =
  | { kind: 'empty' }
  | { kind: 'invalid'; input: string; reason: string }
  | { kind: 'partial'; input: string; prefix: string }
  | {
      kind: 'prefix' | 'serial' | 'pin' | 'short-serial'
      input: string
      prefix: string
      /** index of the first prefix character in `input` */
      at: number
      /** index where the serial number starts in `input` (PIN only) */
      serialAt: number
      warning: string | null
    }

export function readPrefix(raw: string): PrefixReading {
  const s = raw.toUpperCase().replace(/[\s\-./]/g, '')
  if (!s) return { kind: 'empty' }
  if (!/^[A-Z0-9]+$/.test(s)) return { kind: 'invalid', input: s, reason: 'Cat serial numbers and PINs contain letters and digits only.' }
  const seqWarning = (seq: string) => (/^\d{5}$/.test(seq) ? null : 'The last five characters of a serial number should be digits. Check the plate for look-alike characters such as O and 0.')
  if (s.length === 17) return { kind: 'pin', input: s, prefix: s.slice(9, 12), at: 9, serialAt: 9, warning: seqWarning(s.slice(12)) }
  if (s.length === 8) return { kind: 'serial', input: s, prefix: s.slice(0, 3), at: 0, serialAt: 0, warning: seqWarning(s.slice(3)) }
  if (s.length === 3) return { kind: 'prefix', input: s, prefix: s, at: 0, serialAt: 0, warning: null }
  if (s.length < 3) return { kind: 'partial', input: s, prefix: s }
  if (s.length < 8 && /^\d+$/.test(s.slice(3)))
    return {
      kind: 'short-serial',
      input: s,
      prefix: s.slice(0, 3),
      at: 0,
      serialAt: 0,
      warning: `A Cat serial number has eight characters: the prefix and a five-digit sequence ID. ${s.length} characters were entered, so the first three are read as the prefix.`,
    }
  return {
    kind: 'invalid',
    input: s,
    reason: `${s.length} characters do not match a Cat format. Enter the 3-character prefix, the 8-character serial number or the full 17-character PIN.`,
  }
}

const SOURCE_LABEL = { prefix: 'prefix', serial: 'serial number', pin: 'PIN', 'short-serial': 'serial number' } as const

/** Look-alike characters on worn plates: O/0 and I/1 (the guide names both pairs). */
function lookAlikes(prefix: string, known: Set<string>): string[] {
  const swap: Record<string, string> = { O: '0', '0': 'O', I: '1', '1': 'I' }
  let variants = ['']
  for (const c of prefix) variants = variants.flatMap((v) => (swap[c] ? [v + c, v + swap[c]] : [v + c]))
  return variants.filter((v) => v !== prefix && known.has(v))
}

/** The characters as read, prefix highlighted, serial number part bracketed. */
function Reading({ r }: { r: Extract<PrefixReading, { at: number }> }) {
  const chars = [...r.input]
  const showSerial = r.kind === 'pin'
  return (
    <figure className="mt-4">
      <div className="flex flex-wrap items-end gap-y-3" aria-hidden>
        {chars.map((c, i) => {
          const inPrefix = i >= r.at && i < r.at + r.prefix.length
          const inSerial = showSerial && i >= r.serialAt
          return (
            <span key={i} className={cx('relative flex flex-col items-center', i > 0 && '-ml-px', inPrefix && 'z-10')}>
              <span
                className={cx(
                  'relative flex h-9 w-[1.15rem] items-center justify-center border font-mono text-sm font-medium sm:h-10 sm:w-7 sm:text-base',
                  inPrefix ? 'border-accent bg-accent-soft text-accent-2' : 'border-line-2 bg-card text-ink',
                )}
              >
                {c}
              </span>
              <span className={cx('mt-1 font-mono text-[0.55rem] sm:text-[0.6rem]', inPrefix ? 'text-accent-2' : 'text-muted')}>{i + 1}</span>
              {showSerial && <span className={cx('mt-0.5 h-px w-full', inSerial ? 'bg-ink' : 'bg-transparent')} />}
            </span>
          )
        })}
      </div>
      <figcaption className="mt-3 text-sm leading-relaxed text-ink-2">
        Read as a {SOURCE_LABEL[r.kind]}. Prefix:{' '}
        <span className="font-mono font-semibold text-accent-2">{r.prefix}</span>
        {r.kind === 'pin' && (
          <>
            {' '}
            (characters 10 to 12). Serial number: <span className="font-mono text-ink">{r.input.slice(9)}</span>, the last eight characters,
            underlined.
          </>
        )}
        {(r.kind === 'serial' || r.kind === 'short-serial') && (
          <>
            {' '}
            (characters 1 to 3). Sequence ID: <span className="font-mono text-ink">{r.input.slice(3) || '—'}</span>.
          </>
        )}
        {r.kind === 'prefix' && '.'}
      </figcaption>
    </figure>
  )
}

/**
 * Reads the prefix from a prefix, serial number or PIN and filters the server-rendered prefix
 * table (rows with data-row and data-prefix). Hidden without JavaScript (.js-only).
 */
export function PrefixLookup({ scopeId, known, total }: { scopeId: string; known: string[]; total: number }) {
  const [q, setQ] = useState('')
  const [shown, setShown] = useState(total)
  const rows = useRef<HTMLElement[] | null>(null)
  const inputId = useId()
  const statusId = useId()
  const knownSet = useMemo(() => new Set(known), [known])

  const reading = readPrefix(q)

  const apply = useCallback(
    (query: string) => {
      const r = readPrefix(query)
      const scope = document.getElementById(scopeId)
      if (!scope) return
      rows.current ??= [...scope.querySelectorAll<HTMLElement>('[data-row]')]
      let count = 0
      for (const row of rows.current) {
        const p = row.dataset.prefix ?? ''
        const ok =
          r.kind === 'empty' || r.kind === 'invalid' ? true : r.kind === 'partial' ? p.startsWith(r.prefix) : p === r.prefix
        row.hidden = !ok
        if (ok) count++
      }
      for (const g of scope.querySelectorAll<HTMLElement>('[data-group]')) g.hidden = !g.querySelector('[data-row]:not([hidden])')
      setShown(r.kind === 'empty' || r.kind === 'invalid' ? total : count)

      const url = new URL(window.location.href)
      if (query.trim()) url.searchParams.set('q', query.trim())
      else url.searchParams.delete('q')
      window.history.replaceState(window.history.state, '', url)
    },
    [scopeId, total],
  )

  useEffect(() => {
    const initial = new URLSearchParams(window.location.search).get('q')
    if (!initial) return
    const t = window.setTimeout(() => {
      setQ(initial)
      apply(initial)
    }, 0)
    return () => window.clearTimeout(t)
  }, [apply])

  const update = (v: string) => {
    setQ(v)
    apply(v)
  }

  const exact = 'at' in reading
  const notFound = exact && shown === 0
  const suggestions = notFound ? lookAlikes(reading.prefix, knownSet) : []
  const serialForQuote = exact ? reading.input : q.trim()

  let status: string
  if (reading.kind === 'empty') status = `${total} ${total === 1 ? 'prefix entry' : 'prefix entries'} in the reference`
  else if (reading.kind === 'invalid') status = 'Format not recognised'
  else if (reading.kind === 'partial') status = `${shown} ${shown === 1 ? 'entry starts' : 'entries start'} with ${reading.prefix}`
  else status = shown ? `${shown} ${shown === 1 ? 'entry' : 'entries'} for prefix ${reading.prefix}` : `Prefix ${reading.prefix} is not in the reference yet`

  return (
    <div className="js-only border border-line bg-card">
      <form role="search" aria-label="Serial number prefix lookup" onSubmit={(e) => e.preventDefault()} className="p-4 sm:p-5">
        <label htmlFor={inputId} className="eyebrow mb-3 flex flex-wrap items-center justify-between gap-2 text-muted">
          <span>
            <span className="text-accent-2">Lookup</span> — prefix, serial number or PIN
          </span>
          <span className="font-mono text-[0.65rem] tracking-normal normal-case" aria-hidden>
            3, 8 or 17 characters
          </span>
        </label>
        <div className="relative flex items-stretch border border-field bg-paper transition-colors focus-within:border-ink focus-within:shadow-[0_0_0_3px_rgb(250_169_33/0.35)]">
          <SearchIcon size={20} className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted" />
          <input
            id={inputId}
            type="search"
            value={q}
            onChange={(e) => update(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape' && q) {
                e.preventDefault()
                update('')
              }
            }}
            aria-describedby={statusId}
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            maxLength={40}
            placeholder="Prefix, serial number or PIN"
            className="h-14 min-w-0 flex-1 bg-transparent pr-3 pl-12 font-mono text-lg tracking-[0.12em] text-ink uppercase outline-none placeholder:font-sans placeholder:text-base placeholder:tracking-normal placeholder:text-muted placeholder:normal-case [&::-webkit-search-cancel-button]:hidden"
          />
          {q && (
            <button
              type="button"
              onClick={() => {
                update('')
                document.getElementById(inputId)?.focus()
              }}
              className="px-4 text-muted hover:text-ink"
              aria-label="Clear"
            >
              <Close size={18} />
            </button>
          )}
        </div>

        {exact && <Reading r={reading} />}
        {exact && reading.warning && <p className="mt-3 border-l-2 border-accent pl-3 text-sm leading-relaxed text-ink-2">{reading.warning}</p>}
        {reading.kind === 'invalid' && <p className="mt-3 border-l-2 border-accent pl-3 text-sm leading-relaxed text-ink-2">{reading.reason}</p>}
      </form>

      <p id={statusId} role="status" aria-live="polite" className="border-t border-line px-4 py-3 font-mono text-xs tracking-wide text-muted sm:px-5">
        {status}
      </p>

      {notFound && (
        <div className="border-t border-dashed border-line-2 bg-paper-2 px-4 py-5 sm:px-5">
          <p className="eyebrow text-accent-2">Not in the reference yet</p>
          {suggestions.length > 0 && (
            <p className="mt-2 leading-relaxed text-ink">
              Did the plate read{' '}
              {suggestions.map((s, i) => (
                <span key={s}>
                  {i > 0 && ' or '}
                  <button type="button" className="link font-mono font-semibold text-accent-2" onClick={() => update(s)}>
                    {s}
                  </button>
                </span>
              ))}
              ? O and 0, and I and 1, are easy to confuse on a worn plate.
            </p>
          )}
          <p className="mt-2 max-w-2xl leading-relaxed text-ink-2">
            The reference so far covers only the model families documented on this site, so a missing prefix says nothing about the machine
            or about parts availability. Send the full serial number with the request and MEK Parts confirms the model and the current part
            numbers.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link href={quoteHref({ topic: `Cat parts for serial number ${serialForQuote}`.slice(0, 120) })} className="btn btn-primary" data-umami-event="prefix_missing_quote">
              Request a quote with this serial number <ArrowRight size={18} />
            </Link>
            <Link href="/contact/" className="btn btn-ghost">
              Contact MEK Parts
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}

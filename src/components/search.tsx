'use client'

import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react'
import { looksLikePartNumber, normalizePartNumbers, searchEntries, type SearchEntry } from '@/lib/search'
import { ArrowRight, Close, FileText, Search as SearchIcon } from './icons'
import { cx } from './ui'

let indexPromise: Promise<SearchEntry[]> | null = null
/** Loads the static search index once (also used to warm up on focus). */
export function loadIndex() {
  indexPromise ??= fetch('/search-index.json')
    .then((r) => (r.ok ? r.json() : []))
    .catch(() => {
      indexPromise = null
      return []
    })
  return indexPromise
}

export type SearchItem = { key: string; label: string; sub?: string; t: string; href: string; action?: boolean }

export function useSearchResults(query: string): { items: SearchItem[]; ready: boolean } {
  const [index, setIndex] = useState<SearchEntry[] | null>(null)
  useEffect(() => {
    if (query && !index) loadIndex().then(setIndex)
  }, [query, index])
  const items = useMemo<SearchItem[]>(() => {
    const q = query.trim()
    if (!q) return []
    const items: SearchItem[] = []
    if (looksLikePartNumber(q)) {
      const pn = normalizePartNumbers(q)
      items.push({
        key: 'pn',
        label: `Request a quote for ${pn}`,
        sub: 'Genuine Cat part number — price, availability and lead time in your quote',
        t: 'Part number',
        href: `/request-a-quote/?parts=${encodeURIComponent(pn)}`,
        action: true,
      })
    }
    for (const e of searchEntries(index ?? [], q, 8)) items.push({ key: `${e.t}|${e.title}|${e.href}`, label: e.title, sub: e.sub, t: e.t, href: e.href })
    if (!items.some((i) => i.action)) {
      items.push({
        key: 'rfq',
        label: `Ask MEK Parts about “${q.slice(0, 60)}”`,
        sub: 'Send a quote request — part numbers, models or a description are all fine',
        t: 'Quote',
        href: `/request-a-quote/?topic=${encodeURIComponent(q.slice(0, 120))}`,
        action: true,
      })
    }
    return items
  }, [query, index])
  return { items, ready: index !== null }
}

export function SearchResults({
  items,
  active,
  onPick,
  onHover,
  listId,
  dark,
}: {
  items: SearchItem[]
  active: number
  onPick: (href: string) => void
  onHover?: (i: number) => void
  listId: string
  dark?: boolean
}) {
  const ulRef = useRef<HTMLUListElement>(null)
  // keep the active option visible inside the listbox (without scrolling the page)
  useEffect(() => {
    const ul = ulRef.current
    const li = ul?.children[active] as HTMLElement | undefined
    if (!ul || !li) return
    if (li.offsetTop < ul.scrollTop) ul.scrollTop = li.offsetTop
    else if (li.offsetTop + li.offsetHeight > ul.scrollTop + ul.clientHeight) ul.scrollTop = li.offsetTop + li.offsetHeight - ul.clientHeight
  }, [active])

  return (
    <ul ref={ulRef} id={listId} role="listbox" aria-label="Search results" className="relative max-h-[min(60vh,28rem)] overflow-y-auto py-2">
      {items.map((it, i) => (
        <li
          key={it.key}
          id={`${listId}-${i}`}
          role="option"
          aria-selected={i === active}
          onMouseDown={(e) => e.preventDefault()}
          onMouseMove={() => onHover?.(i)}
          onClick={() => onPick(it.href)}
          className={cx(
            'flex w-full cursor-pointer items-start gap-4 px-4 py-3 text-left transition-colors',
            i === active ? (dark ? 'bg-white/10 shadow-[inset_3px_0_0_var(--color-accent-bright)]' : 'bg-paper-2 shadow-[inset_3px_0_0_var(--color-accent)]') : '',
          )}
        >
          <span
            className={cx(
              'mt-0.5 w-24 shrink-0 font-mono text-[0.66rem] tracking-[0.12em] uppercase',
              it.action ? (dark ? 'text-accent-bright' : 'text-accent-2') : dark ? 'text-fog' : 'text-muted',
            )}
          >
            {it.t}
          </span>
          <span className="min-w-0 flex-1">
            <span className={cx('block font-semibold', dark ? 'text-white' : 'text-ink')}>{it.label}</span>
            {it.sub && <span className={cx('mt-0.5 block truncate text-sm', dark ? 'text-fog' : 'text-muted')}>{it.sub}</span>}
          </span>
          {it.action ? (
            <FileText size={18} className={cx('mt-0.5 shrink-0', dark ? 'text-accent-bright' : 'text-accent-2')} />
          ) : (
            <ArrowRight size={16} className={cx('mt-1 shrink-0', dark ? 'text-fog' : 'text-muted')} />
          )}
        </li>
      ))}
    </ul>
  )
}

/** Header search button + Ctrl/⌘K command dialog. */
export function SearchDialog() {
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const [active, setActive] = useState(0)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const router = useRouter()
  const { items } = useSearchResults(q)
  const listId = useId()

  const show = useCallback(() => {
    setOpen(true)
    loadIndex()
  }, [])
  const hide = useCallback(() => {
    setOpen(false)
    setQ('')
    setActive(0)
  }, [])

  useEffect(() => {
    const d = dialogRef.current
    if (!d) return
    if (open && !d.open) {
      d.showModal()
      inputRef.current?.focus()
    } else if (!open && d.open) d.close()
  }, [open])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        show()
      }
    }
    const onOpen = () => show()
    window.addEventListener('keydown', onKey)
    window.addEventListener('mek:open-search', onOpen)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('mek:open-search', onOpen)
    }
  }, [show])

  const pick = (href: string) => {
    hide()
    router.push(href)
  }

  return (
    <>
      <button
        type="button"
        onClick={show}
        className="hdr-btn group inline-flex h-11 w-11 items-center justify-center gap-2.5 rounded-[2px] border border-line-2 bg-card text-sm text-muted transition-colors hover:border-ink hover:text-ink xl:w-auto xl:justify-start xl:px-3.5"
        aria-label="Search: part no., model, engine…"
        aria-keyshortcuts="Control+K Meta+K"
      >
        <SearchIcon size={18} />
        <span className="hidden xl:inline" aria-hidden>
          Part no., model, engine…
        </span>
        <kbd aria-hidden className="hidden rounded-[2px] border border-line px-1.5 font-mono text-[0.65rem] text-muted xl:inline">
          Ctrl K
        </kbd>
      </button>
      <dialog
        ref={dialogRef}
        onClose={hide}
        onClick={(e) => e.target === dialogRef.current && hide()}
        aria-label="Search"
        className="m-0 mx-auto mt-[8vh] w-[min(42rem,calc(100vw-2rem))] max-w-none border border-line-2 bg-card p-0 text-ink shadow-[0_40px_120px_-20px_rgb(0_0_0/0.45)] backdrop:bg-night/55 backdrop:backdrop-blur-[2px]"
      >
        <div className="flex items-center gap-3 border-b border-line px-4">
          <SearchIcon size={20} className="text-muted" />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => {
              setQ(e.target.value)
              setActive(0)
            }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault()
                setActive((a) => Math.min(a + 1, items.length - 1))
              } else if (e.key === 'ArrowUp') {
                e.preventDefault()
                setActive((a) => Math.max(a - 1, 0))
              } else if (e.key === 'Enter' && items[active]) {
                e.preventDefault()
                pick(items[active].href)
              }
            }}
            role="combobox"
            aria-label="Search part numbers, models, engines and countries"
            aria-expanded={items.length > 0}
            aria-controls={listId}
            aria-activedescendant={items.length ? `${listId}-${active}` : undefined}
            aria-autocomplete="list"
            placeholder="Part number, machine model, engine, country…"
            className="h-16 min-w-0 flex-1 bg-transparent text-lg outline-none placeholder:text-muted"
            autoComplete="off"
            spellCheck={false}
          />
          <button type="button" onClick={hide} className="p-2 text-muted hover:text-ink" aria-label="Close search">
            <Close size={20} />
          </button>
        </div>
        {items.length > 0 ? (
          <SearchResults items={items} active={active} onPick={pick} onHover={setActive} listId={listId} />
        ) : (
          <div className="px-5 py-6 text-sm text-muted">
            <p className="eyebrow text-muted">Try</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {['1R-0750', '793F', 'C15', 'Undercarriage', 'Zambia', 'Mining'].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => {
                    setQ(s)
                    setActive(0)
                    inputRef.current?.focus()
                  }}
                  className="rounded-full border border-line-2 px-3 py-1.5 font-mono text-xs text-ink-2 hover:border-ink"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}
      </dialog>
    </>
  )
}

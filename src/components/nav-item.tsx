'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useId, useRef, useState } from 'react'
import type { NavSection } from './nav-data'
import { ArrowRight } from './icons'
import { cx } from './ui'

/**
 * Desktop navigation item: link to the hub + disclosure button for the mega panel.
 * The panel is display:none while closed (not in the tab order, links not prefetched).
 * Opens on hover (with a small close delay) or via the button; Escape closes and returns focus.
 */
export function NavItem({ section }: { section: NavSection }) {
  const [open, setOpen] = useState(false)
  const id = useId()
  const btnRef = useRef<HTMLButtonElement>(null)
  const rootRef = useRef<HTMLLIElement>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const pathname = usePathname()
  const [lastPath, setLastPath] = useState(pathname)
  if (pathname !== lastPath) {
    setLastPath(pathname)
    if (open) setOpen(false)
  }

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        btnRef.current?.focus()
      }
    }
    const onDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onDown)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onDown)
    }
  }, [open])

  const openedByHover = useRef(false)
  const enter = () => {
    if (timer.current) clearTimeout(timer.current)
    if (!open) openedByHover.current = true
    setOpen(true)
  }
  const toggle = () => {
    // a click right after hover-open should keep the panel open (pin it), not close it
    if (openedByHover.current) {
      openedByHover.current = false
      setOpen(true)
    } else setOpen((o) => !o)
  }
  const leave = () => {
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => {
      openedByHover.current = false
      setOpen(false)
    }, 140)
  }

  const s = section
  const active = pathname.startsWith(s.href)
  return (
    <li
      ref={rootRef}
      className="relative flex items-center"
      onPointerEnter={(e) => e.pointerType === 'mouse' && enter()}
      onPointerLeave={(e) => e.pointerType === 'mouse' && leave()}
      onBlur={(e) => {
        if (!rootRef.current?.contains(e.relatedTarget as Node)) setOpen(false)
      }}
    >
      <Link
        href={s.href}
        aria-current={pathname === s.href ? 'page' : undefined}
        className={cx(
          'nav-link inline-flex h-[4.5rem] items-center pl-3 text-[0.94rem] font-medium transition-colors hover:text-accent-2',
          active || open ? 'text-accent-2' : 'text-ink-2',
          s.links.length ? 'pr-1' : 'pr-3',
        )}
      >
        {s.label}
      </Link>
      {s.links.length > 0 && (
        <>
          <button
            ref={btnRef}
            type="button"
            aria-expanded={open}
            aria-controls={id}
            aria-label={`${s.label} menu`}
            onClick={toggle}
            className="nav-link mr-1 inline-flex h-7 w-6 items-center justify-center text-muted hover:text-accent-2"
          >
            <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden className={cx('transition-transform', open && 'rotate-180')}>
              <path d="M1.5 3.5 5 7l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          </button>
          <div id={id} hidden={!open} className="absolute top-full left-0 z-50">
            <div
              className={cx(
                'animate-[rise_0.25s_var(--ease-out-expo)_both] border border-line bg-card p-6 shadow-[0_30px_80px_-30px_rgb(12_19_23/0.35)]',
                s.columns === 3 ? 'w-[38rem]' : s.columns === 2 ? 'w-[34rem]' : 'w-[22rem]',
              )}
            >
              <p className="max-w-sm text-sm leading-relaxed text-muted">{s.intro}</p>
              <ul className={cx('mt-4 grid gap-x-6 border-t border-line pt-3', s.columns === 3 ? 'grid-cols-3' : s.columns === 2 ? 'grid-cols-2' : 'grid-cols-1')}>
                {s.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} prefetch={false} className="block py-1.5 text-[0.92rem] text-ink-2 hover:text-accent-2">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
              {s.tools && s.tools.length > 0 && (
                <div className="mt-3 border-t border-line pt-3">
                  <p className="eyebrow text-[0.64rem] text-muted">Look up</p>
                  <ul className="mt-1.5 flex flex-wrap gap-x-6">
                    {s.tools.map((l) => (
                      <li key={l.href}>
                        <Link href={l.href} prefetch={false} className="inline-flex items-center gap-1.5 py-1.5 text-[0.92rem] font-medium text-ink hover:text-accent-2">
                          {l.label} <ArrowRight size={13} aria-hidden className="text-line-2" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              <Link href={s.href} className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-accent-2">
                All {s.label.toLowerCase()} <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        </>
      )}
    </li>
  )
}

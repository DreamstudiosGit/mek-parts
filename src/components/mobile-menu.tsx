'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import type { NavSection } from './nav-data'
import { ArrowRight, Close, Menu, Plus, Search, WhatsAppIcon } from './icons'
import { Logo } from './logo'

/**
 * Mobile navigation as a modal <dialog> (top layer): positioned against the viewport regardless of the
 * header's backdrop-filter, page behind is inert, Escape closes natively, focus returns to the toggle.
 */
export function MobileMenu({ nav, whatsapp }: { nav: NavSection[]; whatsapp: string }) {
  const [open, setOpen] = useState(false)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const toggleRef = useRef<HTMLButtonElement>(null)
  const pathname = usePathname()
  const [lastPath, setLastPath] = useState(pathname)

  // close when the route changes (back/forward); adjusted during render, no effect needed
  if (pathname !== lastPath) {
    setLastPath(pathname)
    if (open) setOpen(false)
  }

  useEffect(() => {
    const d = dialogRef.current
    if (!d) return
    if (open && !d.open) d.showModal()
    else if (!open && d.open) d.close()
  }, [open])

  return (
    <>
      <button
        ref={toggleRef}
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label="Open menu"
        className="hdr-btn inline-flex h-11 w-11 items-center justify-center rounded-[2px] border border-line-2 bg-card text-ink lg:hidden"
      >
        <Menu size={20} />
      </button>
      <dialog
        ref={dialogRef}
        aria-label="Menu"
        onClose={() => {
          setOpen(false)
          toggleRef.current?.focus()
        }}
        className="m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto overscroll-contain bg-paper p-0 text-ink backdrop:bg-night/40 lg:hidden"
      >
        <div className="sticky top-0 z-10 flex h-[4.5rem] items-center justify-between border-b border-line bg-paper px-4 sm:px-6">
          <Link
            href="/"
            aria-label="MEK Parts — home"
            onClick={() => {
              setOpen(false)
              if (window.location.pathname === '/') window.scrollTo({ top: 0 })
            }}
          >
            <Logo />
          </Link>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close menu"
            className="inline-flex h-11 w-11 items-center justify-center rounded-[2px] border border-line-2 bg-card"
          >
            <Close size={20} />
          </button>
        </div>
        <nav
          aria-label="Mobile"
          className="px-4 pt-4 pb-28"
          onClick={(e) => {
            if ((e.target as HTMLElement).closest('a')) setOpen(false)
          }}
        >
          <button
            type="button"
            onClick={() => {
              setOpen(false)
              window.dispatchEvent(new Event('mek:open-search'))
            }}
            className="mb-4 flex h-12 w-full items-center gap-3 border border-line-2 bg-card px-4 text-left text-muted"
          >
            <Search size={18} /> Search: part no., model, engine…
          </button>
          <ul className="divide-y divide-line border-y border-line">
            {nav.map((s) =>
              s.links.length ? (
                <li key={s.href}>
                  <details className="group">
                    <summary className="flex cursor-pointer list-none items-center justify-between py-4 font-display text-xl font-bold">
                      {s.label}
                      <Plus size={20} className="text-muted transition-transform group-open:rotate-45" />
                    </summary>
                    <ul className="grid grid-cols-1 gap-x-4 pb-4 sm:grid-cols-2">
                      <li>
                        <Link href={s.href} className="flex items-center gap-2 py-2.5 font-semibold text-accent-2">
                          All {s.label.toLowerCase()} <ArrowRight size={16} />
                        </Link>
                      </li>
                      {s.links.map((l) => (
                        <li key={l.href}>
                          <Link href={l.href} className="block py-2.5 text-ink-2">
                            {l.label}
                          </Link>
                        </li>
                      ))}
                      {s.tools?.map((l) => (
                        <li key={l.href}>
                          <Link href={l.href} className="flex items-center gap-2 py-2.5 font-medium text-ink">
                            {l.label} <ArrowRight size={14} className="text-line-2" />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </details>
                </li>
              ) : (
                <li key={s.href}>
                  <Link href={s.href} className="block py-4 font-display text-xl font-bold">
                    {s.label}
                  </Link>
                </li>
              ),
            )}
            <li>
              <Link href="/about/" className="block py-4 font-display text-xl font-bold">
                About
              </Link>
            </li>
            <li>
              <Link href="/contact/" className="block py-4 font-display text-xl font-bold">
                Contact
              </Link>
            </li>
          </ul>
          <div className="mt-6 grid gap-3">
            <Link href="/request-a-quote/" className="btn btn-primary">
              Request a quote <ArrowRight size={18} />
            </Link>
            <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="btn btn-whatsapp" data-umami-event="whatsapp_click">
              <WhatsAppIcon size={19} /> WhatsApp
            </a>
          </div>
        </nav>
      </dialog>
    </>
  )
}

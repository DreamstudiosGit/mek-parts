import Link from 'next/link'
import type { ReactNode } from 'react'
import type { QuoteContext } from '@/lib/quote'
import { isLiveHref } from '@/lib/routes'
import { SideCta } from './cta'
import { ArrowRight } from './icons'
import { Container, cx } from './ui'

/** Two-column body with sticky quote panel. */
export function DetailBody({ children, cta, ctaHeading }: { children: ReactNode; cta: QuoteContext; ctaHeading: string }) {
  return (
    <div className="bg-paper py-10 sm:py-14 lg:py-16">
      <Container className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-16">
        <div className="min-w-0 space-y-12 lg:space-y-14">{children}</div>
        <div className="lg:sticky lg:top-28 lg:self-start">
          <SideCta ctx={cta} heading={ctaHeading} />
        </div>
      </Container>
    </div>
  )
}

export function Block({ id, title, eyebrow, children, className }: { id?: string; title: ReactNode; eyebrow?: string; children: ReactNode; className?: string }) {
  return (
    <section aria-labelledby={id} className={className}>
      {eyebrow && <p className="eyebrow text-accent-2">{eyebrow}</p>}
      <h2 id={id} className="mt-2 scroll-mt-28 text-[1.7rem] leading-tight font-bold text-ink sm:text-[2rem]">
        {title}
      </h2>
      <div className="mt-6">{children}</div>
    </section>
  )
}

export function LinkGrid({ items: all, cols = 3 }: { items: { href: string; label: string; meta?: string }[]; cols?: 2 | 3 | 4 }) {
  const items = all.filter((it) => isLiveHref(it.href))
  if (!items.length) return null
  return (
    <ul
      className={cx(
        'cellgrid grid',
        cols === 2 && 'sm:grid-cols-2',
        cols === 3 && 'sm:grid-cols-2 lg:grid-cols-3',
        cols === 4 && 'sm:grid-cols-2 lg:grid-cols-4',
      )}
    >
      {items.map((it) => (
        <li key={it.href} className="bg-card">
          <Link href={it.href} className="group flex h-full items-center justify-between gap-3 px-4 py-3.5 transition-colors hover:bg-paper">
            <span>
              {it.meta && <span className="eyebrow block text-[0.64rem] text-muted">{it.meta}</span>}
              <span className="font-semibold text-ink group-hover:text-accent-2">{it.label}</span>
            </span>
            <ArrowRight size={16} aria-hidden className="shrink-0 text-line-2 transition-all group-hover:translate-x-0.5 group-hover:text-accent-2" />
          </Link>
        </li>
      ))}
    </ul>
  )
}

export function ChipList({ items }: { items: string[] }) {
  return (
    <ul className="flex flex-wrap gap-2">
      {items.map((t) => (
        <li key={t} className="border border-line-2 bg-card px-3 py-1.5 text-[0.92rem] text-ink-2">
          {t}
        </li>
      ))}
    </ul>
  )
}

export function Lead({ children }: { children: ReactNode }) {
  return <p className="max-w-3xl text-lg leading-relaxed text-ink-2">{children}</p>
}

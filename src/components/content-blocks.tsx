import Link from 'next/link'
import type { ReactNode } from 'react'
import type { Fact, Faq, Source } from '@/lib/content/schema'
import { isLiveHref } from '@/lib/routes'
import { breadcrumbLd, faqLd } from '@/lib/seo'
import { JsonLd } from './json-ld'
import { External, Plus } from './icons'
import { SourcesDisclosure } from './sources-disclosure'
import { Container, cx } from './ui'

/* ------------------------------------------------------------- breadcrumbs */

export function Breadcrumbs({ items }: { items: { name: string; path: string }[] }) {
  const all = [{ name: 'Home', path: '/' }, ...items]
  return (
    <nav aria-label="Breadcrumb" className="border-b border-line bg-paper">
      <Container>
        <ol className="scrollbar-none flex items-center gap-2 overflow-x-auto py-3 font-mono text-[0.72rem] tracking-wide whitespace-nowrap text-muted">
          {all.map((it, i) => (
            <li key={it.path} className="flex items-center gap-2">
              {i > 0 && <span aria-hidden className="text-line-2">/</span>}
              {i === all.length - 1 ? (
                <span aria-current="page" className="text-ink">
                  {it.name}
                </span>
              ) : isLiveHref(it.path) ? (
                // -my-3 py-3: the link fills the height of the bar, so it is easy to hit without making the bar taller
                <Link href={it.path} className="-my-3 py-3 hover:text-accent-2">
                  {it.name}
                </Link>
              ) : (
                <span>{it.name}</span>
              )}
            </li>
          ))}
        </ol>
      </Container>
      <JsonLd data={{ '@context': 'https://schema.org', ...breadcrumbLd(all.filter((it, i) => i === all.length - 1 || isLiveHref(it.path))) }} />
    </nav>
  )
}

/* -------------------------------------------------------------- citations */

export type Citations = { n: (s: Source) => number; list: Source[] }

/** Numbered, de-duplicated source registry for one page. Register in render order. */
export function citations(sources: Source[]): Citations {
  const list: Source[] = []
  const idx = new Map<string, number>()
  for (const s of sources) {
    const key = s.url.replace(/#.*$/, '')
    if (!idx.has(key)) {
      list.push(s)
      idx.set(key, list.length)
    }
  }
  return { n: (s) => idx.get(s.url.replace(/#.*$/, '')) ?? 0, list }
}

export function Cite({ n }: { n: number }) {
  if (!n) return null
  return (
    <sup className="ml-0.5 font-mono text-[0.68em] font-medium">
      <a href={`#source-${n}`} className="text-accent-2 hover:underline" aria-label={`Source ${n}`}>
        [{n}]
      </a>
    </sup>
  )
}

export function FactList({ facts, cite, className }: { facts: Fact[]; cite: Citations; className?: string }) {
  return (
    <ul className={cx('divide-y divide-line border-y border-line', className)}>
      {facts.map((f, i) => (
        <li key={i} className="grid grid-cols-[2.25rem_minmax(0,1fr)] gap-3 py-4">
          <span className="pt-0.5 font-mono text-xs text-accent-2">{String(i + 1).padStart(2, '0')}</span>
          <p className="leading-relaxed text-ink-2">
            {f.statement}
            <Cite n={cite.n(f.source)} />
          </p>
        </li>
      ))}
    </ul>
  )
}

export function SourceList({ cite, lastReviewed }: { cite: Citations; lastReviewed?: string }) {
  if (!cite.list.length) return null
  return (
    <section aria-labelledby="sources-title" className="border-t border-line bg-paper-2">
      <Container>
        <SourcesDisclosure
          titleId="sources-title"
          count={cite.list.length}
          meta={
            lastReviewed && (
              <>
                Last reviewed: <time dateTime={lastReviewed}>{formatYearMonth(lastReviewed)}</time>
              </>
            )
          }
        >
          <div className="grid gap-8 border-t border-line pt-6 pb-10 lg:grid-cols-[minmax(0,0.35fr)_minmax(0,1fr)]">
            <p className="max-w-xs text-sm leading-relaxed text-muted">Every figure on this page links to the publication it comes from.</p>
            <ol className="space-y-2.5 text-sm">
              {cite.list.map((s, i) => (
                <li key={s.url} id={`source-${i + 1}`} className="grid scroll-mt-28 grid-cols-[2.25rem_minmax(0,1fr)] gap-2">
                  <span className="font-mono text-xs text-accent-2">[{i + 1}]</span>
                  <span className="text-ink-2">
                    <a href={s.url} target="_blank" rel="noopener noreferrer" className="link break-words">
                      {s.title}
                    </a>{' '}
                    <span className="text-muted">
                      — {s.publisher}, accessed {formatYearMonth(s.accessed)}
                    </span>
                    <External size={12} className="ml-1 inline-block align-baseline text-muted" />
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </SourcesDisclosure>
      </Container>
    </section>
  )
}

export function formatYearMonth(ym: string) {
  const [y, m] = ym.split('-').map(Number)
  return new Date(Date.UTC(y, (m || 1) - 1, 1)).toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' })
}

/* -------------------------------------------------------------------- FAQ */

/**
 * Questions and answers. From `lg` the heading sits in its own column on the site grid and the list takes the
 * reading-width column beside it; below that everything stacks (heading, questions, then `aside`).
 */
export function FaqList({
  faqs,
  title = 'Frequently asked questions',
  withSchema = true,
  aside,
}: {
  faqs: Faq[]
  title?: string
  withSchema?: boolean
  /** e.g. a link to the full FAQ: below the heading on wide screens, below the list on phones */
  aside?: ReactNode
}) {
  const id = `faq-${title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`
  return (
    <div className="grid gap-y-6 lg:grid-cols-[minmax(0,0.42fr)_minmax(0,1fr)] lg:grid-rows-[auto_1fr] lg:gap-x-16">
      <h2 className="reveal text-display-md leading-[1.05] font-bold" id={id}>
        {title}
      </h2>
      <div className="reveal divide-y divide-line border-y border-line lg:row-span-2">
        {faqs.map((f, i) => (
          <details key={i} className="smooth group py-1" name="faq">
            <summary className="flex cursor-pointer list-none items-start justify-between gap-6 py-4 text-left text-[1.0625rem] leading-snug font-semibold text-ink hover:text-accent sm:text-lg sm:leading-snug">
              <span>{f.q}</span>
              <Plus size={20} className="mt-0.5 shrink-0 text-muted transition-transform duration-300 group-open:rotate-45" />
            </summary>
            <p className="max-w-3xl pb-5 leading-relaxed text-ink-2">{f.a}</p>
          </details>
        ))}
      </div>
      {aside && <div className="reveal lg:self-start">{aside}</div>}
      {withSchema && <JsonLd data={{ '@context': 'https://schema.org', ...faqLd(faqs) }} />}
    </div>
  )
}

/* ---------------------------------------------------- answer-first summary */

export function AnswerBox({ children, label = 'In short' }: { children: ReactNode; label?: string }) {
  return (
    <div className="crop border border-line bg-card p-6 sm:p-8">
      <p className="eyebrow text-accent-2">{label}</p>
      <p className="mt-3 text-lg leading-relaxed text-ink sm:text-xl sm:leading-relaxed">{children}</p>
    </div>
  )
}

/* ------------------------------------------------------- trademark notice */

export function TrademarkNotice({ className, dark = false }: { className?: string; dark?: boolean }) {
  return (
    <p className={cx('text-xs leading-relaxed', dark ? 'text-fog' : 'text-muted', className)}>
      MEK Parts is an independent supplier and is not affiliated with, authorized or endorsed by Caterpillar Inc. CAT®,
      CATERPILLAR®, their respective logos and product names are trademarks of Caterpillar Inc. Manufacturer names, part
      numbers and model designations are used for identification purposes only.
    </p>
  )
}

/* ------------------------------------------------------------- spec table */

export function SpecTable({
  rows,
  cite,
  caption,
}: {
  rows: { label: string; value: string; source?: Source }[]
  cite?: Citations
  caption?: string
}) {
  return (
    <div className="relative overflow-x-auto border border-line bg-card">
      <table className="table-spec">
        {caption && <caption className="sr-only">{caption}</caption>}
        <tbody>
          {rows.map((r) => (
            <tr key={r.label}>
              <th scope="row" className="w-[42%] font-mono text-xs font-medium tracking-wide text-muted uppercase">
                {r.label}
              </th>
              <td className="font-medium text-ink">
                {r.value}
                {r.source && cite && <Cite n={cite.n(r.source)} />}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

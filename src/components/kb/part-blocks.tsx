import Link from 'next/link'
import type { ReactNode } from 'react'
import type { Citations } from '@/components/content-blocks'
import { Cite } from '@/components/content-blocks'
import type { Source } from '@/lib/content/schema'
import { getPart, kbHref, productionLabel, reverseSupersession, type PartEntry } from '@/lib/content/kb'
import { categoryMeta, engineMeta, href, machineMeta } from '@/lib/content/load'
import { isLiveHref } from '@/lib/routes'
import { External } from '../icons'
import { cx } from '../ui'
import { DEMAND, DemandTag, PartNumberLink, PrefixChip, ROLE, Tag } from './shared'

/* -------------------------------------------------------------- data plate */

/** Dark header aside: the number large, both spellings, and what the register knows about it. */
export function PartPlate({ entry, models }: { entry: PartEntry; models: number }) {
  const rows: [string, ReactNode][] = [
    ['Category', categoryMeta(entry.category)?.name ?? entry.category],
    ['Position', entry.position],
    ['Role', entry.roles.map((r) => ROLE[r]).join(' · ')],
    ['Documented for', `${models} model ${models === 1 ? 'generation' : 'generations'}`],
    [
      'Basis',
      <span key="b" title={DEMAND[entry.demand].text}>
        <Tag tone={entry.demand === 'typical' ? 'dark' : 'amber'}>{DEMAND[entry.demand].short}</Tag>
      </span>,
    ],
  ]
  return (
    <div className="border border-white/15 bg-white/[0.03] p-6 backdrop-blur-sm">
      <p className="eyebrow text-fog">Cat part number</p>
      <p className="mt-3 font-mono text-[2.6rem] leading-none font-semibold tracking-tight text-white sm:text-5xl">{entry.number}</p>
      <p className="mt-2 font-mono text-sm tracking-wider text-fog">
        <span className="sr-only">Also written </span>
        {entry.compact}
      </p>
      <dl className="mt-6 divide-y divide-white/10 border-t border-white/10 text-sm">
        {rows.map(([k, v]) => (
          <div key={k} className="flex items-baseline justify-between gap-4 py-2.5">
            <dt className="font-mono text-[0.7rem] tracking-wide text-fog uppercase">{k}</dt>
            <dd className="text-right font-medium text-white">{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

/* ---------------------------------------------------------- fitment table */

/* stacked rows with inline labels below sm, a real table above */
const cellLabel =
  'max-sm:border-0 max-sm:px-0 max-sm:py-1.5 max-sm:before:mb-1 max-sm:before:block max-sm:before:font-mono max-sm:before:text-[0.62rem] max-sm:before:tracking-[0.12em] max-sm:before:text-muted max-sm:before:uppercase max-sm:before:content-[attr(data-label)]'

export function FitmentTable({ entry, cite }: { entry: PartEntry; cite: Citations }) {
  return (
    <div className="relative overflow-x-auto border border-line bg-card">
      <table className="table-spec max-sm:block">
        <caption className="sr-only">Model generations Cat {entry.number} is documented for, with the source of each fitment</caption>
        <thead className="max-sm:sr-only">
          <tr>
            <th scope="col">Model generation</th>
            <th scope="col">Confirmed for</th>
            <th scope="col">Service</th>
            <th scope="col">Basis</th>
            <th scope="col">Source</th>
          </tr>
        </thead>
        <tbody className="max-sm:block">
          {entry.fitments.map(({ model: m, part: p }, i) => {
            const path = kbHref.model(m)
            return (
              <tr key={`${m.slug}-${i}`} className="max-sm:block max-sm:border-b max-sm:border-line max-sm:px-4 max-sm:py-3 max-sm:last:border-b-0">
                <th scope="row" className="font-normal whitespace-nowrap max-sm:block max-sm:border-0 max-sm:p-0 max-sm:pb-1.5">
                  {isLiveHref(path) ? (
                    <Link href={path} className="link font-mono font-medium text-ink hover:text-accent-2">
                      Cat {m.designation}
                    </Link>
                  ) : (
                    <span className="font-mono font-medium text-ink">Cat {m.designation}</span>
                  )}
                  <span className="mt-0.5 block font-mono text-xs text-muted">{productionLabel(m)}</span>
                </th>
                <td data-label="Confirmed for" className={cx('min-w-[14rem] max-sm:block max-sm:min-w-0', cellLabel)}>
                  <span className="text-ink-2">{p.scope}</span>
                  {p.prefixes.length > 0 && (
                    <span className="mt-2 flex flex-wrap gap-1" aria-label="Serial number prefixes">
                      {p.prefixes.map((x) => (
                        <PrefixChip key={x} prefix={x} />
                      ))}
                    </span>
                  )}
                </td>
                <td data-label="Service" className={cx('max-sm:block', cellLabel)}>
                  <span className="block text-ink">{p.position}</span>
                  {p.interval && <span className="mt-0.5 block text-sm text-ink-2">{p.interval}</span>}
                  {p.quantity && <span className="mt-0.5 block text-sm text-muted">Quantity: {p.quantity}</span>}
                </td>
                <td data-label="Basis" className={cx('max-sm:block', cellLabel)}>
                  <DemandTag demand={p.demand} />
                </td>
                <td data-label="Source" className={cx('max-sm:block', cellLabel)}>
                  <span className="text-sm text-ink-2">{p.source.publisher}</span>
                  <Cite n={cite.n(p.source)} />
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

/** Fitment notes from the sources, if any. */
export function FitmentNotes({ entry, cite }: { entry: PartEntry; cite: Citations }) {
  const notes = entry.fitments.filter((f) => f.part.note)
  if (!notes.length) return null
  return (
    <div className="mt-6">
      <h3 className="eyebrow text-muted">Notes from the sources</h3>
      <ul className="mt-3 divide-y divide-line border-y border-line">
        {notes.map(({ model, part }, i) => (
          <li key={i} className="grid gap-1 py-3 sm:grid-cols-[8rem_minmax(0,1fr)] sm:gap-4">
            <span className="font-mono text-sm text-ink">Cat {model.designation}</span>
            <p className="leading-relaxed text-ink-2">
              {part.note}
              <Cite n={cite.n(part.source)} />
            </p>
          </li>
        ))}
      </ul>
    </div>
  )
}

/* ------------------------------------------------------------ supersession */

type Link_ = { older: string; newer: string; notes: string[]; sources: Source[] }

/** Supersession pairs that touch this number, from its own links and from links of other numbers pointing at it. */
export function supersessionPairs(entry: PartEntry): Link_[] {
  const pairs = new Map<string, Link_>()
  const add = (older: string, newer: string, note: string | null, source: Source) => {
    const key = `${older}>${newer}`
    const p = pairs.get(key) ?? { older, newer, notes: [], sources: [] }
    if (note && !p.notes.includes(note)) p.notes.push(note)
    if (!p.sources.some((s) => s.url === source.url)) p.sources.push(source)
    pairs.set(key, p)
  }
  for (const s of entry.supersession) {
    if (s.relation === 'replaces') add(s.number, entry.number, s.note, s.source)
    else add(entry.number, s.number, s.note, s.source)
  }
  for (const { from, link } of reverseSupersession(entry.number)) {
    // `from` replaces this number, or `from` is replaced by it
    if (link.relation === 'replaces') add(entry.number, from.number, link.note, link.source)
    else add(from.number, entry.number, link.note, link.source)
  }
  return [...pairs.values()]
}

function NumberRef({ number, self }: { number: string; self: boolean }) {
  if (self) return <span className="font-mono font-medium text-ink">{number}</span>
  return getPart(number) ? <PartNumberLink number={number} className="align-top" /> : <span className="font-mono font-medium text-ink">{number}</span>
}

export function SupersessionList({ entry, pairs, cite }: { entry: PartEntry; pairs: Link_[]; cite: Citations }) {
  return (
    <ul className="divide-y divide-line border border-line bg-card">
      {pairs.map((p) => {
        const isNewer = p.newer === entry.number
        return (
          <li key={`${p.older}-${p.newer}`} className="grid gap-4 p-5 sm:grid-cols-[minmax(0,15rem)_minmax(0,1fr)] sm:gap-8">
            <div className="flex items-start gap-3">
              <div>
                <span className="eyebrow block text-[0.6rem] text-muted">Older</span>
                <NumberRef number={p.older} self={!isNewer} />
              </div>
              <span aria-hidden className="mt-5 h-px w-8 shrink-0 bg-line-2 sm:w-10" />
              <div>
                <span className="eyebrow block text-[0.6rem] text-accent-2">Newer</span>
                <NumberRef number={p.newer} self={isNewer} />
              </div>
            </div>
            <div>
              <p className="leading-relaxed text-ink">
                {isNewer ? (
                  <>
                    {entry.number} replaces {p.older}.
                  </>
                ) : (
                  <>
                    {entry.number} is replaced by {p.newer}.
                  </>
                )}
                {p.sources.map((s) => (
                  <Cite key={s.url} n={cite.n(s)} />
                ))}
              </p>
              {p.notes.map((n) => (
                <p key={n} className="mt-1 text-sm leading-relaxed text-muted">
                  {n}
                </p>
              ))}
            </div>
          </li>
        )
      })}
    </ul>
  )
}

/* ------------------------------------------------- MEK Global catalogue */

const groupPage = (group: string, slug: string) =>
  group === 'engines'
    ? { label: engineMeta(slug)?.name ?? slug, path: href.engine(slug) }
    : group === 'machines'
      ? { label: `Cat ${machineMeta(slug)?.name.toLowerCase() ?? slug}`, path: href.machine(slug) }
      : { label: categoryMeta(slug)?.name ?? slug, path: href.category(slug) }

export function CatalogueMatches({ entry }: { entry: PartEntry }) {
  return (
    <>
      <div className="relative overflow-x-auto border border-line bg-card">
        <table className="table-spec min-w-[34rem]">
          <caption className="sr-only">Listings of Cat {entry.number} in the MEK Global catalogue</caption>
          <thead>
            <tr>
              <th scope="col">Catalogue name</th>
              <th scope="col">Kind</th>
              <th scope="col">Listed for</th>
              <th scope="col">Catalogue entry</th>
            </tr>
          </thead>
          <tbody>
            {entry.catalogue.map((c, i) => {
              const page = groupPage(c.group, c.slug)
              return (
                <tr key={`${c.source.url}-${i}`}>
                  <th scope="row" className="font-normal text-ink">
                    {c.name}
                    {isLiveHref(page.path) && (
                      <Link href={`${page.path}#part-numbers`} className="link mt-0.5 block text-sm text-muted hover:text-accent-2">
                        Shown on: {page.label}
                      </Link>
                    )}
                  </th>
                  <td>
                    <Tag tone={c.kind === 'Reman' ? 'amber' : 'plain'}>{c.kind === 'Reman' ? 'Cat Reman' : 'New'}</Tag>
                  </td>
                  <td className="text-ink-2">{c.fits || '—'}</td>
                  <td>
                    <a href={c.source.url} target="_blank" rel="noopener" className="link inline-flex items-center gap-1 whitespace-nowrap">
                      {c.source.publisher}
                      <External size={12} className="text-muted" />
                    </a>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-sm leading-relaxed text-muted">
        MEK Global is the group MEK Parts belongs to. A catalogue listing shows that the number is traded. Fitment for a specific machine still
        depends on the sources above and on the serial number.
      </p>
    </>
  )
}

/* ------------------------------------------------------------ related parts */

export function RelatedParts({ items }: { items: PartEntry[] }) {
  return (
    <ul className="cellgrid grid sm:grid-cols-2 xl:grid-cols-3">
      {items.map((p) => (
        <li key={p.number} className="flex flex-col gap-2 bg-card px-4 py-4">
          <PartNumberLink number={p.number} />
          <span className="text-sm leading-snug text-ink">{p.name}</span>
          {p.position.toLowerCase() !== p.name.toLowerCase() && <span className="-mt-1 text-xs text-muted">{p.position}</span>}
        </li>
      ))}
    </ul>
  )
}

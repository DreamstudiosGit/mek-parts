import Link from 'next/link'
import { compactNumber, kbHref, type PartEntry } from '@/lib/content/kb'
import { categoryMeta, engineMeta, href, machineMeta } from '@/lib/content/load'
import { PART_CATEGORIES } from '@/lib/content/taxonomy'
import { isLiveHref } from '@/lib/routes'
import type { PartGroup, PartNumber } from '@/lib/verified'
import { cx } from '../ui'
import { DemandTag, PartNumberLink, Tag } from './shared'
import { entryModels } from './part-text'

/** Lower-cased search text for a row (the lookup matches every query token against it). */
const searchText = (parts: (string | null | undefined)[]) =>
  parts
    .filter(Boolean)
    .join(' ')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[®™]/g, '')
    .replace(/\s+/g, ' ')

/*
 * Responsive table: a real table from sm up; below that each row becomes a two-column block
 * (number + basis on top, the rest below). Header cells stay in the DOM for assistive tech.
 */
const T = {
  table: 'table-spec max-sm:block',
  thead: 'max-sm:sr-only',
  tbody: 'max-sm:block',
  tr: 'max-sm:grid max-sm:grid-cols-[minmax(0,1fr)_auto] max-sm:gap-x-4 max-sm:gap-y-1.5 max-sm:border-b max-sm:border-line max-sm:px-4 max-sm:py-3.5 max-sm:last:border-b-0',
  cell: 'max-sm:border-0 max-sm:p-0',
  wide: 'max-sm:col-span-2',
  corner: 'max-sm:col-start-2 max-sm:row-start-1 max-sm:self-start',
}

export type RegisterGroup = { slug: string; name: string; entries: PartEntry[] }

/** Register entries grouped by part category, categories in taxonomy order. */
export function groupByCategory(entries: PartEntry[]): RegisterGroup[] {
  const order = new Map<string, number>(PART_CATEGORIES.map((c, i) => [c.slug, i]))
  const map = new Map<string, PartEntry[]>()
  for (const e of entries) map.set(e.category, [...(map.get(e.category) ?? []), e])
  return [...map.entries()]
    .sort((a, b) => (order.get(a[0]) ?? 999) - (order.get(b[0]) ?? 999))
    .map(([slug, list]) => ({ slug, name: categoryMeta(slug)?.name ?? slug, entries: list }))
}

function ModelLinks({ entry }: { entry: PartEntry }) {
  const models = entryModels(entry)
  return (
    <ul className="flex flex-wrap gap-x-3 gap-y-1">
      {models.map((m) => {
        const path = kbHref.model(m)
        return (
          <li key={m.slug} className="font-mono text-sm whitespace-nowrap">
            {isLiveHref(path) ? (
              <Link href={path} className="link text-ink hover:text-accent-2">
                Cat {m.designation}
              </Link>
            ) : (
              <span className="text-ink">Cat {m.designation}</span>
            )}
          </li>
        )
      })}
    </ul>
  )
}

/** One table per part category. Rows carry data attributes for the client-side lookup. */
export function PartRegister({ groups }: { groups: RegisterGroup[] }) {
  return (
    <div className="space-y-14">
      {groups.map((g) => {
        const catPath = href.category(g.slug)
        const headingId = `register-${g.slug}`
        return (
          <section key={g.slug} data-group aria-labelledby={headingId} className="scroll-mt-28">
            <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-b border-ink pb-3">
              <h3 id={headingId} className="font-display text-2xl leading-tight font-bold text-ink">
                {isLiveHref(catPath) ? (
                  <Link href={catPath} className="hover:text-accent-2">
                    {g.name}
                  </Link>
                ) : (
                  g.name
                )}
              </h3>
              <p className="font-mono text-xs tracking-wide text-muted">
                {g.entries.length} {g.entries.length === 1 ? 'number' : 'numbers'}
              </p>
            </div>
            <div className="relative overflow-x-auto border-x border-b border-line bg-card">
              <table className={T.table}>
                <caption className="sr-only">Cat part numbers in the category {g.name}, with the model generations they are documented for</caption>
                <thead className={T.thead}>
                  <tr>
                    <th scope="col" className="w-[9.5rem]">
                      Cat part number
                    </th>
                    <th scope="col">Part</th>
                    <th scope="col">Documented for</th>
                    <th scope="col" className="w-[8.5rem]">
                      Basis
                    </th>
                  </tr>
                </thead>
                <tbody className={T.tbody}>
                  {g.entries.map((e) => {
                    const models = entryModels(e)
                    return (
                      <tr
                        key={e.number}
                        data-row
                        data-num={e.compact}
                        data-cat={e.category}
                        data-basis={e.demand}
                        data-q={searchText([
                          e.number,
                          e.compact,
                          e.name,
                          e.position,
                          g.name,
                          ...models.flatMap((m) => [m.designation, m.designation.replace(/\s+/g, ''), m.fullName, ...m.aliases]),
                          ...e.fitments.flatMap((f) => f.part.prefixes),
                        ])}
                        className={T.tr}
                      >
                        <th scope="row" className={cx(T.cell, 'font-normal')}>
                          <PartNumberLink number={e.number} />
                        </th>
                        <td className={cx(T.cell, T.wide, 'text-ink')}>
                          {e.name}
                          {e.position.toLowerCase() !== e.name.toLowerCase() && <span className="mt-0.5 block text-sm text-muted max-sm:hidden">{e.position}</span>}
                        </td>
                        <td className={cx(T.cell, T.wide)}>
                          <ModelLinks entry={e} />
                        </td>
                        <td className={cx(T.cell, T.corner)}>
                          <DemandTag demand={e.demand} />
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </section>
        )
      })}
    </div>
  )
}

/* ------------------------------------------------------- catalogue-only numbers */

type CatalogueListing = PartNumber & { group: PartGroup; slug: string }
export type CatalogueRow = { number: string; name: string; reman: boolean; fits: string[]; pages: { label: string; path: string }[]; category: string }

const GROUP_PAGE: Record<PartGroup, (slug: string) => { label: string; path: string }> = {
  engines: (s) => ({ label: engineMeta(s)?.name ?? s, path: `${href.engine(s)}#part-numbers` }),
  machines: (s) => ({ label: `Cat ${machineMeta(s)?.name.toLowerCase() ?? s}`, path: `${href.machine(s)}#part-numbers` }),
  categories: (s) => ({ label: categoryMeta(s)?.name ?? s, path: `${href.category(s)}#part-numbers` }),
}

/** Numbers listed in the MEK Global catalogue that have no documented fitment in the reference, one row per number. */
export function catalogueRows(listings: CatalogueListing[], documented: Set<string>): CatalogueRow[] {
  const map = new Map<string, CatalogueRow>()
  for (const l of listings) {
    if (documented.has(l.number)) continue
    const row = map.get(l.number) ?? { number: l.number, name: l.name, reman: false, fits: [], pages: [], category: '' }
    if (l.kind === 'Reman') row.reman = true
    if (l.fits && !row.fits.includes(l.fits)) row.fits.push(l.fits)
    const page = GROUP_PAGE[l.group](l.slug)
    if (isLiveHref(page.path) && !row.pages.some((p) => p.path === page.path)) row.pages.push(page)
    if (l.group === 'categories' && !row.category) row.category = l.slug
    map.set(l.number, row)
  }
  return [...map.values()].sort((a, b) => a.number.localeCompare(b.number, 'en', { numeric: true }))
}

export function CatalogueRegister({ rows }: { rows: CatalogueRow[] }) {
  return (
    <div className="relative overflow-x-auto border border-line bg-card">
      <table className={T.table}>
        <caption className="sr-only">Further Cat part numbers from the MEK Global catalogue, without a documented fitment in the reference</caption>
        <thead className={T.thead}>
          <tr>
            <th scope="col" className="w-[9.5rem]">
              Cat part number
            </th>
            <th scope="col">Part</th>
            <th scope="col">Listed for</th>
            <th scope="col">On this site</th>
          </tr>
        </thead>
        <tbody className={T.tbody}>
          {rows.map((r) => (
            <tr
              key={r.number}
              data-row
              data-num={compactNumber(r.number)}
              data-cat={r.category}
              data-basis="catalogue"
              data-q={searchText([r.number, compactNumber(r.number), r.name, r.reman ? 'reman' : null, ...r.fits, ...r.pages.map((p) => p.label)])}
              className={T.tr}
            >
              <th scope="row" className={cx(T.cell, 'font-normal whitespace-nowrap')}>
                <span className="block font-mono font-medium text-ink">{r.number}</span>
                <span className="block font-mono text-xs text-muted">{compactNumber(r.number)}</span>
              </th>
              <td className={cx(T.cell, T.wide, 'text-ink')}>
                {r.name}
                {r.reman && <Tag className="ml-2 align-middle">Cat Reman</Tag>}
              </td>
              <td className={cx(T.cell, T.wide, 'text-ink-2')}>
                <span aria-hidden className="eyebrow mr-2 text-[0.62rem] text-muted sm:hidden">
                  Listed for
                </span>
                {r.fits.length ? r.fits.join(', ') : '—'}
              </td>
              <td className={cx(T.cell, T.wide)}>
                {r.pages.length ? (
                  <ul className="space-y-0.5">
                    {r.pages.map((p) => (
                      <li key={p.path}>
                        <Link href={p.path} className="link text-sm text-ink-2 hover:text-accent-2">
                          {p.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <span className="text-muted">—</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

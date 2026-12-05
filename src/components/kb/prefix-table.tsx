import Link from 'next/link'
import { Cite, type Citations } from '@/components/content-blocks'
import { kbHref, productionLabel, type PrefixEntry } from '@/lib/content/kb'
import type { Family, Model } from '@/lib/content/kb-schema'
import { isLiveHref } from '@/lib/routes'
import { cx } from '../ui'
import { PrefixChip } from './shared'

function ModelLink({ model, className }: { model: Model; className?: string }) {
  const path = kbHref.model(model)
  return isLiveHref(path) ? (
    <Link href={path} className={cx('link font-mono font-medium text-ink hover:text-accent-2', className)}>
      Cat {model.designation}
    </Link>
  ) : (
    <span className={cx('font-mono font-medium text-ink', className)}>Cat {model.designation}</span>
  )
}

/* stacked rows with inline labels below sm, a real table above */
const cell =
  'max-sm:block max-sm:border-0 max-sm:px-0 max-sm:py-1 max-sm:before:mr-2 max-sm:before:font-mono max-sm:before:text-[0.62rem] max-sm:before:tracking-[0.12em] max-sm:before:text-muted max-sm:before:uppercase max-sm:before:content-[attr(data-label)]'

/** Every documented prefix, A–Z. Rows carry data-prefix for the client-side lookup. */
export function PrefixTable({ entries, cite }: { entries: PrefixEntry[]; cite: Citations }) {
  return (
    <div data-group className="relative overflow-x-auto border border-line bg-card">
      <table className="table-spec max-sm:block">
        <caption className="sr-only">Cat serial number prefixes A to Z, with the model generation, variant and engine a source names for each</caption>
        <thead className="max-sm:sr-only">
          <tr>
            <th scope="col" className="w-[6.5rem]">
              Prefix
            </th>
            <th scope="col">Model generation</th>
            <th scope="col">Variant</th>
            <th scope="col">Engine</th>
            <th scope="col">Note</th>
            <th scope="col">Source</th>
          </tr>
        </thead>
        <tbody className="max-sm:block">
          {entries.map((e, i) => (
            <tr
              key={`${e.prefix}-${e.model.slug}-${i}`}
              data-row
              data-prefix={e.prefix}
              className="max-sm:grid max-sm:grid-cols-[auto_minmax(0,1fr)] max-sm:gap-x-4 max-sm:border-b max-sm:border-line max-sm:px-4 max-sm:py-3.5 max-sm:last:border-b-0"
            >
              <th scope="row" className="max-sm:row-span-5 max-sm:border-0 max-sm:p-0">
                <PrefixChip prefix={e.prefix} />
              </th>
              <td className="whitespace-nowrap max-sm:border-0 max-sm:p-0 max-sm:pb-1">
                <ModelLink model={e.model} />
                <span className="mt-0.5 block font-mono text-xs text-muted">{productionLabel(e.model)}</span>
              </td>
              <td data-label="Variant" className={cx('text-ink', cell)}>
                {e.appliesTo}
              </td>
              <td data-label="Engine" className={cx('text-ink-2', cell)}>
                {e.engine ?? <span className="text-muted">—</span>}
              </td>
              <td data-label="Note" className={cx('text-sm text-ink-2', cell, !e.note && 'max-sm:hidden')}>
                {e.note ?? <span className="text-muted">—</span>}
              </td>
              <td data-label="Source" className={cx('text-sm whitespace-nowrap text-ink-2', cell)}>
                {e.source.publisher}
                <Cite n={cite.n(e.source)} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/** Secondary view: prefixes by model family and generation, as anchor-linked sections. */
export function PrefixesByFamily({ entries }: { entries: PrefixEntry[] }) {
  const families = new Map<string, { family: Family; models: Map<string, { model: Model; items: PrefixEntry[] }> }>()
  for (const e of entries) {
    const f = families.get(e.family.slug) ?? { family: e.family, models: new Map() }
    const m = f.models.get(e.model.slug) ?? { model: e.model, items: [] }
    m.items.push(e)
    f.models.set(e.model.slug, m)
    families.set(e.family.slug, f)
  }
  const list = [...families.values()]
  for (const f of list) f.models = new Map([...f.models.entries()].sort((a, b) => a[1].model.order - b[1].model.order))

  return (
    <div>
      <nav aria-label="Model families" className="flex flex-wrap gap-2">
        {list.map(({ family }) => (
          <a key={family.slug} href={`#family-${family.slug}`} className="border border-line-2 bg-card px-3 py-1.5 font-mono text-xs tracking-wide text-ink-2 hover:border-ink hover:text-ink">
            {family.name}
          </a>
        ))}
      </nav>
      <div className="mt-10 space-y-12">
        {list.map(({ family, models }) => {
          const path = kbHref.family(family)
          return (
            <section key={family.slug} id={`family-${family.slug}`} aria-labelledby={`family-${family.slug}-title`} className="scroll-mt-28">
              <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-b border-ink pb-3">
                <h3 id={`family-${family.slug}-title`} className="font-display text-2xl leading-tight font-bold text-ink">
                  {isLiveHref(path) ? (
                    <Link href={path} className="hover:text-accent-2">
                      {family.name}
                    </Link>
                  ) : (
                    family.name
                  )}
                </h3>
                <p className="text-sm text-muted">{family.sizeClass}</p>
              </div>
              <dl className="divide-y divide-line border-x border-b border-line bg-card">
                {[...models.values()].map(({ model, items }) => (
                  <div key={model.slug} className="grid gap-2 px-4 py-4 sm:grid-cols-[13rem_minmax(0,1fr)] sm:gap-6 sm:px-5">
                    <dt>
                      <ModelLink model={model} />
                      <span className="mt-0.5 block font-mono text-xs text-muted">{productionLabel(model)}</span>
                    </dt>
                    <dd>
                      <ul className="flex flex-wrap gap-x-5 gap-y-2">
                        {items.map((e, i) => (
                          <li key={`${e.prefix}-${i}`} className="flex items-center gap-2">
                            <PrefixChip prefix={e.prefix} />
                            <span className="text-sm text-ink-2">{e.appliesTo}</span>
                          </li>
                        ))}
                      </ul>
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          )
        })}
      </div>
    </div>
  )
}

/** Header aside: where the prefix sits in a 17-character PIN, drawn as a schematic (no real number). */
export function PrefixDiagram() {
  const cells = Array.from({ length: 17 }, (_, i) => i)
  return (
    <figure className="border border-white/15 bg-white/[0.03] p-5 backdrop-blur-sm sm:p-6">
      <p className="eyebrow text-fog">Schematic · 17-character PIN</p>
      <div className="mt-5 grid grid-cols-[repeat(17,minmax(0,1fr))]" aria-hidden>
        {cells.map((i) => {
          const prefix = i >= 9 && i < 12
          const seq = i >= 12
          return (
            <span
              key={i}
              className={cx(
                'flex aspect-[3/4] items-center justify-center border font-mono text-[0.7rem] sm:text-sm',
                i > 0 && '-ml-px',
                prefix ? 'relative z-10 border-accent-bright bg-accent-bright/15 text-accent-bright' : 'border-white/20 text-white/70',
              )}
            >
              {prefix ? 'X' : seq ? '0' : '·'}
            </span>
          )
        })}
      </div>
      <div className="mt-2 grid grid-cols-[repeat(17,minmax(0,1fr))] font-mono text-[0.55rem] text-fog sm:text-[0.6rem]" aria-hidden>
        <span className="col-span-9">1</span>
        <span className="col-span-3 text-accent-bright">10–12</span>
        <span className="col-span-5 text-right">17</span>
      </div>
      <div className="mt-3 grid grid-cols-[repeat(17,minmax(0,1fr))]" aria-hidden>
        <span className="col-span-8 col-start-10 h-2 border-x border-b border-white/40" />
      </div>
      <figcaption className="mt-4 space-y-1.5 text-sm leading-relaxed text-fog">
        <span className="block">
          <span className="text-white">Serial number:</span> the last eight characters of the PIN.
        </span>
        <span className="block">
          <span className="text-accent-bright">Prefix:</span> the first three characters of the serial number, The five digits after it
          are the sequence ID.
        </span>
        <span className="block">Most machines built in 2001 and earlier carry an 8-character PIN, which is the serial number itself.</span>
      </figcaption>
    </figure>
  )
}

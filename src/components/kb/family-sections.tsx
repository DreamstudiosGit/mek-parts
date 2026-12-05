import Link from 'next/link'
import { Cite, type Citations } from '@/components/content-blocks'
import type { Model, ModelPart } from '@/lib/content/kb-schema'
import { kbHref, productionLabel } from '@/lib/content/kb'
import { Empty, ScrollBox } from './model-bits'
import { PartNumberLink, PrefixChip } from './shared'

/* ------------------------------------------------------------ generations */

/** One row per generation: years, engine, the first changes, link to the generation page. */
export function FamilyGenerations({ models }: { models: Model[] }) {
  return (
    <ol className="cellgrid grid sm:grid-cols-2">
      {models.map((m, i) => {
        const path = kbHref.model(m)
        return (
          <li key={m.slug} className="flex flex-col bg-card p-5 sm:p-6">
            <p className="flex items-baseline gap-3">
              <span className="font-mono text-xs text-accent">{String(i + 1).padStart(2, '0')}</span>
              <span className="eyebrow text-muted">{m.generation}</span>
            </p>
            <h3 className="mt-2 font-display text-xl leading-tight font-bold text-ink">
              <Link href={path} className="hover:text-accent-2">
                Cat {m.designation}
              </Link>
            </h3>
            <dl className="mt-4 grid grid-cols-[6.5rem_minmax(0,1fr)] gap-x-3 gap-y-1.5 text-sm">
              <dt className="font-mono text-[0.7rem] tracking-wide text-muted uppercase">Production</dt>
              <dd className="font-mono text-ink">{productionLabel(m)}</dd>
              <dt className="font-mono text-[0.7rem] tracking-wide text-muted uppercase">Engine</dt>
              <dd className="text-ink-2">{[...new Set(m.engines.map((e) => e.name))].join(' / ')}</dd>
            </dl>
            {m.changes.length > 0 && (
              <ul className="mt-4 space-y-1 border-t border-line pt-3 text-sm text-ink-2">
                {m.changes.slice(0, 2).map((c) => (
                  <li key={c.title} className="flex gap-2">
                    <span aria-hidden="true" className="text-accent">
                      —
                    </span>
                    <span>{c.title}</span>
                  </li>
                ))}
              </ul>
            )}
            <p className="mt-auto pt-5">
              <Link href={path} className="text-sm font-semibold text-accent hover:underline">
                Specifications, serial number prefixes and parts
                <span className="sr-only"> of the Cat {m.designation}</span> <span aria-hidden="true">→</span>
              </Link>
            </p>
          </li>
        )
      })}
    </ol>
  )
}

/* ------------------------------------------------------------ parts matrix */

export function FamilyPartsMatrix({
  familyName,
  models,
  rows,
}: {
  familyName: string
  models: Model[]
  rows: { position: string; cells: { model: Model; parts: ModelPart[] }[] }[]
}) {
  // only generations with at least one documented number get a column; the others are named below
  const withParts = new Set(models.filter((m) => m.parts.length > 0).map((m) => m.slug))
  const without = models.filter((m) => !withParts.has(m.slug))
  models = models.filter((m) => withParts.has(m.slug))
  rows = rows.map((r) => ({
    ...r,
    cells: r.cells.filter((c) => withParts.has(c.model.slug)),
  }))
  return (
    <>
      <ScrollBox label={`Service parts across ${familyName} generations, scrollable`}>
        <table className="table-spec" style={{ minWidth: `${9 + models.length * 8.5}rem` }}>
          <caption className="sr-only">Genuine Cat part numbers by service position and {familyName} generation, oldest generation first</caption>
          <thead>
            <tr>
              <th scope="col" className="sticky left-0 z-10 border-r border-line-2">
                Service position
              </th>
              {models.map((m) => (
                <th key={m.slug} scope="col">
                  <Link
                    href={kbHref.model(m)}
                    className="link font-mono text-sm font-semibold tracking-normal text-ink normal-case hover:text-accent-2"
                  >
                    {m.designation}
                  </Link>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.position}>
                <th
                  scope="row"
                  className="sticky left-0 z-10 w-36 min-w-[8.5rem] border-r border-line bg-card font-medium text-ink sm:w-48 sm:min-w-[11rem]"
                >
                  {r.position}
                </th>
                {r.cells.map((c) => (
                  <td key={c.model.slug} className="min-w-[8.5rem]">
                    {c.parts.length ? (
                      <ul className="space-y-2">
                        {[...new Map(c.parts.map((p) => [p.number, p])).values()].map((p) => (
                          <li key={p.number}>
                            <PartNumberLink number={p.number} />
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <Empty />
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </ScrollBox>
      {without.length > 0 && (
        <p className="mt-3 text-sm leading-relaxed text-muted">
          No part number has been verified against a Caterpillar or Cat-dealer source yet for{' '}
          {without.map((m, i) => (
            <span key={m.slug}>
              {i > 0 && (i === without.length - 1 ? ' and ' : ', ')}
              <Link href={kbHref.model(m)} className="link font-mono text-ink-2">
                {m.designation}
              </Link>
            </span>
          ))}
          , so {without.length === 1 ? 'this generation has' : 'these generations have'} no column.
        </p>
      )}
    </>
  )
}

/* ---------------------------------------------------------- serial prefixes */

export function FamilyPrefixes({ familyName, models, cite }: { familyName: string; models: Model[]; cite: Citations }) {
  const rows = models.flatMap((m) => m.serialPrefixes.map((p) => ({ m, p })))
  return (
    <ScrollBox label={`Serial number prefixes of the ${familyName}, scrollable`}>
      <table className="table-spec min-w-[38rem]">
        <caption className="sr-only">Documented serial number prefixes of all {familyName} generations, oldest generation first</caption>
        <thead>
          <tr>
            <th scope="col">Prefix</th>
            <th scope="col">Generation</th>
            <th scope="col">Variant</th>
            <th scope="col">Engine</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ m, p }, i) => (
            <tr key={`${m.slug}-${p.prefix}-${i}`}>
              <th scope="row" className="whitespace-nowrap">
                <PrefixChip prefix={p.prefix} />
              </th>
              <td className="whitespace-nowrap">
                <Link href={kbHref.model(m)} className="link font-mono text-ink">
                  {m.designation}
                </Link>
              </td>
              <td className="text-ink-2">
                {p.appliesTo}
                {p.note && <span className="mt-0.5 block text-xs text-muted">{p.note}</span>}
              </td>
              <td className="text-ink-2">
                {p.engine ?? <Empty />}
                <Cite n={cite.n(p.source)} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </ScrollBox>
  )
}

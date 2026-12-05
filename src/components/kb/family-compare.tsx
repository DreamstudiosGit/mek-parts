import Link from 'next/link'
import type { ReactNode } from 'react'
import { Cite, type Citations } from '@/components/content-blocks'
import type { KEY_FIGURES, Model } from '@/lib/content/kb-schema'
import { keyFigure, kbHref, productionLabel } from '@/lib/content/kb'
import { exists, href } from '@/lib/content/load'
import type { Source } from '@/lib/content/schema'
import { Cites, Empty, ScrollBox } from './model-bits'

type Figure = (typeof KEY_FIGURES)[number]

/** Every source the comparison table cites, in render order (for the page's citation registry). */
export function compareSources(models: Model[], figures: readonly Figure[]): Source[] {
  return [
    ...models.flatMap((m) => m.production.sources),
    ...models.flatMap((m) => m.engines.map((e) => e.source)),
    ...figures.flatMap((f) => models.flatMap((m) => keyFigure(m, f.key)?.source ?? [])),
  ]
}

const letter = (i: number) => String.fromCharCode(97 + (i % 26)) + (i >= 26 ? String(Math.floor(i / 26)) : '')

/**
 * Generations side by side: one column per generation (oldest → newest), sticky row labels,
 * a thin proportional bar under each key figure so the trend reads at a glance.
 */
export function FamilyCompare({
  familyName,
  models,
  figures,
  cite,
}: {
  familyName: string
  models: Model[]
  figures: readonly Figure[]
  cite: Citations
}) {
  // configuration notes ("320D L, reach boom …") become lettered footnotes, shared where identical
  const notes: string[] = []
  const noteFor = (text: string | null) => {
    if (!text) return null
    let i = notes.indexOf(text)
    if (i === -1) i = notes.push(text) - 1
    return letter(i)
  }

  const row = (label: ReactNode, cell: (m: Model) => ReactNode, key: string) => (
    <tr key={key}>
      <th
        scope="row"
        className="sticky left-0 z-10 w-28 min-w-[7rem] border-r border-line bg-card font-mono text-xs font-medium tracking-wide text-muted uppercase sm:w-44 sm:min-w-[9.5rem]"
      >
        {label}
      </th>
      {models.map((m) => (
        <td key={m.slug} className="min-w-[8.5rem] sm:min-w-[9.5rem]">
          {cell(m)}
        </td>
      ))}
    </tr>
  )

  const rows: ReactNode[] = [
    row(
      'Production',
      (m) =>
        m.production.from || m.production.to ? (
          <span className="font-mono text-ink">
            {productionLabel(m)}
            <Cites sources={m.production.sources} cite={cite} />
          </span>
        ) : (
          <Empty />
        ),
      'production',
    ),
    row(
      'Engine',
      (m) => (
        <ul className="space-y-1">
          {m.engines
            .filter((e, i, all) => all.findIndex((x) => x.name === e.name) === i)
            .map((e, i) => (
              <li key={i} className="text-ink">
                {e.engineSlug && exists.engine(e.engineSlug) ? (
                  <Link href={href.engine(e.engineSlug)} className="link">
                    {e.name}
                  </Link>
                ) : (
                  e.name
                )}
                <Cite n={cite.n(e.source)} />
              </li>
            ))}
        </ul>
      ),
      'engine',
    ),
    row(
      'Emission standard',
      (m) => {
        const list = [...new Set(m.engines.map((e) => e.emissions).filter((x): x is string => Boolean(x)))]
        return list.length ? (
          <ul className="space-y-1 text-ink-2">
            {list.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        ) : (
          <Empty />
        )
      },
      'emissions',
    ),
  ]

  for (const f of figures) {
    const max = Math.max(...models.map((m) => keyFigure(m, f.key)?.si ?? 0))
    rows.push(
      row(
        f.label,
        (m) => {
          const k = keyFigure(m, f.key)
          if (!k) return <Empty />
          const mark = noteFor(k.appliesTo)
          return (
            <>
              <span className="text-ink">
                {k.value}
                {mark && (
                  <sup className="ml-0.5 font-mono text-[0.68em]">
                    <a
                      href={`#config-note-${mark}`}
                      className="text-muted hover:underline"
                      title={k.appliesTo ?? undefined}
                      aria-label={`Configuration note ${mark}`}
                    >
                      {mark}
                    </a>
                  </sup>
                )}
                <Cite n={cite.n(k.source)} />
              </span>
              {max > 0 && (
                <span aria-hidden="true" className="mt-2 block h-1 w-full bg-line">
                  <span className="block h-full bg-navy" style={{ width: `${Math.max(2, (k.si / max) * 100)}%` }} />
                </span>
              )}
            </>
          )
        },
        f.key,
      ),
    )
  }

  rows.push(
    row(
      'Serial number prefixes documented',
      (m) => (
        <span className="font-mono text-ink">
          {m.serialPrefixes.length ? new Set(m.serialPrefixes.map((p) => p.prefix)).size : <Empty label="None documented" />}
        </span>
      ),
      'prefixes',
    ),
    row(
      'Part numbers documented',
      (m) => (
        <span className="font-mono text-ink">{m.parts.length ? new Set(m.parts.map((p) => p.number)).size : <Empty label="None documented" />}</span>
      ),
      'parts',
    ),
  )

  return (
    <>
      <ScrollBox label={`${familyName} generations compared, scrollable`}>
        <table className="table-spec" style={{ minWidth: `${7 + models.length * 8.5}rem` }}>
          <caption className="sr-only">
            {familyName} generations compared, oldest first: production years, engines, emission standards, key figures and documented serial number
            prefixes and part numbers
          </caption>
          <thead>
            <tr>
              <th scope="col" className="sticky left-0 z-10 border-r border-line-2">
                Generation
              </th>
              {models.map((m) => (
                <th key={m.slug} scope="col" className="align-bottom">
                  <Link href={kbHref.model(m)} className="group block normal-case tracking-normal">
                    <span className="link block font-mono text-sm font-semibold text-ink group-hover:text-accent-2">{m.designation}</span>
                    <span className="mt-0.5 block font-sans text-xs text-muted">{m.generation}</span>
                  </Link>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>{rows}</tbody>
        </table>
      </ScrollBox>
      <p className="mt-3 text-sm text-muted">
        Figures as printed by the cited source; the bars compare each figure with the highest value in its row. A dash means no source was found, not
        that the value is zero.
      </p>
      {notes.length > 0 && (
        <details className="group mt-4 border border-line bg-card">
          <summary className="flex cursor-pointer list-none items-baseline justify-between gap-4 px-4 py-3 [&::-webkit-details-marker]:hidden">
            <span className="font-semibold text-ink">Machine configuration behind each figure</span>
            <span className="shrink-0 font-mono text-xs whitespace-nowrap text-muted">
              {notes.length} {notes.length === 1 ? 'note' : 'notes'}{' '}
              <span aria-hidden="true" className="ml-1 inline-block transition-transform group-open:rotate-45">
                +
              </span>
            </span>
          </summary>
          <ol className="grid gap-x-8 gap-y-1.5 border-t border-line px-4 py-4 text-sm text-muted lg:grid-cols-2">
            {notes.map((n, i) => (
              <li key={n} id={`config-note-${letter(i)}`} className="grid scroll-mt-28 grid-cols-[1.75rem_minmax(0,1fr)]">
                <span className="font-mono text-xs">{letter(i)}</span>
                <span>{n}</span>
              </li>
            ))}
          </ol>
        </details>
      )}
    </>
  )
}

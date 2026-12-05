import Link from 'next/link'
import { Cite, type Citations } from '@/components/content-blocks'
import type { Model } from '@/lib/content/kb-schema'
import { getPart, kbHref, partsByCategory } from '@/lib/content/kb'
import { exists, href } from '@/lib/content/load'
import { quoteHref } from '@/lib/quote'
import { Empty, ScrollBox } from './model-bits'
import { DemandTag, PartNumberLink, PrefixChip, ROLE } from './shared'

/** Documented genuine Cat part numbers of one generation, one table per part category. */
export function ModelParts({ model: m, cite }: { model: Model; cite: Citations }) {
  const groups = partsByCategory(m)
  return (
    <div className="space-y-10">
      {groups.map((g) => {
        const headingId = `parts-${g.category}`
        return (
          <section key={g.category} aria-labelledby={headingId}>
            <div className="mb-3 flex items-baseline justify-between gap-4">
              <h3 id={headingId} className="font-display text-xl font-bold text-ink">
                {exists.category(g.category) ? (
                  <Link href={href.category(g.category)} className="link hover:text-accent-2">
                    {g.name}
                  </Link>
                ) : (
                  g.name
                )}
              </h3>
              <p className="font-mono text-xs tracking-wide text-muted">
                {g.parts.length} {g.parts.length === 1 ? 'entry' : 'entries'}
              </p>
            </div>
            <ScrollBox label={`${g.name} part numbers for the Cat ${m.designation}, scrollable`}>
              <table className="table-spec min-w-[60rem]">
                <caption className="sr-only">
                  {g.name}: genuine Cat part numbers documented for the Cat {m.designation}, with scope, interval, demand basis and source
                </caption>
                <thead>
                  <tr>
                    <th scope="col">Cat part number</th>
                    <th scope="col">Part</th>
                    <th scope="col">Confirmed for</th>
                    <th scope="col">Interval / qty</th>
                    <th scope="col">Basis</th>
                    <th scope="col">Source</th>
                    <th scope="col">
                      <span className="sr-only">Quote</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {g.parts.map((p, i) => (
                    <tr key={`${p.number}-${i}`}>
                      <th scope="row" className="font-normal">
                        <PartNumberLink number={p.number} />
                      </th>
                      <td className="min-w-[11rem]">
                        <span className="font-medium text-ink">{p.name}</span>
                        {p.position.toLowerCase() !== p.name.toLowerCase() && (
                          <span className="mt-0.5 block text-xs text-muted">{p.position}</span>
                        )}
                        {p.supersession.map((s) => (
                          <span key={`${s.relation}-${s.number}`} className="mt-1 block text-xs text-ink-2">
                            {s.relation === 'replaces' ? 'Replaces ' : 'Replaced by '}
                            {getPart(s.number) ? (
                              <Link href={kbHref.part(s.number)} className="link font-mono">
                                {s.number}
                              </Link>
                            ) : (
                              <span className="font-mono">{s.number}</span>
                            )}
                            <Cite n={cite.n(s.source)} />
                          </span>
                        ))}
                        {p.note && <span className="mt-1 block text-xs leading-snug text-muted">{p.note}</span>}
                      </td>
                      <td className="min-w-[13rem] text-sm text-ink-2">
                        {p.scope}
                        {p.prefixes.length > 0 && (
                          <span className="mt-1.5 flex flex-wrap gap-1">
                            {p.prefixes.map((x) => (
                              <PrefixChip key={x} prefix={x} />
                            ))}
                          </span>
                        )}
                      </td>
                      <td className="text-sm text-ink-2">
                        {p.interval || p.quantity ? (
                          <>
                            {p.interval && <span className="block">{p.interval}</span>}
                            {p.quantity && <span className="mt-0.5 block font-mono text-xs text-muted">Qty {p.quantity}</span>}
                          </>
                        ) : (
                          <Empty label="Not stated in the source" />
                        )}
                      </td>
                      <td className="whitespace-nowrap">
                        <DemandTag demand={p.demand} />
                        <span className="mt-1 block text-xs text-muted">{ROLE[p.role]}</span>
                      </td>
                      <td>
                        <Cite n={cite.n(p.source)} />
                      </td>
                      <td className="text-right whitespace-nowrap">
                        <Link
                          href={quoteHref({ parts: p.number, machine: m.machineType, model: m.designation })}
                          className="text-sm font-semibold text-accent hover:underline"
                        >
                          Quote<span className="sr-only"> Cat {p.number}</span> <span aria-hidden="true">→</span>
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </ScrollBox>
          </section>
        )
      })}
    </div>
  )
}

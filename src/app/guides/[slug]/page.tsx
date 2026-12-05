import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Breadcrumbs, FaqList } from '@/components/content-blocks'
import { CtaBand, SideCta } from '@/components/cta'
import { LinkGrid } from '@/components/detail'
import { Check, External } from '@/components/icons'
import { JsonLd } from '@/components/json-ld'
import { Prose } from '@/components/prose'
import { SourcesDisclosure } from '@/components/sources-disclosure'
import { Container, Section } from '@/components/ui'
import { categoryMeta, engineMeta, getGuide, getGuides, href, industryMeta, machineMeta } from '@/lib/content/load'
import { articleLd, graph, pageMetadata } from '@/lib/seo'

export const dynamicParams = false
export const generateStaticParams = () => getGuides().map((g) => ({ slug: g.slug }))

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const g = getGuide((await params).slug)
  if (!g) return {}
  return pageMetadata({ title: g.seo.title, description: g.seo.description, path: href.guide(g.slug), type: 'article' })
}

const anchor = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

const fmt = (d: string) => new Date(`${d}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })

export default async function GuidePage({ params }: Props) {
  const g = getGuide((await params).slug)
  if (!g) notFound()
  const path = href.guide(g.slug)
  const related = [
    ...g.related.engines.map((e) => ({ href: href.engine(e), label: engineMeta(e)?.name ?? e, meta: 'Engine' })),
    ...g.related.partCategories.map((c) => ({ href: href.category(c), label: categoryMeta(c)?.name ?? c, meta: 'Parts' })),
    ...g.related.machineTypes.map((m) => ({ href: href.machine(m), label: machineMeta(m)?.name ?? m, meta: 'Machine parts' })),
    ...g.related.industries.map((i) => ({ href: href.industry(i), label: industryMeta(i)?.name ?? i, meta: 'Industry' })),
  ]

  return (
    <>
      <Breadcrumbs items={[{ name: 'Guides', path: '/guides/' }, { name: g.title, path }]} />
      <article>
        <header className="bg-blueprint text-white">
          <Container className="max-w-5xl py-14 sm:py-16">
            <div className="stagger">
              <p className="eyebrow text-fog">
                Guide · {g.readingMinutes} min read · Updated <time dateTime={g.dateModified}>{fmt(g.dateModified)}</time>
              </p>
              <h1 className="mt-5 text-display-lg leading-[0.98] font-bold">{g.title}</h1>
              <p className="mt-6 max-w-3xl text-lg leading-relaxed text-white/80">{g.description}</p>
              <p className="mt-6 text-sm text-fog">By {g.author}</p>
            </div>
          </Container>
        </header>

        <div className="bg-paper py-14 sm:py-16">
          <Container className="grid max-w-6xl gap-12 lg:grid-cols-[minmax(0,1fr)_18rem] lg:gap-16">
            <div className="min-w-0">
              <aside className="crop mb-12 border border-line bg-card p-6" aria-label="Key takeaways">
                <p className="eyebrow text-accent">Key takeaways</p>
                <ul className="mt-4 space-y-3">
                  {g.keyTakeaways.map((k) => (
                    <li key={k} className="flex gap-3 leading-relaxed text-ink-2">
                      <Check size={18} className="mt-1 shrink-0 text-accent" /> {k}
                    </li>
                  ))}
                </ul>
              </aside>

              {g.sections.map((s) => (
                <section key={s.heading} aria-labelledby={anchor(s.heading)} className="mb-12">
                  <h2 id={anchor(s.heading)} className="scroll-mt-28 text-[1.7rem] leading-tight font-bold text-ink sm:text-[2rem]">
                    {s.heading}
                  </h2>
                  <Prose markdown={s.body} className="prose-mek mt-5" />
                  {s.table && (
                    <div className="relative mt-6 overflow-x-auto border border-line bg-card">
                      <table className="table-spec">
                        <caption className="px-4 pt-3 text-left text-sm text-muted">{s.table.caption}</caption>
                        <thead>
                          <tr>
                            {s.table.columns.map((c) => (
                              <th key={c} scope="col">
                                {c}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {s.table.rows.map((r, i) => (
                            <tr key={i}>
                              {r.map((cell, j) =>
                                j === 0 ? (
                                  <th key={j} scope="row" className="font-semibold text-ink">
                                    {cell}
                                  </th>
                                ) : (
                                  <td key={j} className="text-ink-2">
                                    {cell}
                                  </td>
                                ),
                              )}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </section>
              ))}

              <section aria-labelledby="guide-sources" className="border-y border-line">
                <SourcesDisclosure titleId="guide-sources" count={g.sources.length}>
                  <ol className="space-y-2 pb-6 text-sm">
                    {g.sources.map((s, i) => (
                      <li key={s.url} className="grid grid-cols-[2rem_minmax(0,1fr)] gap-2">
                        <span className="font-mono text-xs text-accent">[{i + 1}]</span>
                        <span>
                          <a href={s.url} target="_blank" rel="noopener noreferrer" className="link break-words">
                            {s.title}
                          </a>{' '}
                          <span className="text-muted">— {s.publisher}</span>
                          <External size={12} className="ml-1 inline-block text-muted" />
                        </span>
                      </li>
                    ))}
                  </ol>
                </SourcesDisclosure>
              </section>
            </div>

            <div className="space-y-8 lg:sticky lg:top-28 lg:self-start">
              <nav aria-label="On this page" className="hidden lg:block">
                <p className="eyebrow text-muted">On this page</p>
                <ol className="mt-3 space-y-2 border-l border-line pl-4 text-sm">
                  {g.sections.map((s) => (
                    <li key={s.heading}>
                      <a href={`#${anchor(s.heading)}`} className="text-ink-2 hover:text-accent">
                        {s.heading}
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
              <SideCta heading="Have the part number?" ctx={{ topic: 'genuine Cat parts' }} />
            </div>
          </Container>
        </div>
      </article>

      {related.length > 0 && (
        <Section tone="paper-2" className="border-t border-line">
          <Container className="max-w-6xl">
            <h2 className="eyebrow mb-5 text-muted">Related pages</h2>
            <LinkGrid items={related} />
          </Container>
        </Section>
      )}
      <Section tone="paper" className="border-t border-line">
        <Container className="max-w-4xl">
          <FaqList faqs={g.faqs} />
        </Container>
      </Section>
      <CtaBand />
      <JsonLd
        data={graph(
          articleLd({
            title: g.title,
            description: g.description,
            path,
            datePublished: g.datePublished,
            dateModified: g.dateModified,
            author: g.author,
          }),
        )}
      />
    </>
  )
}

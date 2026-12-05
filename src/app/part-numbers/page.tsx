import Link from 'next/link'
import { Breadcrumbs } from '@/components/content-blocks'
import { CtaBand } from '@/components/cta'
import { JsonLd } from '@/components/json-ld'
import { PartLookup, type LookupCategory } from '@/components/kb/part-lookup'
import { CatalogueRegister, catalogueRows, groupByCategory, PartRegister } from '@/components/kb/part-register'
import { DemandLegend } from '@/components/kb/shared'
import { Container, PageHeader, Section, SectionHeading, TextLink } from '@/components/ui'
import { getParts, kbHref, kbStats } from '@/lib/content/kb'
import { categoryMeta, href } from '@/lib/content/load'
import { PART_CATEGORIES } from '@/lib/content/taxonomy'
import { graph, itemListLd, pageMetadata } from '@/lib/seo'
import { allPartNumbers } from '@/lib/verified'

export const metadata = pageMetadata({
  title: 'Cat® Part Number Register: Fitment by Model',
  description:
    'Genuine Cat® part numbers with the model generations and serial number prefixes a cited source documents them for. Look up a number, a part name or a model.',
  path: kbHref.parts,
})

const fmt = (n: number) => n.toLocaleString('en-GB')

export default function PartNumbersHub() {
  const parts = getParts()
  const stats = kbStats()
  const groups = groupByCategory(parts)
  const extra = catalogueRows(allPartNumbers(), new Set(parts.map((p) => p.number)))
  const total = parts.length + extra.length

  // chip counts include catalogue numbers that belong to a category page
  const order = new Map<string, number>(PART_CATEGORIES.map((c, i) => [c.slug, i]))
  const counts = new Map<string, number>()
  for (const p of parts) counts.set(p.category, (counts.get(p.category) ?? 0) + 1)
  for (const r of extra) if (r.category) counts.set(r.category, (counts.get(r.category) ?? 0) + 1)
  const categories: LookupCategory[] = [...counts.entries()]
    .sort((a, b) => (order.get(a[0]) ?? 999) - (order.get(b[0]) ?? 999))
    .map(([slug, count]) => ({ slug, name: categoryMeta(slug)?.name ?? slug, count }))

  const figures = [
    { value: stats.parts, label: 'Part numbers' },
    { value: stats.fitments, label: 'Documented fitments' },
    { value: stats.models, label: 'Model generations' },
  ]

  return (
    <>
      <Breadcrumbs items={[{ name: 'Part numbers', path: kbHref.parts }]} />
      <PageHeader
        eyebrow="Part number register"
        title="Cat® part numbers, with the machines they are documented for"
        lead={
          <p>
            The register lists genuine Cat part numbers and ties each one to the model generations and serial number prefixes a cited source
            documents it for. It is compiled by MEK Parts, an independent supplier, and every fitment links to the publication it was read in.
          </p>
        }
        aside={
          <div className="border border-white/15 bg-white/[0.03] backdrop-blur-sm">
            <p className="eyebrow px-5 pt-5 text-fog">Register status</p>
            <dl className="mt-4 grid grid-cols-3 divide-x divide-white/10 border-t border-white/10">
              {figures.map((f) => (
                <div key={f.label} className="flex flex-col-reverse justify-end px-4 py-4 sm:px-5">
                  <dt className="mt-1 font-mono text-[0.62rem] leading-snug tracking-wide text-fog uppercase">{f.label}</dt>
                  <dd className="font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">{fmt(f.value)}</dd>
                </div>
              ))}
            </dl>
            {extra.length > 0 && (
              <p className="border-t border-white/10 px-5 py-4 text-sm leading-relaxed text-fog">
                Plus {fmt(extra.length)} further {extra.length === 1 ? 'number' : 'numbers'} from the MEK Global catalogue without a documented fitment yet.
              </p>
            )}
          </div>
        }
      />

      <Section tone="paper" className="pt-10! sm:pt-14!">
        <Container className="grid gap-10 lg:grid-cols-[12.5rem_minmax(0,1fr)] lg:gap-12">
          <nav aria-label="Register sections" className="hidden lg:block">
            <div className="sticky top-28">
              <p className="eyebrow text-muted">Sections</p>
              <ol className="mt-3 border-l border-line text-sm">
                {groups.map((g, i) => (
                  <li key={g.slug}>
                    <a href={`#register-${g.slug}`} className="group -ml-px flex items-baseline justify-between gap-3 border-l border-transparent py-1.5 pl-3 text-ink-2 hover:border-accent hover:text-ink">
                      <span>
                        <span className="mr-2 font-mono text-[0.65rem] text-accent-2">{String(i + 1).padStart(2, '0')}</span>
                        {g.name}
                      </span>
                      <span className="font-mono text-[0.65rem] text-muted">{g.entries.length}</span>
                    </a>
                  </li>
                ))}
                {extra.length > 0 && (
                  <li>
                    <a href="#catalogue-numbers" className="-ml-px flex items-baseline justify-between gap-3 border-l border-transparent py-1.5 pl-3 text-ink-2 hover:border-accent hover:text-ink">
                      <span>MEK Global catalogue</span>
                      <span className="font-mono text-[0.65rem] text-muted">{extra.length}</span>
                    </a>
                  </li>
                )}
              </ol>
              <p className="mt-6 text-sm leading-relaxed text-muted">
                <Link href={kbHref.method} className="link hover:text-ink">
                  How the register is made
                </Link>
              </p>
            </div>
          </nav>

          <div className="min-w-0">
            {total > 0 && <PartLookup scopeId="register" categories={categories} total={total} />}

            <div id="register" className="mt-12 space-y-20">
              <section data-group aria-labelledby="documented-title">
                <p className="eyebrow text-accent-2">Documented fitment</p>
                <h2 id="documented-title" className="mt-2 text-[1.7rem] leading-tight font-bold text-ink sm:text-[2rem]">
                  Part numbers with a cited fitment
                </h2>
                <p className="mt-3 max-w-3xl leading-relaxed text-muted">
                  Grouped by part category. Each number links to its own page with the model generations, serial number prefixes and
                  service positions the sources name, and a citation for each fitment.
                </p>
                <div className="mt-8">
                  {groups.length > 0 ? (
                    <PartRegister groups={groups} />
                  ) : (
                    <p className="border border-dashed border-line-2 bg-paper-2 p-5 leading-relaxed text-ink-2">
                      No fitments have been published yet. Numbers appear here once a source ties them to a model generation.
                    </p>
                  )}
                </div>
              </section>

              {extra.length > 0 && (
                <section data-group id="catalogue-numbers" aria-labelledby="catalogue-title" className="scroll-mt-28">
                  <p className="eyebrow text-muted">MEK Global catalogue</p>
                  <h2 id="catalogue-title" className="mt-2 text-[1.7rem] leading-tight font-bold text-ink sm:text-[2rem]">
                    Further numbers from the MEK Global catalogue
                  </h2>
                  <p className="mt-3 max-w-3xl leading-relaxed text-muted">
                    These genuine Cat numbers are listed in the parts catalogue of MEK Global, the group MEK Parts belongs to. The reference
                    has no cited fitment for them yet, so they have no page of their own. The link leads to the page of this site that
                    lists the number.
                  </p>
                  <div className="mt-8">
                    <CatalogueRegister rows={extra} />
                  </div>
                </section>
              )}
            </div>
          </div>
        </Container>
      </Section>

      <Section tone="paper-2" className="border-t border-line" labelledBy="reading-title">
        <Container>
          <SectionHeading id="reading-title" eyebrow="Reading the register" title="What an entry means, and what it does not" />
          <ol className="cellgrid grid md:grid-cols-3">
            <li className="bg-card p-6">
              <p className="font-mono text-xs text-accent-2">01</p>
              <h3 className="mt-2 font-display text-xl font-bold text-ink">How a number gets in</h3>
              <p className="mt-2 leading-relaxed text-ink-2">
                A number is listed for a machine only when a source ties that genuine Cat number to the model or to one of its serial
                number prefixes. &ldquo;Confirmed for&rdquo; on each part page repeats exactly what the source covers.
              </p>
              <TextLink href={kbHref.method} className="mt-4 text-sm">
                Sources and method
              </TextLink>
            </li>
            <li className="bg-card p-6">
              <p className="font-mono text-xs text-accent-2">02</p>
              <h3 className="mt-2 font-display text-xl font-bold text-ink">Why the serial number matters</h3>
              <p className="mt-2 leading-relaxed text-ink-2">
                Cat part numbers are superseded over time, and fitment can change within one model with the serial number and the
                machine&rsquo;s arrangement. The serial number prefix narrows a request down to the actual build.
              </p>
              <TextLink href={kbHref.prefixes} className="mt-4 text-sm">
                Serial number prefix lookup
              </TextLink>
            </li>
            <li className="bg-card p-6">
              <p className="font-mono text-xs text-accent-2">03</p>
              <h3 className="mt-2 font-display text-xl font-bold text-ink">With or without the hyphen</h3>
              <p className="mt-2 leading-relaxed text-ink-2">
                Cat dealer pages print numbers such as 1R-1807 or 153-5720, and sometimes without the hyphen. Letters are part of the
                number: 1R-1807 copied as 11-1807 is a different number. The register shows both spellings.
              </p>
              <TextLink href={href.guide('how-to-read-cat-part-numbers')} className="mt-4 text-sm">
                How to read a Cat part number
              </TextLink>
            </li>
          </ol>
          <div className="mt-12 border-t border-line pt-8">
            <h3 className="eyebrow text-muted">The basis column</h3>
            <p className="mt-3 max-w-3xl leading-relaxed text-ink-2">
              Fitment always needs a source. The basis column is a separate label: it shows how well the demand for the part is documented.
            </p>
            <DemandLegend className="mt-6" />
          </div>
        </Container>
      </Section>

      <CtaBand title="Send the part number and the serial number. Get a quote for the genuine part." />
      <JsonLd
        data={graph(
          itemListLd(
            'Cat part number register',
            parts.slice(0, 500).map((p) => ({ name: `Cat ${p.number} ${p.name}`, path: kbHref.part(p.number) })),
          ),
        )}
      />
    </>
  )
}

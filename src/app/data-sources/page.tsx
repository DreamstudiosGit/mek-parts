import Link from 'next/link'
import type { ReactNode } from 'react'
import { Breadcrumbs, formatYearMonth, TrademarkNotice } from '@/components/content-blocks'
import { CtaBand } from '@/components/cta'
import { LinkGrid } from '@/components/detail'
import { JsonLd } from '@/components/json-ld'
import { DEMAND, DemandTag, Tag } from '@/components/kb/shared'
import { Container, PageHeader } from '@/components/ui'
import type { ModelPart } from '@/lib/content/kb-schema'
import { kbHref } from '@/lib/content/kb'
import { href } from '@/lib/content/load'
import { graph, pageMetadata, techArticleLd } from '@/lib/seo'

const TITLE = 'Sources and Method of the Cat® Equipment Reference'
const DESCRIPTION =
  'How MEK Parts compiles the Cat® equipment reference: source hierarchy, citations, certainty of production years, part-number fitment rules and limits.'
/** Month this page's text was last checked against the schema and the research brief. */
const REVIEWED = '2026-12'

export const metadata = pageMetadata({ title: 'Sources and Method: Cat® Equipment Reference', description: DESCRIPTION, path: kbHref.method })

const SECTIONS = [
  { id: 'scope', label: 'What the reference covers' },
  { id: 'sources', label: 'Which sources are used' },
  { id: 'citations', label: 'Citations and review dates' },
  { id: 'years', label: 'Production years' },
  { id: 'part-numbers', label: 'Part numbers and fitment' },
  { id: 'limits', label: 'Limits' },
  { id: 'rights', label: 'Use of sources and trademarks' },
  { id: 'corrections', label: 'Corrections' },
]

const HIERARCHY = [
  {
    rank: '1',
    type: 'Caterpillar publications',
    examples: 'Product pages, specification sheets, press releases, the Cat parts store, manuals and publication listings',
  },
  { rank: '2', type: 'Cat dealers', examples: 'Published specifications and maintenance-parts lists' },
  { rank: '3', type: 'Equipment databases and trade press', examples: 'Established equipment databases and trade publications' },
]

const NOT_USED = ['Wikipedia', 'Forums', 'Aftermarket cross-reference tables as the only proof of a number', 'Undated blogs']

const CERTAINTY = [
  { label: 'Manufacturer data', text: 'Stated by Caterpillar, for example in a press release or product literature.' },
  { label: 'Third-party data', text: 'Taken from an equipment database or a dealer, because Caterpillar does not publish the years.' },
  { label: 'Sources disagree', text: 'Sources give different years. The page names the disagreement and shows the better-supported years.' },
  { label: 'Not documented', text: 'No usable source was found, so no years are shown.' },
]

function Section({ id, index, title, children }: { id: string; index: number; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="scroll-mt-28 border-t border-line pt-10 first:border-t-0 first:pt-0">
      <p className="eyebrow text-accent-2">{String(index).padStart(2, '0')}</p>
      <h2 id={id} className="mt-2 text-[1.7rem] leading-tight font-bold text-ink sm:text-[2rem]">
        {title}
      </h2>
      <div className="mt-5 space-y-4 text-[1.0625rem] leading-relaxed text-ink-2">{children}</div>
    </section>
  )
}

export default function DataSourcesPage() {
  return (
    <>
      <Breadcrumbs items={[{ name: 'Sources and method', path: kbHref.method }]} />
      <PageHeader
        eyebrow="Sources and method"
        title="How the Cat® equipment reference is made"
        lead={
          <p>
            The reference documents Cat model generations and the genuine Cat part numbers a source ties to them. It is compiled by MEK Parts,
            an independent supplier that is not affiliated with Caterpillar Inc., and every figure on it links to the page it was read on.
          </p>
        }
        aside={
          <nav aria-label="On this page" className="border border-white/15 bg-white/[0.03] p-5 backdrop-blur-sm sm:p-6">
            <p className="eyebrow text-fog">On this page</p>
            <ol className="mt-4 divide-y divide-white/10 border-t border-white/10 text-sm">
              {SECTIONS.map((s, i) => (
                <li key={s.id}>
                  <a href={`#${s.id}`} className="flex gap-3 py-2 text-white/85 hover:text-accent-bright">
                    <span className="font-mono text-[0.7rem] text-accent-bright">{String(i + 1).padStart(2, '0')}</span>
                    {s.label}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        }
      />

      <div className="bg-paper py-14 sm:py-16 lg:py-20">
        <Container width="4xl" className="space-y-14">
          <Section id="scope" index={1} title="What the reference covers">
            <p>
              The reference documents Cat model generations: their production years, engines, specifications and serial number prefixes. It
              also lists genuine Cat part numbers together with the machines they are documented for.
            </p>
            <p>
              Each model family has its own page under{' '}
              <Link href="/machines/" className="link text-ink hover:text-accent-2">
                machine parts
              </Link>
              . Part numbers are collected in the{' '}
              <Link href={kbHref.parts} className="link text-ink hover:text-accent-2">
                part number register
              </Link>{' '}
              and serial number prefixes in the{' '}
              <Link href={kbHref.prefixes} className="link text-ink hover:text-accent-2">
                prefix lookup
              </Link>
              .
            </p>
          </Section>

          <Section id="sources" index={2} title="Which sources are used">
            <p>Sources are used in this order of preference:</p>
            <div className="relative overflow-x-auto border border-line bg-card">
              <table className="table-spec min-w-[30rem]">
                <caption className="sr-only">Source hierarchy of the equipment reference, in order of preference</caption>
                <thead>
                  <tr>
                    <th scope="col" className="w-16">
                      Rank
                    </th>
                    <th scope="col">Source</th>
                    <th scope="col">Examples</th>
                  </tr>
                </thead>
                <tbody>
                  {HIERARCHY.map((h) => (
                    <tr key={h.rank}>
                      <td className="font-mono text-accent-2">{h.rank}</td>
                      <th scope="row" className="font-semibold text-ink">
                        {h.type}
                      </th>
                      <td className="text-ink-2">{h.examples}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="border border-dashed border-line-2 bg-paper-2 p-5">
              <h3 className="eyebrow text-muted">Not used</h3>
              <ul className="mt-3 flex flex-wrap gap-2">
                {NOT_USED.map((n) => (
                  <li key={n}>
                    <span className="inline-block border border-line-2 bg-card px-2.5 py-1 text-sm text-ink-2">{n}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Section>

          <Section id="citations" index={3} title="Citations and review dates">
            <p>
              Every figure and every part-number fitment carries a citation to the page it was read on, with the month it was accessed. The
              numbered markers in the text lead to the source list at the foot of each page.
            </p>
            <p>Each page states when it was last reviewed.</p>
          </Section>

          <Section id="years" index={4} title="Production years">
            <p>
              Caterpillar rarely publishes production years. Where the years come from a third-party database, or where sources disagree, the
              model page says so. Each generation carries one of four labels:
            </p>
            <div className="relative overflow-x-auto border border-line bg-card">
              <table className="table-spec min-w-[28rem]">
                <caption className="sr-only">Certainty labels for production years</caption>
                <thead>
                  <tr>
                    <th scope="col" className="w-[12rem]">
                      Label
                    </th>
                    <th scope="col">Meaning</th>
                  </tr>
                </thead>
                <tbody>
                  {CERTAINTY.map((c) => (
                    <tr key={c.label}>
                      <th scope="row">
                        <Tag>{c.label}</Tag>
                      </th>
                      <td className="text-ink-2">{c.text}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Section>

          <Section id="part-numbers" index={5} title="Part numbers and fitment">
            <p>
              A number is listed for a machine only if a source ties that genuine Cat number to the model or to one of its serial number
              prefixes. &ldquo;Confirmed for&rdquo; on each part page repeats exactly what the source covers, no more. Supersessions are
              listed only when a source states them.
            </p>
            <p>
              Fitment always needs a source. A second label, the basis, separates documented recurring demand from engineering judgement:
            </p>
            <div className="relative overflow-x-auto border border-line bg-card">
              <table className="table-spec min-w-[28rem]">
                <caption className="sr-only">Basis labels for part numbers</caption>
                <thead>
                  <tr>
                    <th scope="col" className="w-[12rem]">
                      Basis
                    </th>
                    <th scope="col">Meaning</th>
                  </tr>
                </thead>
                <tbody>
                  {(Object.keys(DEMAND) as ModelPart['demand'][]).map((k) => (
                    <tr key={k}>
                      <th scope="row" className="font-normal">
                        <DemandTag demand={k} />
                        <span className="mt-1.5 block text-sm font-semibold text-ink">{DEMAND[k].label}</span>
                      </th>
                      <td className="text-ink-2">{DEMAND[k].text}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Section>

          <Section id="limits" index={6} title="Limits">
            <ul className="list-[square] space-y-2 pl-5 marker:text-accent">
              <li>Cat part numbers are superseded over time.</li>
              <li>Fitment depends on the serial number and on the arrangement of the individual machine.</li>
              <li>
                The reference does not replace the parts manual or Caterpillar&rsquo;s own parts system for a specific serial number.
              </li>
              <li>
                Gaps are published, not filled: each page lists what could not be verified in a box headed &ldquo;What could not be
                verified&rdquo;.
              </li>
            </ul>
            <p>
              For an order, send the serial number prefix and the full serial number, so the current number can be confirmed for that machine.
              The guide on{' '}
              <Link href={href.guide('find-cat-serial-number-prefix')} className="link text-ink hover:text-accent-2">
                finding the serial number prefix
              </Link>{' '}
              shows where to read it.
            </p>
          </Section>

          <Section id="rights" index={7} title="Use of sources and trademarks">
            <p>
              Individual facts are cited with attribution. Tables, text and images from the sources are not reproduced. Model designations and
              part numbers are used for identification only.
            </p>
            <TrademarkNotice className="border-l-2 border-line-2 pl-4" />
          </Section>

          <Section id="corrections" index={8} title="Corrections">
            <p>
              Errors can be reported through the{' '}
              <Link href="/contact/" className="link text-ink hover:text-accent-2">
                contact page
              </Link>
              . Please name the page and, where possible, the source that shows the correct value.
            </p>
          </Section>

          <div className="border-t border-line pt-10">
            <h2 className="eyebrow text-muted">Where to go next</h2>
            <div className="mt-4">
              <LinkGrid
                cols={2}
                items={[
                  { href: kbHref.parts, label: 'Part number register', meta: 'Reference' },
                  { href: kbHref.prefixes, label: 'Serial number prefix lookup', meta: 'Reference' },
                  { href: '/machines/', label: 'Cat machines and model families', meta: 'Machines' },
                  { href: '/guides/', label: 'Guides for Cat parts buyers', meta: 'Guides' },
                ]}
              />
            </div>
            <p className="mt-6 font-mono text-xs tracking-wide text-muted">
              Last reviewed: <time dateTime={REVIEWED}>{formatYearMonth(REVIEWED)}</time>
            </p>
          </div>
        </Container>
      </div>

      <CtaBand />
      <JsonLd data={graph(techArticleLd({ title: TITLE, description: DESCRIPTION, path: kbHref.method, dateModified: REVIEWED }))} />
    </>
  )
}

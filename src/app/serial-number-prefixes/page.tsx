import { Breadcrumbs, citations, Cite, SourceList } from '@/components/content-blocks'
import { CtaBand } from '@/components/cta'
import { JsonLd } from '@/components/json-ld'
import { PrefixLookup } from '@/components/kb/prefix-lookup'
import { PrefixDiagram, PrefixesByFamily, PrefixTable } from '@/components/kb/prefix-table'
import { Container, PageHeader, Section, SectionHeading, TextLink } from '@/components/ui'
import { getPrefixes, kbHref } from '@/lib/content/kb'
import { getGuide, href } from '@/lib/content/load'
import { graph, itemListLd, pageMetadata } from '@/lib/seo'

export const metadata = pageMetadata({
  title: 'Cat® Serial Number Prefix Lookup',
  description:
    'Enter a Cat® serial number prefix, an 8-character serial number or a 17-character PIN to see the model generation a cited source documents for it.',
  path: kbHref.prefixes,
})

const GUIDE = 'find-cat-serial-number-prefix'

export default function SerialPrefixPage() {
  const entries = getPrefixes()
  const guide = getGuide(GUIDE)
  // the format rules below come from Caterpillar's guided search help, as cited in the guide
  const formatSource = guide?.sources.find((s) => s.url.includes('GuidedSearch'))
  const faqSource = guide?.sources.find((s) => s.url.endsWith('/FAQ'))
  const cite = citations([...entries.map((e) => e.source), ...[formatSource, faqSource].filter((s) => s !== undefined)])
  const known = [...new Set(entries.map((e) => e.prefix))]
  const lastReviewed = entries.map((e) => e.model.lastReviewed).sort().pop()
  const ctx = { topic: 'Cat parts by serial number' }

  return (
    <>
      <Breadcrumbs items={[{ name: 'Serial number prefixes', path: kbHref.prefixes }]} />
      <PageHeader
        eyebrow="Serial number prefix lookup"
        title="Cat® serial number prefix lookup"
        lead={
          <p>
            The serial number prefix is the first three characters of a Cat serial number, and Caterpillar&rsquo;s publication search uses it
            to find the documents for a product. You can enter a prefix, a serial number or a full PIN. The lookup takes the prefix from it and shows the model
            generation a cited source documents for it.
          </p>
        }
        aside={<PrefixDiagram />}
      />

      <Section tone="paper" className="pt-10! sm:pt-14!" labelledBy="prefix-table-title">
        <Container className="max-w-5xl">
          <PrefixLookup scopeId="prefix-table" known={known} total={entries.length} />

          <div className="mt-12">
            <p className="eyebrow text-accent-2">A–Z</p>
            <h2 id="prefix-table-title" className="mt-2 text-[1.7rem] leading-tight font-bold text-ink sm:text-[2rem]">
              Documented serial number prefixes
            </h2>
            <p className="mt-3 max-w-3xl leading-relaxed text-muted">
              Each prefix is listed with the model generation and variant the source names for it. A prefix appears here only when a source
              ties it to the model; it is not inferred from used-machine adverts.
            </p>
            <div id="prefix-table" className="mt-8">
              {entries.length > 0 ? (
                <PrefixTable entries={entries} cite={cite} />
              ) : (
                <p className="border border-dashed border-line-2 bg-paper-2 p-5 leading-relaxed text-ink-2">
                  No serial number prefixes have been published yet. They appear here once a source ties them to a model generation.
                </p>
              )}
            </div>
          </div>
        </Container>
      </Section>

      {entries.length > 0 && (
        <Section tone="paper-2" className="border-t border-line" labelledBy="by-family-title">
          <Container className="max-w-5xl">
            <SectionHeading id="by-family-title" eyebrow="By model family" title="Serial number prefixes by model family and generation" />
            <PrefixesByFamily entries={entries} />
          </Container>
        </Section>
      )}

      <Section tone="paper" className="border-t border-line" labelledBy="reading-prefix-title">
        <Container className="max-w-5xl">
          <SectionHeading id="reading-prefix-title" eyebrow="Reading the plate" title="Where the prefix comes from" />
          <ol className="divide-y divide-line border-y border-line">
            {[
              <>
                Cat machine models began using a 17-character Product Identification Number (PIN) in 2001. The last eight characters of that
                PIN are the machine serial number.
              </>,
              <>Most machines built in 2001 and earlier carry an 8-character PIN, which is also the serial number.</>,
              <>
                The prefix is the first three characters of the serial number and can mix letters and numbers. The five digits that follow are
                the sequence ID, from 00001 to 99999.
              </>,
              <>
                Engines and generator sets carry their own serial numbers. For engine parts, the engine serial number is the reference, not
                the machine PIN.
              </>,
            ].map((text, i, all) => (
              <li key={i} className="grid grid-cols-[2.25rem_minmax(0,1fr)] gap-3 py-4">
                <span className="pt-0.5 font-mono text-xs text-accent-2">{String(i + 1).padStart(2, '0')}</span>
                <p className="leading-relaxed text-ink-2">
                  {text}
                  {i < all.length - 1 ? formatSource && <Cite n={cite.n(formatSource)} /> : faqSource && <Cite n={cite.n(faqSource)} />}
                </p>
              </li>
            ))}
          </ol>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:gap-8">
            <TextLink href={href.guide(GUIDE)}>Finding the serial number prefix and arrangement number</TextLink>
            <TextLink href={kbHref.parts}>Part number register</TextLink>
            <TextLink href={kbHref.method}>Sources and method</TextLink>
          </div>
        </Container>
      </Section>

      <SourceList cite={cite} lastReviewed={lastReviewed} />
      <CtaBand
        ctx={ctx}
        title="Send the serial number. Get the parts that fit the build."
        lead="Share the full serial number or PIN, the engine serial number for engine parts and any Cat part numbers. MEK Parts confirms price, availability, lead time and delivery terms in the quote."
      />
      <JsonLd
        data={graph(
          itemListLd(
            'Cat serial number prefixes',
            entries.slice(0, 500).map((e) => ({ name: `Serial number prefix ${e.prefix}: ${e.model.fullName}`, path: kbHref.model(e.model) })),
          ),
        )}
      />
    </>
  )
}

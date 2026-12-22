import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { AnswerBox, Breadcrumbs, citations, SourceList } from '@/components/content-blocks'
import { CtaBand, QuoteButtons } from '@/components/cta'
import { Block, DetailBody } from '@/components/detail'
import { JsonLd } from '@/components/json-ld'
import { CatalogueMatches, FitmentNotes, FitmentTable, PartPlate, RelatedParts, SupersessionList, supersessionPairs } from '@/components/kb/part-blocks'
import { entryModels, lowerName, partDescription, partLead, partTitle } from '@/components/kb/part-text'
import { PageHeader } from '@/components/ui'
import { absoluteUrl } from '@/config/site'
import { getFamily, getPart, getParts, kbHref, relatedParts } from '@/lib/content/kb'
import { categoryMeta, href } from '@/lib/content/load'
import { isLiveHref } from '@/lib/routes'
import { graph, pageMetadata, partLd, techArticleLd } from '@/lib/seo'

export const dynamicParams = false
export const generateStaticParams = () => getParts().map((p) => ({ number: p.slug }))

type Props = { params: Promise<{ number: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const entry = getPart((await params).number)
  if (!entry) return {}
  return pageMetadata({ title: partTitle(entry), description: partDescription(entry), path: kbHref.part(entry.number), type: 'article' })
}

export default async function PartNumberPage({ params }: Props) {
  const entry = getPart((await params).number)
  if (!entry) notFound()

  const path = kbHref.part(entry.number)
  const models = entryModels(entry)
  const categoryName = categoryMeta(entry.category)?.name ?? entry.category
  const name = lowerName(entry.name)
  const lead = partLead(entry)
  const pairs = supersessionPairs(entry)
  const related = relatedParts(entry)
  const lastReviewed = models.map((m) => m.lastReviewed).sort().pop()
  const cite = citations([...entry.fitments.map((f) => f.part.source), ...pairs.flatMap((p) => p.sources)])
  const ctx = { parts: entry.number, topic: `Cat ${entry.number}` }
  const sameModels = models.length === 1 ? `the Cat ${models[0].designation}` : 'the same machines'
  // the way up: the part category and the model families this number is documented for
  const families = [...new Set(models.map((m) => m.family))].map((slug) => getFamily(slug)).filter((f) => f !== undefined)
  const browse = [
    ...(isLiveHref(href.category(entry.category)) ? [{ label: `${categoryName} for Cat machines`, path: href.category(entry.category) }] : []),
    ...families.map((f) => ({ label: `${f.name} model history`, path: kbHref.family(f) })),
  ]

  return (
    <>
      <Breadcrumbs
        items={[
          { name: 'Part numbers', path: kbHref.parts },
          { name: entry.number, path },
        ]}
      />
      <PageHeader
        eyebrow={`Cat part number · ${categoryName}`}
        title={
          <>
            Cat® {entry.number} <span className="text-fog">{name}</span>
          </>
        }
        lead={<p>{lead}</p>}
        aside={<PartPlate entry={entry} models={models.length} />}
      >
        <QuoteButtons ctx={ctx} dark />
      </PageHeader>

      <DetailBody cta={ctx} ctaHeading={`Quote for Cat ${entry.number}`}>
        <Block id="fitment" eyebrow="Documented fitment" title={`Machines documented for ${entry.number}`}>
          <p className="mb-6 max-w-3xl leading-relaxed text-ink-2">
            One row per model generation a source ties this number to. &ldquo;Confirmed for&rdquo; repeats what the source covers, including any
            serial number prefixes it names.
          </p>
          <FitmentTable entry={entry} cite={cite} />
          <FitmentNotes entry={entry} cite={cite} />
        </Block>

        {pairs.length > 0 && (
          <Block id="supersession" eyebrow="Supersession" title="Replaced and replacing numbers">
            <p className="mb-6 max-w-3xl leading-relaxed text-ink-2">As stated by the cited {pairs.length === 1 ? 'source' : 'sources'}.</p>
            <SupersessionList entry={entry} pairs={pairs} cite={cite} />
          </Block>
        )}

        {entry.catalogue.length > 0 && (
          <Block id="catalogue" eyebrow="MEK Global catalogue" title={`${entry.number} in the MEK Global catalogue`}>
            <CatalogueMatches entry={entry} />
          </Block>
        )}

        {related.length > 0 && (
          <Block id="related" eyebrow="Same machines" title={`Other documented parts for ${sameModels}`}>
            <RelatedParts items={related} />
          </Block>
        )}

        {browse.length > 0 && (
          <nav aria-label="Related pages" className="mb-8 flex flex-wrap gap-x-5 gap-y-2 text-sm">
            <span className="text-muted">See also:</span>
            {browse.map((b) => (
              <Link key={b.path} href={b.path} className="link hover:text-accent-2">
                {b.label}
              </Link>
            ))}
          </nav>
        )}

        <AnswerBox label="Before ordering">
          Caterpillar supersedes part numbers over time, and fitment depends on the serial number and the machine&rsquo;s arrangement. Send
          the serial number prefix and the full serial number with the request, so the current number can be confirmed for that machine.{' '}
          <Link href={kbHref.prefixes} className="link text-base whitespace-nowrap hover:text-accent-2">
            Serial number prefix lookup
          </Link>
          <span aria-hidden className="text-line-2">
            {' '}
            ·{' '}
          </span>
          <Link href={kbHref.method} className="link text-base whitespace-nowrap hover:text-accent-2">
            How the register is made
          </Link>
        </AnswerBox>
      </DetailBody>

      <SourceList cite={cite} lastReviewed={lastReviewed} />
      <CtaBand ctx={ctx} title={`Request a quote for Cat ${entry.number}.`} />
      <JsonLd
        data={graph(
          partLd({
            path,
            number: entry.number,
            compact: entry.compact,
            name: entry.name,
            category: categoryName,
            description: lead,
            fits: models.map((m) => ({ name: m.fullName, path: kbHref.model(m) })),
          }),
          techArticleLd({
            title: `Cat ${entry.number} ${name}`,
            description: partDescription(entry),
            path,
            dateModified: lastReviewed ?? new Date().toISOString().slice(0, 7),
            aboutId: `${absoluteUrl(path)}#part`,
            citations: cite.list,
          }),
        )}
      />
    </>
  )
}

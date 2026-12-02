import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Breadcrumbs, citations, FactList, FaqList, SourceList } from '@/components/content-blocks'
import { CtaBand, QuoteButtons } from '@/components/cta'
import { Block, DetailBody, Lead } from '@/components/detail'
import { ArrowRight } from '@/components/icons'
import { JsonLd } from '@/components/json-ld'
import { SmartLink } from '@/components/smart-link'
import { Container, PageHeader, Section } from '@/components/ui'
import { InteractiveMap } from '@/components/interactive-map'
import { countriesForContinent, getContinent, getContinents, href, industryMeta } from '@/lib/content/load'
import { graph, pageMetadata, serviceLd } from '@/lib/seo'

export const dynamicParams = false
export const generateStaticParams = () => getContinents().map((c) => ({ continent: c.slug }))

type Props = { params: Promise<{ continent: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = getContinent((await params).continent)
  if (!c) return {}
  return pageMetadata({ title: c.seo.title, description: c.seo.description, path: href.continent(c.slug) })
}

export default async function ContinentPage({ params }: Props) {
  const c = getContinent((await params).continent)
  if (!c) notFound()
  const path = href.continent(c.slug)
  const countries = countriesForContinent(c.slug)
  const cite = citations(c.facts.map((f) => f.source))
  const ctx = { topic: `genuine Cat parts for ${c.name}` }

  return (
    <>
      <Breadcrumbs items={[{ name: 'Regions', path: '/regions/' }, { name: c.name, path }]} />
      <PageHeader
        eyebrow={`Region · ${countries.length} country pages`}
        title={`Genuine Cat® parts across ${c.name}`}
        lead={<p>{c.summary}</p>}
        aside={
          countries.length > 0 ? (
            <InteractiveMap compact focus={countries.map((x) => x.slug)} label={`Map of ${c.name} country pages`} />
          ) : undefined
        }
      >
        <QuoteButtons ctx={ctx} dark />
      </PageHeader>

      <DetailBody cta={ctx} ctaHeading={`Cat parts for ${c.name}`}>
        <Block id="countries" eyebrow="Countries" title={`Country pages in ${c.name}`}>
          <ul className="grid cellgrid sm:grid-cols-2">
            {countries.map((x) => (
              <li key={x.slug} className="bg-card">
                <Link href={href.country(x.slug)} className="group flex h-full flex-col p-5 transition-colors hover:bg-paper">
                  <span className="flex items-center justify-between">
                    <span className="font-display text-xl font-bold text-ink group-hover:text-accent">{x.name}</span>
                    <ArrowRight size={16} className="text-line-2 group-hover:text-accent" />
                  </span>
                  <span className="mt-1.5 text-sm text-muted">
                    {x.industries.map((i) => industryMeta(i.industry)?.short).join(' · ')}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Block>

        <Block id="overview" eyebrow="Overview" title={`${c.name} at a glance`}>
          <Lead>{c.intro}</Lead>
        </Block>

        <Block id="industries" eyebrow="Industries" title="Industry highlights">
          <ul className="grid cellgrid sm:grid-cols-2">
            {c.highlights.map((h) => (
              <li key={h.industry} className="bg-card p-5">
                <SmartLink href={href.industry(h.industry)} className="font-display text-lg font-bold text-ink hover:text-accent-2">
                  {industryMeta(h.industry)?.name}
                </SmartLink>
                <p className="mt-1.5 leading-relaxed text-muted">{h.text}</p>
              </li>
            ))}
          </ul>
        </Block>

        <Block id="facts" eyebrow="Facts" title="Key figures">
          <FactList facts={c.facts} cite={cite} />
        </Block>
      </DetailBody>

      <Section tone="paper-2" className="border-t border-line">
        <Container className="max-w-4xl">
          <FaqList faqs={c.faqs} />
        </Container>
      </Section>
      <SourceList cite={cite} lastReviewed={c.lastReviewed} />
      <CtaBand ctx={ctx} />
      <JsonLd
        data={graph(
          serviceLd({
            name: `Genuine Cat parts supply in ${c.name}`,
            description: c.summary,
            path,
            serviceType: 'Supply of genuine Caterpillar parts, engines and components',
            areaServed: { type: 'Place', name: c.name },
          }),
        )}
      />
    </>
  )
}

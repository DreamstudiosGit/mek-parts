import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Breadcrumbs, citations, FactList, FaqList, SourceList } from '@/components/content-blocks'
import { CtaBand, QuoteButtons } from '@/components/cta'
import { Block, DetailBody, Lead, LinkGrid } from '@/components/detail'
import { ArrowRight } from '@/components/icons'
import { HeaderPhoto } from '@/components/header-photo'
import { JsonLd } from '@/components/json-ld'
import { SmartLink } from '@/components/smart-link'
import { Container, PageHeader, Section } from '@/components/ui'
import {
  categoryMeta,
  combosForIndustry,
  countriesForIndustry,
  countryMeta,
  engineMeta,
  getIndustries,
  getIndustry,
  guidesRelatedTo,
  href,
  industryMeta,
  machineMeta,
} from '@/lib/content/load'
import { graph, pageMetadata, serviceLd } from '@/lib/seo'

export const dynamicParams = false
export const generateStaticParams = () => getIndustries().map((i) => ({ slug: i.slug }))

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const i = getIndustry((await params).slug)
  if (!i) return {}
  return pageMetadata({ title: i.seo.title, description: i.seo.description, path: href.industry(i.slug) })
}

export default async function IndustryPage({ params }: Props) {
  const ind = getIndustry((await params).slug)
  if (!ind) notFound()
  const path = href.industry(ind.slug)
  const cite = citations(ind.facts.map((f) => f.source))
  const ctx = { topic: `Cat parts for ${ind.name.toLowerCase()}`, industry: ind.slug }
  const countries = countriesForIndustry(ind.slug)
  const combos = combosForIndustry(ind.slug)
  const guides = guidesRelatedTo('industries', ind.slug)

  return (
    <>
      <Breadcrumbs items={[{ name: 'Industries', path: '/industries/' }, { name: ind.name, path }]} />
      <PageHeader
        eyebrow="Industry"
        title={`Genuine Cat® parts for ${ind.name.toLowerCase()}`}
        lead={<p>{ind.summary}</p>}
        aside={<HeaderPhoto group="industries" slug={ind.slug} alt={`${ind.name} operation`} />}
      >
        <QuoteButtons ctx={ctx} dark />
      </PageHeader>

      <DetailBody cta={ctx} ctaHeading={`Parts for your ${ind.name.toLowerCase()} fleet`}>
        <Block id="overview" eyebrow="Overview" title={`${ind.name}: what keeps the fleet running`}>
          <Lead>{ind.intro}</Lead>
        </Block>

        <Block id="fleet" eyebrow="Fleet" title="Cat equipment in this industry">
          <ul className="divide-y divide-line border-y border-line">
            {ind.fleet.map((f) => (
              <li key={f.machineType}>
                <SmartLink href={href.machine(f.machineType)} className="group grid gap-2 py-4 sm:grid-cols-[14rem_minmax(0,1fr)_auto] sm:items-center sm:gap-6">
                  <span className="font-display text-lg font-bold text-ink group-hover:text-accent">
                    {machineMeta(f.machineType)?.name}
                  </span>
                  <span className="leading-relaxed text-muted">{f.note}</span>
                  <ArrowRight size={16} className="hidden text-line-2 group-hover:text-accent sm:block" />
                </SmartLink>
              </li>
            ))}
          </ul>
        </Block>

        <Block id="conditions" eyebrow="Operating conditions" title="What drives parts demand">
          <ul className="grid cellgrid sm:grid-cols-2">
            {ind.challenges.map((c, i) => (
              <li key={c.title} className="bg-card p-5">
                <p className="font-mono text-xs text-accent">{String(i + 1).padStart(2, '0')}</p>
                <h3 className="mt-2 font-display text-lg font-bold text-ink">{c.title}</h3>
                <p className="mt-1.5 leading-relaxed text-muted">{c.text}</p>
              </li>
            ))}
          </ul>
        </Block>

        <Block id="facts" eyebrow="Facts" title="Industry background">
          <FactList facts={ind.facts} cite={cite} />
        </Block>

        <Block id="engines" eyebrow="Engines" title="Engines in this industry">
          <LinkGrid cols={4} items={ind.engines.map((e) => ({ href: href.engine(e), label: engineMeta(e)?.name ?? e }))} />
        </Block>

        <Block id="parts" eyebrow="Parts" title="Most relevant part categories">
          <LinkGrid items={ind.partCategories.map((c) => ({ href: href.category(c), label: categoryMeta(c)?.name ?? c, meta: 'Parts' }))} />
        </Block>

        {(combos.length > 0 || countries.length > 0) && (
          <Block id="countries" eyebrow="Countries" title={`${ind.name} by country`}>
            {combos.length > 0 && (
              <div className="mb-6">
                <LinkGrid
                  cols={2}
                  items={combos.map((c) => ({
                    href: href.combo(c.country, c.industry),
                    label: `${countryMeta(c.country)?.name}: ${industryMeta(ind.slug)?.short ?? ind.name}`,
                    meta: 'Country focus',
                  }))}
                />
              </div>
            )}
            <LinkGrid cols={4} items={countries.map((c) => ({ href: href.country(c.slug), label: c.name }))} />
          </Block>
        )}

        {guides.length > 0 && (
          <Block id="guides" eyebrow="Guides" title="Further reading">
            <LinkGrid cols={2} items={guides.map((g) => ({ href: href.guide(g.slug), label: g.title, meta: 'Guide' }))} />
          </Block>
        )}
      </DetailBody>

      <Section tone="paper-2" className="border-t border-line">
        <Container className="max-w-4xl">
          <FaqList faqs={ind.faqs} title={`${ind.name} — FAQ`} />
        </Container>
      </Section>
      <SourceList cite={cite} lastReviewed={ind.lastReviewed} />
      <CtaBand ctx={ctx} />
      <JsonLd
        data={graph(
          serviceLd({
            name: `Genuine Cat parts for ${ind.name}`,
            description: ind.summary,
            path,
            serviceType: 'Supply of genuine Caterpillar parts',
          }),
        )}
      />
    </>
  )
}

import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Breadcrumbs, citations, Cite, FactList, FaqList, SourceList } from '@/components/content-blocks'
import { CtaBand, QuoteButtons } from '@/components/cta'
import { Block, DetailBody, Lead, LinkGrid } from '@/components/detail'
import { EquipmentGrid } from '@/components/equipment-grid'
import { ArrowRight } from '@/components/icons'
import { JsonLd } from '@/components/json-ld'
import { SmartLink } from '@/components/smart-link'
import { Container, PageHeader, Section } from '@/components/ui'
import { InteractiveMap } from '@/components/interactive-map'
import {
  combosForCountry,
  continentMeta,
  countryMeta,
  getCountries,
  getCountry,
  href,
  industryMeta,
} from '@/lib/content/load'
import { graph, pageMetadata, serviceLd } from '@/lib/seo'
import { FleetTable } from '@/components/verified-blocks'
import { fleetsFor } from '@/lib/verified'

export const dynamicParams = false
export const generateStaticParams = () =>
  getCountries().map((c) => ({ continent: countryMeta(c.slug)!.continent, country: c.slug }))

type Props = { params: Promise<{ continent: string; country: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = getCountry((await params).country)
  if (!c) return {}
  return pageMetadata({ title: c.seo.title, description: c.seo.description, path: href.country(c.slug) })
}

export default async function CountryPage({ params }: Props) {
  const { continent, country } = await params
  const c = getCountry(country)
  const meta = countryMeta(country)
  if (!c || !meta || meta.continent !== continent) notFound()
  const cont = continentMeta(continent)!
  const path = href.country(c.slug)
  const cite = citations([...c.facts.map((f) => f.source), ...c.logistics.sources])
  const ctx = { topic: 'genuine Cat parts', country: meta.iso2, countryName: c.name }
  const combos = combosForCountry(c.slug)
  const neighbours = c.neighbors.map((n) => countryMeta(n)).filter(Boolean)

  const fleets = fleetsFor(c.slug)

  return (
    <>
      <Breadcrumbs
        items={[
          { name: 'Regions', path: '/regions/' },
          { name: cont.name, path: href.continent(continent) },
          { name: c.name, path },
        ]}
      />
      <PageHeader
        eyebrow={`${cont.name} · ${meta.iso2}`}
        title={
          <>
            Genuine Cat® parts for <span className="text-accent-bright">{c.name}</span>
          </>
        }
        lead={<p>{c.summary}</p>}
        aside={
          <InteractiveMap compact focus={[c.slug, ...c.neighbors]} active={c.slug} label={`Map: ${c.name} and neighbouring markets`} />
        }
      >
        <QuoteButtons ctx={ctx} dark />
      </PageHeader>

      <DetailBody cta={ctx} ctaHeading={`Cat parts for ${c.name}`}>
        <Block id="overview" eyebrow="Overview" title={`MEK Parts in ${c.name}`}>
          <Lead>{c.intro}</Lead>
        </Block>

        <Block id="industries" eyebrow="Industries" title={`Industries driving demand in ${c.name}`}>
          <div className="space-y-4">
            {c.industries.map((i) => {
              const combo = combos.find((x) => x.industry === i.industry)
              return (
                <article key={i.industry} className="crop border border-line bg-card p-6">
                  <p className="eyebrow text-accent">{industryMeta(i.industry)?.name}</p>
                  <h3 className="mt-2 font-display text-2xl leading-tight font-bold text-ink">{i.headline}</h3>
                  <p className="mt-3 leading-relaxed text-ink-2">{i.text}</p>
                  {(i.regions.length > 0 || i.commodities.length > 0) && (
                    <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
                      {i.regions.length > 0 && (
                        <div>
                          <dt className="font-mono text-[0.68rem] tracking-wide text-muted uppercase">Regions</dt>
                          <dd className="mt-1 text-ink-2">{i.regions.join(' · ')}</dd>
                        </div>
                      )}
                      {i.commodities.length > 0 && (
                        <div>
                          <dt className="font-mono text-[0.68rem] tracking-wide text-muted uppercase">Commodities</dt>
                          <dd className="mt-1 text-ink-2">{i.commodities.join(' · ')}</dd>
                        </div>
                      )}
                    </dl>
                  )}
                  <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold">
                    {combo && (
                      <Link href={href.combo(c.slug, i.industry)} className="inline-flex items-center gap-1.5 text-accent-2 hover:underline">
                        {c.name} {industryMeta(i.industry)?.short.toLowerCase()} in depth <ArrowRight size={15} />
                      </Link>
                    )}
                    <SmartLink href={href.industry(i.industry)} className="inline-flex items-center gap-1.5 text-ink hover:text-accent-2">
                      {industryMeta(i.industry)?.name} parts <ArrowRight size={15} />
                    </SmartLink>
                  </div>
                </article>
              )
            })}
          </div>
        </Block>

        <Block id="facts" eyebrow="Facts" title={`${c.name} in figures`}>
          <FactList facts={c.facts} cite={cite} />
        </Block>

        <Block id="logistics" eyebrow="Logistics" title={`Getting parts to ${c.name}`}>
          <div className="grid cellgrid sm:grid-cols-2">
            <div className="bg-card p-5">
              <p className="font-mono text-[0.68rem] tracking-wide text-muted uppercase">
                {c.logistics.landlocked ? 'Landlocked — sea freight via' : 'Main seaports'}
              </p>
              <p className="mt-2 text-ink-2">{c.logistics.seaports.length ? c.logistics.seaports.join(' · ') : '—'}</p>
            </div>
            <div className="bg-card p-5">
              <p className="font-mono text-[0.68rem] tracking-wide text-muted uppercase">International airports (cargo)</p>
              <p className="mt-2 text-ink-2">{c.logistics.airports.join(' · ')}</p>
            </div>
          </div>
          <p className="mt-4 leading-relaxed text-ink-2">
            {c.logistics.note}
            {c.logistics.sources.map((s) => (
              <Cite key={s.url} n={cite.n(s)} />
            ))}
          </p>
          <p className="mt-3 text-sm text-muted">
            Shipping mode (air, sea or road), Incoterm and lead time are confirmed in each MEK Parts quote.
          </p>
        </Block>

        {fleets.length > 0 && (
          <Block id="fleets" eyebrow="Projects" title={`Equipment named for projects in ${c.name}`}>
            <FleetTable items={fleets} />
          </Block>
        )}

        <Block id="equipment" eyebrow="Equipment" title={`Cat machine types in ${c.name}’s industries`}>
          <EquipmentGrid industries={c.industries.map((i) => i.industry)} />
        </Block>

        {neighbours.length > 0 && (
          <Block id="neighbours" eyebrow="Nearby" title="Neighbouring markets">
            <LinkGrid cols={3} items={neighbours.map((n) => ({ href: href.country(n!.slug), label: n!.name }))} />
          </Block>
        )}
      </DetailBody>

      <Section tone="paper-2" className="border-t border-line">
        <Container className="max-w-4xl">
          <FaqList faqs={c.faqs} title={`Cat parts in ${c.name} — FAQ`} />
        </Container>
      </Section>
      <SourceList cite={cite} lastReviewed={c.lastReviewed} />
      <CtaBand ctx={ctx} title={`Genuine Cat parts for ${c.name}. Send the part numbers.`} />
      <JsonLd
        data={graph(
          serviceLd({
            name: `Genuine Cat parts supply to ${c.name}`,
            description: c.summary,
            path,
            serviceType: 'Supply of genuine Caterpillar parts, engines and components',
            areaServed: { type: 'Country', name: c.name },
          }),
        )}
      />
    </>
  )
}

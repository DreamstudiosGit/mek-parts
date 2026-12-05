import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Breadcrumbs, citations, Cite, FactList, FaqList, SourceList } from '@/components/content-blocks'
import { CtaBand, QuoteButtons } from '@/components/cta'
import { Block, DetailBody, Lead, LinkGrid } from '@/components/detail'
import { EquipmentGrid } from '@/components/equipment-grid'
import { ArrowRight } from '@/components/icons'
import { JsonLd } from '@/components/json-ld'
import { absoluteUrl } from '@/config/site'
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
import { datasetLd, graph, pageMetadata, serviceLd, webPageLd } from '@/lib/seo'
import { FleetTable } from '@/components/verified-blocks'
import { fleetsFor } from '@/lib/verified'
import { ActivitySection, indicatorSources } from '@/components/market/activity-section'
import { Demand, Deployments, Findings, Gaps, ImportRules, marketSources, Projects } from '@/components/market/analysis-sections'
import { MachineReference, MarketOverview, OnThisPage } from '@/components/market/overview'
import { TradeSection, tradeCsvPath, tradeSource } from '@/components/market/trade-section'
import { getIndicators, getMarketCountry, getMarketSources, getTrade, lastYear } from '@/lib/market/load'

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
  // Market analysis: shown only when imported trade data and a reviewed editorial file both exist.
  const market = getMarketCountry(c.slug)
  const trade = getTrade(c.slug)
  const indicators = market ? getIndicators(c.slug) : null
  const tradeSrc = trade ? tradeSource(trade) : null
  const indicatorSrc = indicators ? indicatorSources(indicators) : []
  // registered in the order the sections render, so the numbers rise down the page
  const cite = citations([
    ...(tradeSrc ? [tradeSrc] : []),
    ...(market ? marketSources(market, 'findings') : []),
    ...indicatorSrc,
    ...(market ? [...marketSources(market, 'series'), ...marketSources(market, 'projects'), ...marketSources(market, 'deployments'), ...marketSources(market, 'demand')] : []),
    ...c.facts.map((f) => f.source),
    ...c.logistics.sources,
    ...(market ? marketSources(market, 'rules') : []),
  ])
  const dataCite = { trade: tradeSrc ? cite.n(tradeSrc) : 0, indicators: [...new Set(indicatorSrc.slice(0, 1).map((x) => cite.n(x)))] }
  const ctx = { topic: 'genuine Cat parts', country: meta.iso2, countryName: c.name }
  const combos = combosForCountry(c.slug)
  const neighbours = c.neighbors.map((n) => countryMeta(n)).filter(Boolean)

  const fleets = fleetsFor(c.slug)
  const full = Boolean(market && trade)
  const toc = full
    ? [
        { id: 'market', label: 'Market overview' },
        { id: 'trade', label: 'Imports and exports' },
        { id: 'activity', label: 'Construction and mining activity' },
        ...(market!.projects.length ? [{ id: 'projects', label: 'Large projects' }] : []),
        { id: 'industries', label: 'Industries' },
        ...(market!.deployments.length ? [{ id: 'cat-equipment', label: 'Cat equipment on record' }] : []),
        ...(market!.demand.length ? [{ id: 'parts-demand', label: 'Parts demand' }] : []),
        { id: 'facts', label: `${c.name} in figures` },
        { id: 'logistics', label: 'Logistics and import rules' },
        ...(market!.gaps.length ? [{ id: 'gaps', label: 'What is not documented' }] : []),
      ]
    : []
  const csvPath = trade && getMarketSources()[trade.source]?.redistributable && market ? tradeCsvPath(c.slug) : undefined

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
          {toc.length > 0 && (
            <div className="mt-8">
              <OnThisPage items={toc} />
            </div>
          )}
        </Block>

        {market && trade && (
          <Block id="market" eyebrow="Market analysis" title={`The construction equipment market of ${c.name} in figures`}>
            <MarketOverview t={trade} m={market} cite={cite} />
            <div className="mt-8">
              <Findings m={market} cite={cite} dataCite={dataCite} />
            </div>
          </Block>
        )}

        {market && trade && (
          <Block id="trade" eyebrow="Trade data" title={`Imports and exports of construction machinery and parts, ${trade.years[0]}–${lastYear(trade)}`}>
            <TradeSection t={trade} cite={cite} />
          </Block>
        )}

        {market && (indicators || market.charts.length > 0) && (
          <Block id="activity" eyebrow="Activity" title={`Construction and mining activity in ${c.name}`}>
            <ActivitySection name={c.name} ind={indicators} market={market} cite={cite} />
          </Block>
        )}

        {market && market.projects.length > 0 && (
          <Block id="projects" eyebrow="Projects" title={`Large construction and mining projects in ${c.name}`}>
            <Projects m={market} cite={cite} />
          </Block>
        )}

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

        {market && market.deployments.length > 0 && (
          <Block id="cat-equipment" eyebrow="Equipment on record" title={`Caterpillar equipment named in publications for ${c.name}`}>
            <Deployments m={market} cite={cite} />
          </Block>
        )}

        {market && market.demand.length > 0 && (
          <Block id="parts-demand" eyebrow="Parts demand" title={`Where demand for Cat parts in ${c.name} comes from`}>
            <Demand m={market} cite={cite} dataCite={dataCite.trade} />
            {trade && (
              <div className="mt-10">
                <h3 className="font-display text-2xl leading-tight font-bold text-ink">Reference pages for the machine types imported most</h3>
                <div className="mt-5">
                  <MachineReference t={trade} cite={cite} />
                </div>
              </div>
            )}
          </Block>
        )}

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
          {market && market.importRules.length > 0 && (
            <div className="mt-10">
              <h3 id="import-rules" className="scroll-mt-28 font-display text-2xl leading-tight font-bold text-ink">
                Duties, VAT and product rules for parts entering {c.name}
              </h3>
              <div className="mt-5">
                <ImportRules m={market} cite={cite} />
              </div>
              <p className="mt-3 text-sm text-muted">
                A summary of published rules for orientation, not customs or tax advice. The rate and procedure that apply to a shipment are
                set by the customs declaration.
              </p>
            </div>
          )}
        </Block>

        {market && market.gaps.length > 0 && (
          <Block id="gaps" eyebrow="Limits" title={`What is not publicly documented for ${c.name}`}>
            <p className="mb-5 max-w-3xl leading-relaxed text-ink-2">
              These points were looked for and not found in a source that can be cited. They are listed instead of being filled with
              estimates.
            </p>
            <Gaps m={market} />
          </Block>
        )}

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
      <SourceList cite={cite} lastReviewed={market && market.lastReviewed > c.lastReviewed ? market.lastReviewed : c.lastReviewed} />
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
          market && trade
            ? webPageLd({
                path,
                title: c.seo.title,
                description: c.seo.description,
                dateModified: market.lastReviewed > c.lastReviewed ? market.lastReviewed : c.lastReviewed,
                about: { type: 'Country', name: c.name },
                mainEntityId: `${absoluteUrl(path)}#dataset`,
              })
            : null,
          market && trade
            ? datasetLd({
                path,
                name: `${c.name}: imports and exports of construction machinery and parts, ${trade.years[0]}–${lastYear(trade)}`,
                description: `Annual import and export values of ${c.name} for self-propelled earthmoving machinery (HS 8429), off-highway dumpers (HS 8704.10), other earthmoving, boring and mining machinery (HS 8430) and parts (HS 8431.41, 8431.42 and 8431.49), with partner countries, net mass and number of items, extracted from Eurostat's Comext database. Values are trade flows, not market size, unit sales or fleet figures.`,
                country: c.name,
                from: trade.years[0],
                to: lastYear(trade),
                dateModified: trade.dataset.updated.slice(0, 10),
                variables: ['Import value (EUR)', 'Export value (EUR)', 'Intra-EU and extra-EU value (EUR)', 'Net mass (tonnes)', 'Number of items', 'Partner country'],
                keywords: ['construction machinery trade', 'excavator imports', 'HS 8429', 'HS 8430', 'HS 8431', 'machinery parts imports', c.name],
                source: { name: `${trade.dataset.label} (${trade.dataset.id})`, publisher: 'Eurostat', url: tradeSrc!.url },
                licenseUrl: getMarketSources()[trade.source]?.licenceUrl,
                csvPath,
              })
            : null,
        )}
      />
    </>
  )
}

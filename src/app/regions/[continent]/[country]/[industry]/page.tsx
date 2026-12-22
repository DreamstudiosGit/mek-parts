import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Breadcrumbs, citations, Cite, FactList, FaqList, SourceList } from '@/components/content-blocks'
import { CtaBand, QuoteButtons } from '@/components/cta'
import { Block, DetailBody, Lead, LinkGrid } from '@/components/detail'
import { JsonLd } from '@/components/json-ld'
import { SmartLink } from '@/components/smart-link'
import { Container, PageHeader, Section } from '@/components/ui'
import {
  categoryMeta,
  continentMeta,
  countryMeta,
  engineMeta,
  getCombo,
  getIndustry,
  getLiveCombos,
  href,
  industryMeta,
  machineMeta,
} from '@/lib/content/load'
import { graph, pageMetadata, serviceLd } from '@/lib/seo'

export const dynamicParams = false
export const generateStaticParams = () =>
  getLiveCombos()
    .map((c) => ({ continent: countryMeta(c.country)!.continent, country: c.country, industry: c.industry }))

type Props = { params: Promise<{ continent: string; country: string; industry: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { country, industry } = await params
  const c = getCombo(country, industry)
  if (!c) return {}
  return pageMetadata({ title: c.seo.title, description: c.seo.description, path: href.combo(country, industry) })
}

export default async function ComboPage({ params }: Props) {
  const { continent, country, industry } = await params
  const combo = getCombo(country, industry)
  const cMeta = countryMeta(country)
  const iMeta = industryMeta(industry)
  if (!combo || !cMeta || !iMeta || cMeta.continent !== continent) notFound()
  const cont = continentMeta(continent)!
  const path = href.combo(country, industry)
  const cite = citations([...combo.operations.map((o) => o.source), ...combo.facts.map((f) => f.source)])
  const ctx = { topic: `Cat ${iMeta.short.toLowerCase()} parts`, country: cMeta.iso2, countryName: cMeta.name, industry }
  // part categories the industry page names for this industry
  const partCategories = getIndustry(industry)?.partCategories ?? []

  return (
    <>
      <Breadcrumbs
        items={[
          { name: 'Regions', path: '/regions/' },
          { name: cont.name, path: href.continent(continent) },
          { name: cMeta.name, path: href.country(country) },
          { name: iMeta.name, path },
        ]}
      />
      <PageHeader eyebrow={`${cMeta.name} · ${iMeta.name}`} title={combo.h1} lead={<p>{combo.summary}</p>}>
        <QuoteButtons ctx={ctx} dark />
      </PageHeader>

      <DetailBody cta={ctx} ctaHeading={`${iMeta.short} parts for ${cMeta.name}`}>
        <Block id="overview" eyebrow="Overview" title={`${iMeta.name} in ${cMeta.name}`}>
          <Lead>{combo.intro}</Lead>
        </Block>

        <Block id="operations" eyebrow="Operations" title="Notable operations and projects">
          <div className="relative overflow-x-auto border border-line bg-card">
            <table className="table-spec">
              <thead>
                <tr>
                  <th scope="col">Operation</th>
                  <th scope="col">Operator</th>
                  <th scope="col">Location</th>
                  <th scope="col">Focus</th>
                </tr>
              </thead>
              <tbody>
                {combo.operations.map((o) => (
                  <tr key={o.name}>
                    <td className="font-semibold text-ink">
                      {o.name}
                      <Cite n={cite.n(o.source)} />
                    </td>
                    <td className="text-ink-2">{o.operator ?? '—'}</td>
                    <td className="text-ink-2">{o.location ?? '—'}</td>
                    <td className="text-ink-2">{o.focus}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs text-muted">
            Listed for market context only. Inclusion does not imply a business relationship with MEK Parts.
          </p>
        </Block>

        <Block id="facts" eyebrow="Facts" title="Key figures">
          <FactList facts={combo.facts} cite={cite} />
        </Block>

        <Block id="equipment" eyebrow="Equipment" title="Cat equipment relevant to this market">
          <ul className="divide-y divide-line border-y border-line">
            {combo.equipment.map((e) => (
              <li key={e.machineType} className="grid gap-1 py-4 sm:grid-cols-[14rem_minmax(0,1fr)] sm:gap-6">
                <SmartLink href={href.machine(e.machineType)} className="font-display text-lg font-bold text-ink hover:text-accent-2">
                  {machineMeta(e.machineType)?.name}
                </SmartLink>
                <span className="leading-relaxed text-muted">{e.note}</span>
              </li>
            ))}
          </ul>
        </Block>

        {combo.engines.length > 0 && (
          <Block id="engines" eyebrow="Engines" title="Engines">
            <LinkGrid cols={4} items={combo.engines.map((e) => ({ href: href.engine(e), label: engineMeta(e)?.name ?? e }))} />
          </Block>
        )}

        {partCategories.length > 0 && (
          <Block id="parts" eyebrow="Parts" title={`Part categories for ${iMeta.name.toLowerCase()}`}>
            <LinkGrid cols={3} items={partCategories.map((c) => ({ href: href.category(c), label: categoryMeta(c)?.name ?? c }))} />
          </Block>
        )}

        <Block id="related" eyebrow="Related" title="More on this market">
          <LinkGrid
            cols={2}
            items={[
              { href: href.country(country), label: `Cat parts for ${cMeta.name}`, meta: 'Country' },
              { href: href.industry(industry), label: `${iMeta.name} parts`, meta: 'Industry' },
            ]}
          />
        </Block>
      </DetailBody>

      <Section tone="paper-2" className="border-t border-line">
        <Container>
          <FaqList faqs={combo.faqs} />
        </Container>
      </Section>
      <SourceList cite={cite} lastReviewed={combo.lastReviewed} />
      <CtaBand ctx={ctx} />
      <JsonLd
        data={graph(
          serviceLd({
            name: `Genuine Cat ${iMeta.short.toLowerCase()} parts for ${cMeta.name}`,
            description: combo.summary,
            path,
            serviceType: `Supply of genuine Caterpillar parts for ${iMeta.name.toLowerCase()}`,
            areaServed: { type: 'Country', name: cMeta.name },
          }),
        )}
      />
    </>
  )
}

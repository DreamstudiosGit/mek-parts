import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { AnswerBox, Breadcrumbs, citations, Cite, FactList, FaqList, SourceList, SpecTable } from '@/components/content-blocks'
import { CtaBand, QuoteButtons } from '@/components/cta'
import { Block, ChipList, DetailBody, Lead, LinkGrid } from '@/components/detail'
import { JsonLd } from '@/components/json-ld'
import { EngineModelList } from '@/components/kb/reference-links'
import { modelsWithEngine } from '@/lib/content/kb'
import { PartNumberTable } from '@/components/verified-blocks'
import { partNumbersFor } from '@/lib/verified'
import { PageHeader, Section, Container } from '@/components/ui'
import { getEngine, getEngines, guidesRelatedTo, href, industryMeta, modelsForEngine, getCategories } from '@/lib/content/load'
import { graph, pageMetadata, serviceLd } from '@/lib/seo'

export const dynamicParams = false
export const generateStaticParams = () => getEngines().map((e) => ({ slug: e.slug }))

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const e = getEngine((await params).slug)
  if (!e) return {}
  return pageMetadata({ title: e.seo.title, description: e.seo.description, path: href.engine(e.slug) })
}

const APP_LABEL: Record<string, string> = {
  machines: 'Machines',
  industrial: 'Industrial',
  'generator-sets': 'Generator sets',
  marine: 'Marine',
  'oil-and-gas': 'Oil & gas',
  'gas-compression': 'Gas compression',
  locomotive: 'Locomotive',
  petroleum: 'Petroleum',
}

export default async function EnginePage({ params }: Props) {
  const e = getEngine((await params).slug)
  if (!e) notFound()
  const models = modelsForEngine(e.slug)
  const short = e.name.replace(/^Cat /, '')
  const cite = citations([...e.specs.map((s) => s.source), ...models.map((m) => m.source), ...e.facts.map((f) => f.source)])
  const ctx = { topic: `${e.name} engine parts`, engine: e.slug }
  const numbers = partNumbersFor('engines', e.slug)
  const path = href.engine(e.slug)
  const guides = guidesRelatedTo('engines', e.slug)
  const engineCats = getCategories().filter((c) => c.engines.includes(e.slug as never))

  return (
    <>
      <Breadcrumbs items={[{ name: 'Engines', path: '/engines/' }, { name: e.name, path }]} />
      <PageHeader
        eyebrow={`Engine · ${e.fuel === 'gas' ? 'Gas' : e.fuel === 'dual-fuel' ? 'Dual fuel' : 'Diesel'} · ${e.applications.map((a) => APP_LABEL[a]).join(' · ')}`}
        title={
          <>
            {e.name} engine parts{' '}
            <span className="block text-fog">&amp; components</span>
          </>
        }
        lead={<p>{e.summary}</p>}
        aside={
          <div className="border border-white/15 bg-white/[0.03] p-6 backdrop-blur-sm">
            <p className="eyebrow text-fog">Data plate</p>
            <p className="mt-2 font-display text-6xl font-extrabold tracking-tight text-white">{short}</p>
            <dl className="mt-5 divide-y divide-white/10 border-t border-white/10 text-sm">
              {e.specs.slice(0, 4).map((s) => (
                <div key={s.label} className="flex justify-between gap-4 py-2.5">
                  <dt className="font-mono text-[0.7rem] tracking-wide text-fog uppercase">{s.label}</dt>
                  <dd className="text-right font-medium text-white">{s.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        }
      >
        <QuoteButtons ctx={ctx} dark />
      </PageHeader>

      <DetailBody cta={ctx} ctaHeading={`Need ${short} parts?`}>
        <Block id="overview" eyebrow="Overview" title={`Genuine parts for the ${e.name}`}>
          <Lead>{e.intro}</Lead>
        </Block>

        <Block id="specs" eyebrow="Specifications" title={`${short} at a glance`}>
          <SpecTable rows={e.specs} cite={cite} caption={`${e.name} specifications`} />
        </Block>

        {numbers.length > 0 && (
          <Block id="part-numbers" eyebrow="Part numbers" title={`Cat ${short} part numbers — examples`}>
            <PartNumberTable items={numbers} ctx={ctx} title={`Genuine Cat part numbers for the ${e.name}`} />
          </Block>
        )}

        <Block id="parts" eyebrow="Parts" title={`${short} parts MEK Parts can quote`}>
          <ChipList items={e.partGroups} />
          <p className="mt-5 text-sm leading-relaxed text-muted">
            Complete engines, long blocks and short blocks are quoted on request. Include the engine serial number prefix or
            arrangement number so the exact configuration can be matched.
          </p>
          {engineCats.length > 0 && (
            <div className="mt-6">
              <LinkGrid items={engineCats.map((c) => ({ href: href.category(c.slug), label: c.name, meta: 'Part category' }))} />
            </div>
          )}
        </Block>

        {models.length > 0 && (
          <Block id="machines" eyebrow="Applications" title={`Cat machines with the ${short} engine`}>
            <div className="relative overflow-x-auto border border-line bg-card">
              <table className="table-spec">
                <thead>
                  <tr>
                    <th scope="col">Model</th>
                    <th scope="col">Machine type</th>
                    <th scope="col">Engine</th>
                    <th scope="col">Range</th>
                  </tr>
                </thead>
                <tbody>
                  {models.map((m) => (
                    <tr key={`${m.machineType}-${m.model}`}>
                      <td className="font-mono font-medium text-ink">Cat {m.model}</td>
                      <td>
                        <Link className="link" href={href.machine(m.machineType)}>
                          {m.machineName}
                        </Link>
                      </td>
                      <td>
                        {m.engine}
                        <Cite n={cite.n(m.source)} />
                      </td>
                      <td className="text-muted">{m.status === 'current' ? 'Current' : 'Legacy'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Block>
        )}

        {modelsWithEngine(e.slug).length > 0 && (
          <Block id="model-generations" eyebrow="Model reference" title={`Model generations with the ${short} engine`}>
            <p className="mb-5 max-w-3xl leading-relaxed text-ink-2">
              Each generation page lists production years, serial number prefixes, specifications and the genuine Cat part numbers documented for it.
            </p>
            <EngineModelList models={modelsWithEngine(e.slug)} />
          </Block>
        )}

        <Block id="facts" eyebrow="Facts" title={`What to know about the ${short}`}>
          <FactList facts={e.facts} cite={cite} />
        </Block>

        <Block id="industries" eyebrow="Industries" title="Where this engine works">
          <LinkGrid
            items={e.industries.map((i) => ({ href: href.industry(i), label: industryMeta(i)?.name ?? i, meta: 'Industry' }))}
          />
        </Block>

        {guides.length > 0 && (
          <Block id="guides" eyebrow="Guides" title="Further reading">
            <LinkGrid cols={2} items={guides.map((g) => ({ href: href.guide(g.slug), label: g.title, meta: 'Guide' }))} />
          </Block>
        )}

        <AnswerBox label="Quote checklist">
          Send the {short} engine serial number (or the first three characters), the arrangement number from the engine
          information plate, part numbers if known, quantities and the delivery country.
        </AnswerBox>
      </DetailBody>

      <Section tone="paper-2" className="border-t border-line">
        <Container className="max-w-4xl">
          <FaqList faqs={e.faqs} title={`${short} parts — FAQ`} />
        </Container>
      </Section>
      <SourceList cite={cite} lastReviewed={e.lastReviewed} />
      <CtaBand ctx={ctx} title={`Request a quote for ${e.name} parts.`} />
      <JsonLd
        data={graph(
          serviceLd({
            name: `Genuine ${e.name} engine parts`,
            description: e.summary,
            path,
            serviceType: 'Supply of genuine Caterpillar engine parts and components',
          }),
        )}
      />
    </>
  )
}

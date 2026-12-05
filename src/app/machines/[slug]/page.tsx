import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Breadcrumbs, citations, Cite, FactList, FaqList, SourceList } from '@/components/content-blocks'
import { CtaBand, QuoteButtons } from '@/components/cta'
import { Block, DetailBody, Lead, LinkGrid } from '@/components/detail'
import { HeaderPhoto } from '@/components/header-photo'
import { JsonLd } from '@/components/json-ld'
import { FamilyIndex } from '@/components/kb/reference-links'
import { familiesForMachineType, getModels, kbHref } from '@/lib/content/kb'
import { PartNumberTable } from '@/components/verified-blocks'
import { partNumbersFor } from '@/lib/verified'
import { Container, PageHeader, Section } from '@/components/ui'
import {
  categoryMeta,
  getMachineType,
  getMachineTypes,
  guidesRelatedTo,
  href,
  industryMeta,
  machineMeta,
} from '@/lib/content/load'
import { isLiveHref } from '@/lib/routes'
import { graph, pageMetadata, serviceLd } from '@/lib/seo'

export const dynamicParams = false
export const generateStaticParams = () => getMachineTypes().map((m) => ({ slug: m.slug }))

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const m = getMachineType((await params).slug)
  if (!m) return {}
  return pageMetadata({ title: m.seo.title, description: m.seo.description, path: href.machine(m.slug) })
}

export default async function MachineTypePage({ params }: Props) {
  const m = getMachineType((await params).slug)
  if (!m) notFound()
  const path = href.machine(m.slug)
  const cite = citations([...m.models.map((x) => x.source), ...m.facts.map((f) => f.source)])
  const ctx = { topic: `Cat ${m.name.toLowerCase()} parts`, machine: m.slug }
  const numbers = partNumbersFor('machines', m.slug)
  const guides = guidesRelatedTo('machineTypes', m.slug)
  const families = familiesForMachineType(m.slug)
  // model generations of this machine type that have their own reference page, by designation
  const modelPages = new Map(getModels().filter((x) => x.machineType === m.slug).map((x) => [x.designation.toLowerCase(), x]))
  const current = m.models.filter((x) => x.status === 'current')
  const legacy = m.models.filter((x) => x.status === 'legacy')

  const modelTable = (rows: typeof m.models, caption: string) => (
    <div className="relative overflow-x-auto border border-line bg-card">
      <table className="table-spec">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr>
            <th scope="col">Model</th>
            <th scope="col">Engine</th>
            <th scope="col">Key spec</th>
            <th scope="col">
              <span className="sr-only">Quote</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((x) => (
            <tr key={x.model}>
              <th scope="row" className="font-mono font-medium whitespace-nowrap text-ink">
                {modelPages.has(x.model.toLowerCase()) ? (
                  <Link href={kbHref.model(modelPages.get(x.model.toLowerCase())!)} className="link">
                    Cat {x.model}
                  </Link>
                ) : (
                  <>Cat {x.model}</>
                )}
              </th>
              <td>
                {x.engineSlug && isLiveHref(href.engine(x.engineSlug)) ? (
                  <Link href={href.engine(x.engineSlug)} className="link">
                    {x.engine}
                  </Link>
                ) : (
                  x.engine
                )}
                <Cite n={cite.n(x.source)} />
              </td>
              <td className="text-ink-2">{x.keySpec ? `${x.keySpec.label}: ${x.keySpec.value}` : '—'}</td>
              <td className="text-right whitespace-nowrap">
                <Link
                  href={`/request-a-quote/?machine=${m.slug}&model=${encodeURIComponent(x.model)}`}
                  className="text-sm font-semibold text-accent hover:underline"
                >
                  Quote parts<span className="sr-only"> for Cat {x.model}</span> <span aria-hidden="true">→</span>
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )

  return (
    <>
      <Breadcrumbs items={[{ name: 'Machine parts', path: '/machines/' }, { name: m.name, path }]} />
      <PageHeader
        eyebrow={`Machine type · ${m.models.length} Cat models`}
        title={`Genuine parts for Cat® ${m.name.toLowerCase()}`}
        lead={<p>{m.summary}</p>}
        aside={
          <div className="space-y-4">
            <HeaderPhoto group="machines" slug={m.slug} alt={`Cat ${machineMeta(m.slug)?.singular ?? m.name}`} />
            <div className="border border-white/15 bg-white/[0.03] p-5">
              <p className="eyebrow text-fog">Models on this page</p>
              <p className="mt-3 flex flex-wrap gap-2">
                {m.models.slice(0, 12).map((x) => (
                  <span key={x.model} className="border border-white/15 px-2 py-1 font-mono text-xs text-white">
                    {x.model}
                  </span>
                ))}
              </p>
            </div>
          </div>
        }
      >
        <QuoteButtons ctx={ctx} dark />
      </PageHeader>

      <DetailBody cta={ctx} ctaHeading={`Parts for your Cat ${machineMeta(m.slug)?.singular ?? m.name.toLowerCase()}`}>
        <Block id="overview" eyebrow="Overview" title={`${m.name}: what MEK Parts supplies`}>
          <Lead>{m.intro}</Lead>
        </Block>

        {current.length > 0 && (
          <Block id="models" eyebrow="Models & engines" title={`Current Cat ${m.name.toLowerCase()}`}>
            {modelTable(current, `Current Cat ${m.name} models and engines`)}
          </Block>
        )}
        {legacy.length > 0 && (
          <Block id="legacy" eyebrow="Legacy models" title="Earlier models still in the field">
            {modelTable(legacy, `Legacy Cat ${m.name} models and engines`)}
          </Block>
        )}

        {families.length > 0 && (
          <Block id="model-histories" eyebrow="Model reference" title={`Cat ${m.name.toLowerCase()} by generation`}>
            <p className="mb-5 max-w-3xl leading-relaxed text-ink-2">
              Production years, engines, serial number prefixes, specifications and genuine Cat part numbers by model generation, each
              figure with its source.
            </p>
            <FamilyIndex families={families} />
          </Block>
        )}

        <Block id="wear" eyebrow="Wear points" title={`Where ${m.name.toLowerCase()} need parts`}>
          <ul className="grid cellgrid sm:grid-cols-2">
            {m.wearPoints.map((w, i) => (
              <li key={w.title} className="bg-card p-5">
                <p className="font-mono text-xs text-accent">{String(i + 1).padStart(2, '0')}</p>
                <h3 className="mt-2 font-display text-lg font-bold text-ink">{w.title}</h3>
                <p className="mt-1.5 leading-relaxed text-muted">{w.text}</p>
              </li>
            ))}
          </ul>
        </Block>

        {numbers.length > 0 && (
          <Block id="part-numbers" eyebrow="Part numbers" title={`Part numbers for Cat ${m.name.toLowerCase()} — examples`}>
            <PartNumberTable items={numbers} ctx={ctx} title={`Genuine Cat part numbers for ${m.name.toLowerCase()}`} />
          </Block>
        )}

        <Block id="categories" eyebrow="Part categories" title="Relevant part categories">
          <LinkGrid items={m.partCategories.map((c) => ({ href: href.category(c), label: categoryMeta(c)?.name ?? c, meta: 'Parts' }))} />
        </Block>

        <Block id="facts" eyebrow="Facts" title="Background">
          <FactList facts={m.facts} cite={cite} />
        </Block>

        <Block id="industries" eyebrow="Industries" title="Typical industries">
          <LinkGrid items={m.industries.map((i) => ({ href: href.industry(i), label: industryMeta(i)?.name ?? i, meta: 'Industry' }))} />
        </Block>

        {guides.length > 0 && (
          <Block id="guides" eyebrow="Guides" title="Further reading">
            <LinkGrid cols={2} items={guides.map((g) => ({ href: href.guide(g.slug), label: g.title, meta: 'Guide' }))} />
          </Block>
        )}
      </DetailBody>

      <Section tone="paper-2" className="border-t border-line">
        <Container className="max-w-4xl">
          <FaqList faqs={m.faqs} title={`${m.name} parts — FAQ`} />
        </Container>
      </Section>
      <SourceList cite={cite} lastReviewed={m.lastReviewed} />
      <CtaBand ctx={ctx} title={`Request a quote for Cat ${m.name.toLowerCase()} parts.`} />
      <JsonLd
        data={graph(
          serviceLd({
            name: `Genuine parts for Cat ${m.name}`,
            description: m.summary,
            path,
            serviceType: 'Supply of genuine Caterpillar machine parts',
          }),
        )}
      />
    </>
  )
}

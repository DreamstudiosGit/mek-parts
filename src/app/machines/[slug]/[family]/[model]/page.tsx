import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Breadcrumbs, citations, FaqList, SourceList } from '@/components/content-blocks'
import { CtaBand, QuoteButtons } from '@/components/cta'
import { Block, DetailBody, Lead, LinkGrid } from '@/components/detail'
import { JsonLd } from '@/components/json-ld'
import { CERTAINTY, Cites } from '@/components/kb/model-bits'
import { ModelAside, ModelSwitcher } from '@/components/kb/model-header'
import { ModelParts } from '@/components/kb/model-parts'
import { ModelChanges, ModelEngines, ModelPrefixTable, ModelSpecs, ModelVariants, modelRenderSources } from '@/components/kb/model-tables'
import { DataGaps, DemandLegend, Tag } from '@/components/kb/shared'
import { Container, PageHeader, Section } from '@/components/ui'
import {
  getFamily,
  getModel,
  getModels,
  kbHref,
  keyFigureMeta,
  linkedModel,
  machineSingular,
  modelsOfFamily,
  productionLabel,
} from '@/lib/content/kb'
import type { Model } from '@/lib/content/kb-schema'
import { categoryMeta, engineMeta, exists, guidesRelatedTo, href, machineMeta } from '@/lib/content/load'
import { quoteHref } from '@/lib/quote'
import { isLiveHref } from '@/lib/routes'
import { graph, modelLdId, pageMetadata, productModelLd, techArticleLd } from '@/lib/seo'

export const dynamicParams = false
export const generateStaticParams = () => getModels().map((m) => ({ slug: m.machineType, family: m.family, model: m.slug }))

type Props = { params: Promise<{ slug: string; family: string; model: string }> }

const PREFIX_GUIDE = 'find-cat-serial-number-prefix'

async function load(params: Props['params']) {
  const { slug, family, model } = await params
  const m = getModel(model)
  if (!m || m.family !== family || m.machineType !== slug) return undefined
  const f = getFamily(m.family)
  return f ? { m, f } : undefined
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const x = await load(params)
  if (!x) return {}
  return pageMetadata({ title: x.m.seo.title, description: x.m.seo.description, path: kbHref.model(x.m), type: 'article' })
}

function headline(m: Model, reg: boolean) {
  const topics = m.serialPrefixes.length ? 'specifications, serial number prefixes and parts' : 'specifications and parts'
  return `${reg ? 'Cat®' : 'Cat'} ${m.designation} ${machineSingular(m.machineType)}: ${topics}`
}

export default async function ModelPage({ params }: Props) {
  const x = await load(params)
  if (!x) notFound()
  const { m, f } = x

  const path = kbHref.model(m)
  const familyPath = kbHref.family(f)
  const siblings = modelsOfFamily(f.slug)
  const prev = linkedModel(m.predecessor)
  const next = linkedModel(m.successor)
  const typeName = machineMeta(m.machineType)?.name ?? 'Machines'
  const cite = citations(modelRenderSources(m))
  const ctx = { topic: `parts for the Cat ${m.designation}`, machine: m.machineType, model: m.designation }
  const certainty = CERTAINTY[m.production.certainty]
  const hasYears = m.production.from !== null || m.production.to !== null
  const yearsLabel = productionLabel(m)
  const partCategories = [...new Set(m.parts.map((p) => p.category))]
  const engineSlugs = [...new Set(m.engines.map((e) => e.engineSlug).filter((s): s is NonNullable<typeof s> => Boolean(s)))]
  const guides = guidesRelatedTo('machineTypes', m.machineType)
  const prefixGuide = exists.guide(PREFIX_GUIDE) ? href.guide(PREFIX_GUIDE) : null

  const eyebrow = [
    m.generation,
    hasYears ? yearsLabel : m.production.ongoing ? null : 'Years not documented',
    m.status === 'current' ? 'Current model' : m.status === 'legacy' ? 'Legacy model' : null,
  ]
    .filter(Boolean)
    .join(' · ')

  return (
    <>
      <Breadcrumbs
        items={[
          { name: 'Machine parts', path: '/machines/' },
          { name: typeName, path: href.machine(m.machineType) },
          { name: f.name, path: familyPath },
          { name: m.designation, path },
        ]}
      />
      <PageHeader eyebrow={eyebrow} title={headline(m, true)} lead={<p>{m.summary}</p>} aside={<ModelAside model={m} />}>
        <QuoteButtons ctx={ctx} dark />
      </PageHeader>
      <ModelSwitcher model={m} siblings={siblings} familyName={f.name} />

      <DetailBody cta={ctx} ctaHeading={`Parts for your Cat ${m.designation}`}>
        <Block id="overview" eyebrow="Overview" title={`The Cat ${m.designation} in the ${f.name} family`}>
          <div className="space-y-5">
            {m.intro.split(/\n{2,}/).map((p, i) => (
              <Lead key={i}>{p}</Lead>
            ))}
          </div>
        </Block>

        <Block id="production" eyebrow="Production" title="Production years">
          <div className="border border-line bg-card">
            <dl className="grid divide-y divide-line sm:grid-cols-3 sm:divide-x sm:divide-y-0">
              <div className="p-5">
                <dt className="eyebrow text-muted">Years</dt>
                <dd className="mt-2 font-mono text-xl font-medium text-ink">
                  {hasYears ? yearsLabel : 'Not documented'}
                  <Cites sources={m.production.sources} cite={cite} />
                </dd>
              </div>
              <div className="p-5">
                <dt className="eyebrow text-muted">Status</dt>
                <dd className="mt-2 text-ink">
                  {m.status === 'current'
                    ? 'On the current Cat range'
                    : m.status === 'legacy'
                      ? 'Legacy model, no longer on the current range'
                      : 'Not documented: no source says whether it is still offered'}
                </dd>
              </div>
              <div className="p-5">
                <dt className="eyebrow text-muted">Data basis</dt>
                <dd className="mt-2">
                  <span title={certainty.text}>
                    <Tag tone={certainty.tone}>{certainty.label}</Tag>
                  </span>
                </dd>
              </div>
            </dl>
            <p className="border-t border-line p-5 leading-relaxed text-ink-2">{m.production.basis}</p>
          </div>
        </Block>

        <Block id="engines" eyebrow="Engine" title={m.engines.length > 1 ? `Engines in the Cat ${m.designation}` : `Engine in the Cat ${m.designation}`}>
          <ModelEngines model={m} cite={cite} />
        </Block>

        <Block id="specifications" eyebrow="Specifications" title={`Cat ${m.designation} specifications`}>
          <ModelSpecs model={m} cite={cite} />
          <p className="mt-3 text-sm text-muted">
            Values as printed by the cited source. Where a source names the configuration a figure was measured on, it is shown under the
            value.
          </p>
        </Block>

        {m.variants.length > 0 && (
          <Block id="variants" eyebrow="Variants" title={`${m.designation} variants`}>
            <ModelVariants model={m} cite={cite} />
          </Block>
        )}

        {m.changes.length > 0 && (
          <Block id="changes" eyebrow="Changes" title={m.predecessor ? `What changed from the ${m.predecessor.designation}` : 'What changed'}>
            <ModelChanges model={m} cite={cite} />
          </Block>
        )}

        <Block id="serial-prefixes" eyebrow="Serial number prefixes" title={`Cat ${m.designation} serial number prefixes`}>
          {m.serialPrefixes.length > 0 ? (
            <ModelPrefixTable model={m} cite={cite} />
          ) : (
            <p className="max-w-3xl leading-relaxed text-ink-2">
              No serial number prefix of the {m.designation} could be tied to a published source yet. Send the full serial number from the
              product identification plate with the quote request.
            </p>
          )}
          <p className="mt-4 max-w-3xl text-sm leading-relaxed text-muted">
            Cat parts books and service literature are organised by serial number prefix and serial range, so the prefix is the first check
            when matching a part to a machine.
            {(isLiveHref(kbHref.prefixes) || prefixGuide) && ' '}
            {isLiveHref(kbHref.prefixes) && (
              <>
                <Link href={kbHref.prefixes} className="link font-semibold text-ink">
                  Serial number prefix lookup
                </Link>
                {prefixGuide ? ' · ' : '.'}
              </>
            )}
            {prefixGuide && (
              <>
                <Link href={prefixGuide} className="link font-semibold text-ink">
                  How to find the serial number prefix
                </Link>
                .
              </>
            )}
          </p>
        </Block>

        <Block id="part-numbers" eyebrow="Part numbers" title={`Genuine Cat part numbers for the ${m.designation}`}>
          {m.parts.length > 0 ? (
            <>
              <ModelParts model={m} cite={cite} />
              <DemandLegend className="mt-8 border-t border-line pt-6" />
              <p className="mt-6 max-w-3xl text-sm leading-relaxed text-ink-2">
                Caterpillar supersedes part numbers over time, and fitment can change within a generation at a serial break. The serial
                number of the machine decides which number applies; MEK Parts checks it with every quote.
                {isLiveHref(kbHref.method) && (
                  <>
                    {' '}
                    <Link href={kbHref.method} className="link font-semibold text-ink">
                      How these numbers are sourced
                    </Link>
                    .
                  </>
                )}
              </p>
            </>
          ) : (
            <div className="border border-dashed border-line-2 bg-paper-2 p-5 sm:p-6">
              <p className="max-w-3xl leading-relaxed text-ink-2">
                No part number could be verified against a Caterpillar or Cat-dealer source for this generation yet, so none is listed here.
                MEK Parts quotes genuine Cat parts for the {m.designation} from the machine serial number or the part numbers on the old
                parts.
              </p>
              <Link href={quoteHref(ctx)} className="btn btn-navy mt-5">
                Request a quote for the {m.designation}
              </Link>
            </div>
          )}
        </Block>

        <DataGaps items={m.dataGaps} />

        <Block id="related" eyebrow="Related" title="Related pages">
          <div className="space-y-6">
            <LinkGrid
              cols={2}
              items={[
                { href: familyPath, label: `${f.name}: all generations`, meta: 'Model history' },
                ...(prev ? [{ href: kbHref.model(prev), label: `Cat ${prev.designation}`, meta: 'Predecessor' }] : []),
                ...(next ? [{ href: kbHref.model(next), label: `Cat ${next.designation}`, meta: 'Successor' }] : []),
                ...engineSlugs.filter((s) => exists.engine(s)).map((s) => ({ href: href.engine(s), label: `${engineMeta(s)?.name ?? s} engine parts`, meta: 'Engine' })),
                { href: href.machine(m.machineType), label: `Parts for Cat ${typeName.toLowerCase()}`, meta: 'Machine type' },
              ]}
            />
            {partCategories.length > 0 && (
              <LinkGrid items={partCategories.map((c) => ({ href: href.category(c), label: categoryMeta(c)?.name ?? c, meta: 'Part category' }))} />
            )}
            {guides.length > 0 && <LinkGrid cols={2} items={guides.map((g) => ({ href: href.guide(g.slug), label: g.title, meta: 'Guide' }))} />}
          </div>
        </Block>
      </DetailBody>

      <Section tone="paper-2" className="border-t border-line">
        <Container className="max-w-4xl">
          <FaqList faqs={m.faqs} title={`Cat ${m.designation} — FAQ`} />
        </Container>
      </Section>
      <SourceList cite={cite} lastReviewed={m.lastReviewed} />
      <CtaBand ctx={ctx} title={`Request a quote for Cat ${m.designation} parts.`} />
      <JsonLd
        data={graph(
          productModelLd({
            path,
            name: m.fullName,
            description: m.summary,
            alternateNames: m.aliases,
            category: machineMeta(m.machineType)?.singular ?? typeName,
            productionFrom: m.production.from,
            familyName: f.name,
            familyPath,
            predecessorPath: prev ? kbHref.model(prev) : undefined,
            successorPath: next ? kbHref.model(next) : undefined,
            properties: [
              ...m.keyFigures.map((k) => ({ name: keyFigureMeta(k.key).label, value: k.value })),
              ...(m.engines[0] ? [{ name: 'Engine', value: m.engines[0].name }] : []),
              ...(hasYears ? [{ name: 'Production', value: yearsLabel }] : []),
            ],
          }),
          techArticleLd({
            title: headline(m, false),
            description: m.seo.description,
            path,
            dateModified: m.lastReviewed,
            aboutId: modelLdId(path),
            citations: cite.list,
          }),
        )}
      />
    </>
  )
}

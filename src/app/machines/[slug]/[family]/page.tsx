import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { AnswerBox, Breadcrumbs, citations, FactList, FaqList, SourceList } from '@/components/content-blocks'
import { CtaBand, QuoteButtons } from '@/components/cta'
import { Block, DetailBody, Lead, LinkGrid } from '@/components/detail'
import { JsonLd } from '@/components/json-ld'
import { compareSources, FamilyCompare } from '@/components/kb/family-compare'
import { FamilyGenerations, FamilyPartsMatrix, FamilyPrefixes } from '@/components/kb/family-sections'
import { FamilyTimeline } from '@/components/kb/family-timeline'
import { bareName, plural, withReg } from '@/components/kb/model-bits'
import { DataGaps } from '@/components/kb/shared'
import { Container, PageHeader, Section } from '@/components/ui'
import {
  comparableFigures,
  familySources,
  familySpan,
  getFamilies,
  getFamily,
  kbHref,
  machineSingular,
  modelsOfFamily,
  partsMatrix,
  productionLabel,
} from '@/lib/content/kb'
import type { Family, Model } from '@/lib/content/kb-schema'
import { categoryMeta, getGuide, getMachineType, href, machineMeta } from '@/lib/content/load'
import { isLiveHref } from '@/lib/routes'
import { graph, itemListLd, pageMetadata, techArticleLd } from '@/lib/seo'

export const dynamicParams = false
export const generateStaticParams = () => getFamilies().map((f) => ({ slug: f.machineType, family: f.slug }))

type Props = { params: Promise<{ slug: string; family: string }> }

async function load(params: Props['params']) {
  const { slug, family } = await params
  const f = getFamily(family)
  return f && f.machineType === slug ? f : undefined
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const f = await load(params)
  if (!f) return {}
  return pageMetadata({
    title: f.seo.title,
    description: f.seo.description,
    path: kbHref.family(f),
    type: 'article',
  })
}

/** Neutral headline: the reference covers the generations it has sources for, not necessarily the whole line. */
function headline(f: Family, models: Model[], reg: boolean) {
  const name = reg ? withReg(f.name) : f.name
  const topics = models.some((m) => m.serialPrefixes.length > 0)
    ? 'generations, serial number prefixes and part numbers'
    : 'generations and part numbers'
  return `${name} ${machineSingular(f.machineType)}: ${topics}`
}

export default async function FamilyPage({ params }: Props) {
  const f = await load(params)
  if (!f) notFound()

  const path = kbHref.family(f)
  const models = modelsOfFamily(f.slug)
  const span = familySpan(f.slug)
  const figures = comparableFigures(f.slug)
  const matrix = partsMatrix(f.slug)
  const prefixModels = models.filter((m) => m.serialPrefixes.length > 0)
  const machine = getMachineType(f.machineType)
  const typeName = machineMeta(f.machineType)?.name ?? machine?.name ?? 'Machines'
  const short = bareName(f.name)
  const guides = f.relatedGuides.map((g) => getGuide(g)).filter((g) => g !== undefined)

  // one registry for the page, in render order: timeline milestones, comparison table, prefixes, facts
  const cite = citations([
    ...f.milestones.map((x) => x.source),
    ...compareSources(models, figures),
    ...prefixModels.flatMap((m) => m.serialPrefixes.map((p) => p.source)),
    ...familySources(f),
  ])
  const ctx = { topic: `parts for the ${f.name}`, machine: f.machineType, model: f.name.replace(/^Cat\s+/, '') }

  const years = span ? (span.ongoing ? `${span.from}–today` : span.from === span.to ? String(span.from) : `${span.from}–${span.to}`) : null
  const eyebrow = ['Model history', `${plural(models.length, 'generation')} documented`, years].filter(Boolean).join(' · ')

  return (
    <>
      <Breadcrumbs
        items={[
          { name: 'Machine parts', path: '/machines/' },
          { name: typeName, path: href.machine(f.machineType) },
          { name: f.name, path },
        ]}
      />
      <PageHeader
        eyebrow={eyebrow}
        title={headline(f, models, true)}
        lead={<p>{f.summary}</p>}
        aside={
          <nav aria-label={`Generations of the ${f.name}`} className="border border-white/15 bg-white/[0.03] p-5 backdrop-blur-sm">
            <p className="eyebrow text-fog">Generations</p>
            <ol className="mt-3 divide-y divide-white/10 border-t border-white/10">
              {models.map((m) => (
                <li key={m.slug}>
                  <Link href={kbHref.model(m)} className="group flex items-baseline justify-between gap-4 py-2.5">
                    <span className="font-mono text-sm font-semibold text-white group-hover:text-accent-bright">{m.designation}</span>
                    <span className="flex items-baseline gap-2 font-mono text-xs text-fog">
                      {productionLabel(m)}
                      <span aria-hidden="true" className="text-white/40 group-hover:text-accent-bright">
                        →
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
          </nav>
        }
      >
        <QuoteButtons ctx={ctx} dark />
      </PageHeader>

      <DetailBody cta={ctx} ctaHeading={`Parts for your ${f.name}`}>
        <Block id="overview" eyebrow="Overview" title={`${f.name}: ${f.sizeClass}`}>
          <div className="space-y-5">
            {f.intro.split(/\n{2,}/).map((p, i) => (
              <Lead key={i}>{p}</Lead>
            ))}
          </div>
          <div className="mt-8">
            <AnswerBox label="Which generation is it?">
              The designation on the machine does not always show the generation letter. The serial number prefix, the first three characters of the
              serial number, identifies it.{' '}
              {prefixModels.length > 0
                ? 'Look it up in the prefix table on this page, or send the full serial number with the quote request.'
                : 'Send the full serial number with the quote request so the generation can be confirmed.'}
            </AnswerBox>
          </div>
        </Block>
      </DetailBody>

      <FamilyTimeline family={f} models={models} cite={cite} />

      <div className="bg-paper py-14 sm:py-16 lg:py-20">
        <Container className="space-y-16 sm:space-y-20">
          {models.length > 1 && (
            <Block id="compare" eyebrow="Comparison" title="Generations compared">
              <FamilyCompare familyName={f.name} models={models} figures={figures} cite={cite} />
            </Block>
          )}

          <Block
            id="generations"
            eyebrow="Generations"
            title={models.length > 1 ? `All ${short} generations` : `The ${short} generation documented so far`}
          >
            <FamilyGenerations models={models} />
          </Block>

          {matrix.length > 0 && (
            <Block id="service-parts" eyebrow="Part numbers" title="Service parts across generations">
              <p className="mb-6 max-w-3xl leading-relaxed text-ink-2">
                Genuine Cat numbers documented for the same service position on more than one generation. Each number applies to the serial ranges
                named on the generation page; check the serial number before ordering.
              </p>
              <FamilyPartsMatrix familyName={f.name} models={models} rows={matrix} />
            </Block>
          )}

          {prefixModels.length > 0 && (
            <Block id="serial-prefixes" eyebrow="Serial number prefixes" title={`${f.name} serial number prefixes`}>
              <FamilyPrefixes familyName={f.name} models={prefixModels} cite={cite} />
              {isLiveHref(kbHref.prefixes) && (
                <p className="mt-4 text-sm text-muted">
                  All documented prefixes across Cat machines:{' '}
                  <Link href={kbHref.prefixes} className="link font-semibold text-ink">
                    serial number prefix lookup
                  </Link>
                  .
                </p>
              )}
            </Block>
          )}

          <div className="max-w-4xl space-y-16">
            {f.facts.length > 0 && (
              <Block id="facts" eyebrow="Facts" title={`What to know about the ${short}`}>
                <FactList facts={f.facts} cite={cite} />
              </Block>
            )}

            <DataGaps items={f.dataGaps} />

            <Block id="related" eyebrow="Related" title="Further reading and part categories">
              <div className="space-y-6">
                <LinkGrid
                  cols={2}
                  items={[
                    ...guides.map((g) => ({
                      href: href.guide(g.slug),
                      label: g.title,
                      meta: 'Guide',
                    })),
                    {
                      href: href.machine(f.machineType),
                      label: `Parts for Cat ${typeName.toLowerCase()}`,
                      meta: 'Machine type',
                    },
                  ]}
                />
                {machine && machine.partCategories.length > 0 && (
                  <LinkGrid
                    items={machine.partCategories.map((c) => ({
                      href: href.category(c),
                      label: categoryMeta(c)?.name ?? c,
                      meta: 'Part category',
                    }))}
                  />
                )}
              </div>
            </Block>
          </div>
        </Container>
      </div>

      <Section tone="paper-2" className="border-t border-line">
        <Container>
          <FaqList faqs={f.faqs} title={`${f.name} — FAQ`} />
        </Container>
      </Section>
      <SourceList cite={cite} lastReviewed={f.lastReviewed} />
      <CtaBand ctx={ctx} title={`Request a quote for ${f.name} parts.`} />
      <JsonLd
        data={graph(
          techArticleLd({
            title: headline(f, models, false),
            description: f.seo.description,
            path,
            dateModified: f.lastReviewed,
            citations: cite.list,
          }),
          itemListLd(
            `Generations of the ${f.name}`,
            models.map((m) => ({ name: m.fullName, path: kbHref.model(m) })),
          ),
        )}
      />
    </>
  )
}

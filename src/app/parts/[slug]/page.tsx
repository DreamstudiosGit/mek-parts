import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Breadcrumbs, citations, FactList, FaqList, SourceList } from '@/components/content-blocks'
import { CtaBand, QuoteButtons } from '@/components/cta'
import { Block, DetailBody, Lead, LinkGrid } from '@/components/detail'
import { Check } from '@/components/icons'
import { HeaderPhoto } from '@/components/header-photo'
import { JsonLd } from '@/components/json-ld'
import { PartNumberTable } from '@/components/verified-blocks'
import { partNumbersFor } from '@/lib/verified'
import { Container, PageHeader, Section } from '@/components/ui'
import { engineMeta, getCategories, getCategory, guidesRelatedTo, href, industryMeta, machineMeta } from '@/lib/content/load'
import { graph, pageMetadata, serviceLd } from '@/lib/seo'

export const dynamicParams = false
export const generateStaticParams = () => getCategories().map((c) => ({ slug: c.slug }))

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = getCategory((await params).slug)
  if (!c) return {}
  return pageMetadata({ title: c.seo.title, description: c.seo.description, path: href.category(c.slug) })
}

export default async function CategoryPage({ params }: Props) {
  const c = getCategory((await params).slug)
  if (!c) notFound()
  const path = href.category(c.slug)
  const cite = citations(c.facts.map((f) => f.source))
  const ctx = { topic: `genuine Cat ${c.name.toLowerCase()}`, category: c.slug }
  const numbers = partNumbersFor('categories', c.slug)
  const guides = guidesRelatedTo('partCategories', c.slug)

  return (
    <>
      <Breadcrumbs items={[{ name: 'Parts', path: '/parts/' }, { name: c.name, path }]} />
      <PageHeader
        eyebrow="Part category"
        title={`Genuine Cat® ${c.name.toLowerCase()}`}
        lead={<p>{c.summary}</p>}
        aside={<HeaderPhoto group="categories" slug={c.slug} alt={`Cat ${c.name.toLowerCase()}`} />}
      >
        <QuoteButtons ctx={ctx} dark />
      </PageHeader>

      <DetailBody cta={ctx} ctaHeading={`Quote for ${c.name.toLowerCase()}`}>
        <Block id="overview" eyebrow="Overview" title={`${c.name} from MEK Parts`}>
          <Lead>{c.intro}</Lead>
        </Block>

        {numbers.length > 0 && (
          <Block id="part-numbers" eyebrow="Part numbers" title={`Cat ${c.name.toLowerCase()} — part number examples`}>
            <PartNumberTable items={numbers} ctx={ctx} title={`Genuine Cat ${c.name.toLowerCase()} part numbers`} />
          </Block>
        )}

        <Block id="range" eyebrow="Range" title="What this category covers">
          <div className="grid cellgrid sm:grid-cols-2">
            {c.groups.map((g) => (
              <div key={g.name} className="bg-card p-5">
                <h3 className="font-display text-lg font-bold text-ink">{g.name}</h3>
                <ul className="mt-3 space-y-1.5 text-[0.95rem] text-ink-2">
                  {g.items.map((it) => (
                    <li key={it} className="flex gap-2">
                      <span className="mt-[0.6em] h-px w-3 shrink-0 bg-accent" aria-hidden />
                      {it}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Block>

        <Block id="rfq" eyebrow="Quote checklist" title="What to send for a precise quote">
          <ul className="space-y-3">
            {c.rfqTips.map((t) => (
              <li key={t} className="flex gap-3 leading-relaxed text-ink-2">
                <Check size={20} className="mt-0.5 shrink-0 text-accent" />
                {t}
              </li>
            ))}
          </ul>
        </Block>

        <Block id="facts" eyebrow="Facts" title="Background">
          <FactList facts={c.facts} cite={cite} />
        </Block>

        <Block id="machines" eyebrow="Machines" title="Machine types">
          <LinkGrid items={c.machineTypes.map((m) => ({ href: href.machine(m), label: machineMeta(m)?.name ?? m, meta: 'Machine type' }))} />
        </Block>

        {c.engines.length > 0 && (
          <Block id="engines" eyebrow="Engines" title="Engines">
            <LinkGrid cols={4} items={c.engines.map((e) => ({ href: href.engine(e), label: engineMeta(e)?.name ?? e }))} />
          </Block>
        )}

        <Block id="industries" eyebrow="Industries" title="Industries">
          <LinkGrid items={c.industries.map((i) => ({ href: href.industry(i), label: industryMeta(i)?.name ?? i, meta: 'Industry' }))} />
        </Block>

        {guides.length > 0 && (
          <Block id="guides" eyebrow="Guides" title="Further reading">
            <LinkGrid cols={2} items={guides.map((g) => ({ href: href.guide(g.slug), label: g.title, meta: 'Guide' }))} />
          </Block>
        )}
      </DetailBody>

      <Section tone="paper-2" className="border-t border-line">
        <Container className="max-w-4xl">
          <FaqList faqs={c.faqs} title={`${c.name} — FAQ`} />
        </Container>
      </Section>
      <SourceList cite={cite} lastReviewed={c.lastReviewed} />
      <CtaBand ctx={ctx} title={`Request a quote for genuine Cat ${c.name.toLowerCase()}.`} />
      <JsonLd
        data={graph(
          serviceLd({ name: `Genuine Cat ${c.name}`, description: c.summary, path, serviceType: `Supply of genuine Caterpillar ${c.name.toLowerCase()}` }),
        )}
      />
    </>
  )
}

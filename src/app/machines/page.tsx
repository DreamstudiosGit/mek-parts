import { Breadcrumbs } from '@/components/content-blocks'
import { CtaBand, QuoteButtons } from '@/components/cta'
import { FamilyIndex } from '@/components/kb/reference-links'
import { MediaCard } from '@/components/media-card'
import { Container, PageHeader, Section, SectionHeading, TextLink } from '@/components/ui'
import { getFamilies, kbHref, kbStats } from '@/lib/content/kb'
import { getMachineTypes, href, machineMeta } from '@/lib/content/load'
import { imageFor, teaser } from '@/lib/images'
import { quoteHref } from '@/lib/quote'
import { pageMetadata } from '@/lib/seo'

export const metadata = pageMetadata({
  title: 'Parts for Cat® Machines by Type & Model | MEK Parts',
  description:
    'Genuine parts for Cat® mining trucks, shovels, wheel loaders, dozers, excavators, graders and more — with models and engines. Request a quote from MEK Parts.',
  path: '/machines/',
})

export default function MachinesHub() {
  const types = getMachineTypes()
  const families = getFamilies()
  const stats = kbStats()
  return (
    <>
      <Breadcrumbs items={[{ name: 'Machine parts', path: '/machines/' }]} />
      <PageHeader
        eyebrow="Machine parts"
        title="Genuine parts for Cat® machines."
        lead={
          <p>
            Find your machine type, check the model and its engine, and request a quote for the genuine Cat parts it needs —
            for current models and for older machines still working in the field.
          </p>
        }
      >
        <QuoteButtons ctx={{ topic: 'Cat machine parts' }} dark />
      </PageHeader>
      <Section tone="paper">
        <Container>
          <ul className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
            {types.map((m, i) => (
              <li key={m.slug} style={{ ['--i' as string]: i % 4 }} className="reveal">
                <MediaCard
                  href={href.machine(m.slug)}
                  quoteHref={quoteHref({ machine: m.slug, topic: `parts for Cat ${m.name.toLowerCase()}` })}
                  image={imageFor('machines', m.slug)}
                  alt={`Cat ${m.name.toLowerCase()}`}
                  priority={i < 4}
                  meta={`${m.models.length} models`}
                  title={m.name}
                  short={`Wear points: ${m.wearPoints.slice(0, 3).map((w) => w.title.toLowerCase()).join(", ")}`}
                  detail={teaser(m.summary, 230)}
                  chips={m.models.slice(0, 6).map((x) => x.model)}
                />
              </li>
            ))}
          </ul>
        </Container>
      </Section>
      {families.length > 0 && (
        <Section id="model-histories" tone="paper-2" className="border-t border-line" labelledBy="model-histories-title">
          <Container>
            <SectionHeading
              id="model-histories-title"
              eyebrow="Model reference"
              title="Model histories by generation."
              lead={`Production years, engines, serial number prefixes and documented genuine Cat part numbers for ${stats.models} model ${stats.models === 1 ? 'generation' : 'generations'} in ${stats.families} model ${stats.families === 1 ? 'family' : 'families'}. Every figure links to its source.`}
              action={
                <div className="flex flex-col gap-2">
                  <TextLink href={kbHref.prefixes}>Serial number prefix lookup</TextLink>
                  <TextLink href={kbHref.parts}>Part number register</TextLink>
                  <TextLink href={kbHref.method}>Sources and method</TextLink>
                </div>
              }
            />
            <FamilyIndex families={families} showType typeName={(slug) => machineMeta(slug)?.name ?? slug} />
          </Container>
        </Section>
      )}
      <CtaBand ctx={{ topic: 'Cat machine parts' }} />
    </>
  )
}

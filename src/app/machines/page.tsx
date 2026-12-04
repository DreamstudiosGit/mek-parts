import { Breadcrumbs } from '@/components/content-blocks'
import { CtaBand, QuoteButtons } from '@/components/cta'
import { MediaCard } from '@/components/media-card'
import { Container, PageHeader, Section } from '@/components/ui'
import { getMachineTypes, href } from '@/lib/content/load'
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
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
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
      <CtaBand ctx={{ topic: 'Cat machine parts' }} />
    </>
  )
}

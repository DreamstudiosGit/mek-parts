import { Breadcrumbs } from '@/components/content-blocks'
import { CtaBand } from '@/components/cta'
import { Container, LinkCard, PageHeader, Section } from '@/components/ui'
import { getGuides, href } from '@/lib/content/load'
import { pageMetadata } from '@/lib/seo'

export const metadata = pageMetadata({
  title: 'Guides for Cat® Parts Buyers | MEK Parts',
  description:
    'Practical guides on genuine vs aftermarket Cat® parts, part numbers, serial number prefixes, engine overhauls, undercarriage wear and international shipping.',
  path: '/guides/',
})

export default function GuidesHub() {
  const guides = getGuides()
  return (
    <>
      <Breadcrumbs items={[{ name: 'Guides', path: '/guides/' }]} />
      <PageHeader
        eyebrow="Guides"
        title="Know-how for Cat® parts buyers."
        lead={<p>Clear answers to the questions that come up before every parts order — written to be useful, with sources.</p>}
      />
      <Section tone="paper">
        <Container>
          <ul className="grid gap-4 md:grid-cols-2">
            {guides.map((g, i) => (
              <li key={g.slug}>
                <LinkCard href={href.guide(g.slug)} meta={`${String(i + 1).padStart(2, '0')} · ${g.readingMinutes} min read`} title={g.title}>
                  {g.description}
                </LinkCard>
              </li>
            ))}
          </ul>
        </Container>
      </Section>
      <CtaBand />
    </>
  )
}

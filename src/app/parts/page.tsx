import { Breadcrumbs, FaqList } from '@/components/content-blocks'
import { CtaBand, QuoteButtons } from '@/components/cta'
import { MediaCard } from '@/components/media-card'
import { Container, PageHeader, Section } from '@/components/ui'
import { COMPANY_FAQS } from '@/lib/company-faq'
import { getCategories, href } from '@/lib/content/load'
import { imageFor, teaser } from '@/lib/images'
import { quoteHref } from '@/lib/quote'
import { pageMetadata } from '@/lib/seo'

export const metadata = pageMetadata({
  title: 'Genuine Cat® Parts by Category | MEK Parts',
  description:
    'Genuine Cat® engine parts, undercarriage, GET, hydraulics, drivetrain, filters, electrical and more — sourced worldwide below OEM list price. Request a quote.',
  path: '/parts/',
})

export default function PartsHub() {
  const cats = getCategories()
  return (
    <>
      <Breadcrumbs items={[{ name: 'Parts', path: '/parts/' }]} />
      <PageHeader
        eyebrow="Parts"
        title="Genuine Cat® parts, by system."
        lead={
          <p>
            MEK Parts supplies genuine Cat parts for engines, undercarriage, hydraulics, drivetrain, electrics and the cab —
            identified by Cat part number and quoted below OEM list price.
          </p>
        }
      >
        <QuoteButtons ctx={{ topic: 'genuine Cat parts' }} dark />
      </PageHeader>
      <Section tone="paper">
        <Container>
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {cats.map((c, i) => (
              <li key={c.slug} style={{ ['--i' as string]: i % 4 }} className="reveal">
                <MediaCard
                  href={href.category(c.slug)}
                  quoteHref={quoteHref({ category: c.slug, topic: `genuine Cat ${c.name.toLowerCase()}` })}
                  image={imageFor('categories', c.slug)}
                  priority={i < 4}
                  meta={`${c.groups.length} part groups`}
                  title={c.name}
                  short={c.groups.slice(0, 3).map((g) => g.name).join(" · ")}
                  detail={teaser(c.summary, 230)}
                  
                />
              </li>
            ))}
          </ul>
        </Container>
      </Section>
      <Section tone="paper-2" className="border-t border-line">
        <Container className="max-w-4xl">
          <FaqList faqs={COMPANY_FAQS.slice(0, 4)} withSchema={false} />
        </Container>
      </Section>
      <CtaBand />
    </>
  )
}

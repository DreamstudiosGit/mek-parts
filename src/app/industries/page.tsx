import { Breadcrumbs } from '@/components/content-blocks'
import { CtaBand, QuoteButtons } from '@/components/cta'
import { MediaCard } from '@/components/media-card'
import { Container, PageHeader, Section } from '@/components/ui'
import { countriesForIndustry, getIndustries, href, machineMeta } from '@/lib/content/load'
import { imageFor, teaser } from '@/lib/images'
import { quoteHref } from '@/lib/quote'
import { pageMetadata } from '@/lib/seo'

export const metadata = pageMetadata({
  title: 'Cat® Parts by Industry: Mining, Energy & More | MEK Parts',
  description:
    "Genuine Cat® parts for mining, construction, quarrying, oil & gas, power generation and marine — matched to each industry's fleet. Request a quote.",
  path: '/industries/',
})

export default function IndustriesHub() {
  const industries = getIndustries()
  return (
    <>
      <Breadcrumbs items={[{ name: 'Industries', path: '/industries/' }]} />
      <PageHeader
        eyebrow="Industries"
        title="Parts for the fleet your industry runs."
        lead={
          <p>
            Every industry wears its machines differently. These pages show which Cat equipment each industry relies on, what
            drives its parts demand and where the industry is strongest.
          </p>
        }
      >
        <QuoteButtons ctx={{ topic: 'genuine Cat parts' }} dark />
      </PageHeader>
      <Section tone="paper">
        <Container>
          <ul className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
            {industries.map((ind, i) => {
              const countries = countriesForIndustry(ind.slug)
              return (
                <li key={ind.slug} style={{ ['--i' as string]: i % 3 }} className="reveal">
                  <MediaCard
                    href={href.industry(ind.slug)}
                    quoteHref={quoteHref({ industry: ind.slug, topic: `genuine Cat parts for ${ind.name.toLowerCase()}` })}
                    image={imageFor('industries', ind.slug)}
                    priority={i < 3}
                    meta={countries.length > 0 ? `${countries.length} country pages` : `${ind.fleet.length} machine types`}
                    title={ind.name}
                    short={ind.fleet.slice(0, 3).map((f) => machineMeta(f.machineType)?.name ?? f.machineType).join(" · ")}
                    detail={teaser(ind.summary, 230)}
                    
                  />
                </li>
              )
            })}
          </ul>
        </Container>
      </Section>
      <CtaBand />
    </>
  )
}

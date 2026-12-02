import { Breadcrumbs, citations, Cite, SourceList, TrademarkNotice } from '@/components/content-blocks'
import { CtaBand, QuoteButtons } from '@/components/cta'
import { ArrowUpRight } from '@/components/icons'
import { JsonLd } from '@/components/json-ld'
import { ProcessSteps } from '@/components/process-steps'
import { SourcingComparison } from '@/components/sourcing-comparison'
import { Container, PageHeader, Section, SectionHeading } from '@/components/ui'
import { site } from '@/config/site'
import { graph, ORG_ID, pageMetadata } from '@/lib/seo'

export const metadata = pageMetadata({
  title: 'About MEK Parts — Part of MEK Global | MEK Parts',
  description:
    'MEK Parts: independent supplier of genuine Cat® parts, engines and components, part of MEK Global LLC. How sourcing works and what MEK Parts stands for.',
  path: '/about/',
})

const MEK_ABOUT = {
  title: 'About us – MEK Global',
  publisher: 'MEK Global LLC',
  url: site.parent.facts.aboutUrl,
  accessed: '2026-11',
}

export default function AboutPage() {
  const cite = citations([MEK_ABOUT])
  const n = cite.n(MEK_ABOUT)
  return (
    <>
      <Breadcrumbs items={[{ name: 'About', path: '/about/' }]} />
      <PageHeader
        eyebrow={`About · Part of ${site.parent.legalName}`}
        title="Genuine Cat® parts, sourced independently."
        lead={
          <p>
            MEK Parts is an independent supplier of genuine Cat parts, engines and components, based in Madeira, Portugal. It is
            part of {site.parent.legalName} and sources parts through an international network at a discount to dealer list
            prices.
          </p>
        }
      >
        <QuoteButtons dark />
      </PageHeader>

      <Section tone="paper">
        <Container className="grid gap-12 lg:grid-cols-2 lg:gap-20">
          <div>
            <SectionHeading index="01" eyebrow="Who MEK Parts is" title="One focus: genuine Caterpillar parts." className="mb-6 sm:mb-6" />
            <div className="space-y-5 text-lg leading-relaxed text-ink-2">
              <p>
                MEK Parts concentrates on one thing: sourcing genuine Cat parts, engines and components for fleets, workshops
                and contractors that need the original part at a discount to dealer list prices.
              </p>
              <p>
                The company deals only in Caterpillar products. Every quote identifies the part by its Cat part number and
                states price, availability, lead time, shipping mode and Incoterm before an order is placed.
              </p>
            </div>
          </div>
          <div className="space-y-6">
            <div className="crop border border-line bg-card p-7">
              <p className="eyebrow text-accent">Part of {site.parent.name}</p>
              <p className="mt-3 font-display text-2xl leading-tight font-bold text-ink">
                MEK Parts has been part of {site.parent.legalName} since {site.parent.since}.
              </p>
              <ul className="mt-5 space-y-3 leading-relaxed text-ink-2">
                <li>
                  The {site.parent.name} team has experience in the
                  heavy-machinery field, gained with a Caterpillar dealer.
                  <Cite n={n} />
                </li>
                <li>
                  {site.parent.name} describes a network with numerous dealers and major mining operations worldwide.
                  <Cite n={n} />
                </li>
                <li>
                  {site.parent.name} runs regular weekly air-freight shipments from Europe to the UAE.
                  <Cite n={n} />
                </li>
              </ul>
              <a
                href={site.parent.url}
                target="_blank"
                rel="noopener"
                className="mt-6 inline-flex items-center gap-2 font-semibold text-accent hover:underline"
              >
                Visit mek-global.com <ArrowUpRight size={16} />
              </a>
            </div>
            <div className="border border-line bg-paper-2 p-6">
              <p className="eyebrow text-muted">Independence</p>
              <p className="mt-3 leading-relaxed text-ink-2">
                MEK Parts is not a Cat dealer and is not affiliated with, authorized or endorsed by Caterpillar Inc. It is an
                independent supplier that sources genuine parts through an international network.
              </p>
            </div>
          </div>
        </Container>
      </Section>

      <Section tone="paper-2" className="border-y border-line" id="why-mek-parts">
        <Container className="max-w-5xl">
          <SectionHeading
            index="02"
            eyebrow="Why request from MEK Parts"
            title="Your independent sourcing partner for genuine Cat parts."
            lead="Finding the right Caterpillar part does not have to mean searching through countless online shops. MEK Parts researches each request individually and answers it with a written quote."
          />
          <SourcingComparison />
        </Container>
      </Section>

      <Section tone="paper">
        <Container>
          <SectionHeading index="03" eyebrow="How it works" title="From request to shipment." />
          <ProcessSteps />
        </Container>
      </Section>

      <Section tone="paper-2" className="border-t border-line">
        <Container className="max-w-4xl">
          <SectionHeading index="04" eyebrow="Principles" title="What MEK Parts stands for." />
          <dl className="divide-y divide-line border-y border-line">
            {[
              ['Genuine only', 'MEK Parts supplies genuine Cat parts only. Will-fit or aftermarket parts are never presented as genuine.'],
              ['Written terms first', 'Price, availability, lead time, shipping mode and Incoterm are stated in writing before you commit.'],
              ['Facts, not claims', 'Facts about third parties on this website link to their sources and are dated. What cannot be confirmed is left out.'],
              [
                'EU compliance',
                'As an EU company based in Madeira, Portugal, MEK Parts complies with EU sanctions and export-control law. It does not supply destinations or end users where EU law prohibits the delivery, such as Russia and Belarus.',
              ],
            ].map(([t, d]) => (
              <div key={t} className="grid gap-2 py-5 sm:grid-cols-[14rem_minmax(0,1fr)] sm:gap-8">
                <dt className="font-display text-xl font-bold text-ink">{t}</dt>
                <dd className="leading-relaxed text-ink-2">{d}</dd>
              </div>
            ))}
          </dl>
          <TrademarkNotice className="mt-10" />
        </Container>
      </Section>
      <SourceList cite={cite} />
      <CtaBand />
      <JsonLd
        data={graph({
          '@type': 'AboutPage',
          name: 'About MEK Parts',
          url: `${site.url}/about/`,
          about: { '@id': ORG_ID },
        })}
      />
    </>
  )
}

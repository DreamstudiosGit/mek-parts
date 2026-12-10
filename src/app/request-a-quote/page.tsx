import { Breadcrumbs } from '@/components/content-blocks'
import { ProcessSteps } from '@/components/process-steps'
import { RfqForm } from '@/components/rfq-form'
import { Container, Section } from '@/components/ui'
import { site } from '@/config/site'
import { CATEGORIES_LABELS, ENGINE_LABELS, INDUSTRY_LABELS, MACHINE_LABELS } from '@/lib/labels'
import { countryOptions } from '@/lib/iso-countries'
import { pageMetadata } from '@/lib/seo'

export const metadata = pageMetadata({
  title: 'Request a Quote for Genuine Cat® Parts | MEK Parts',
  description:
    'Send Cat® part numbers, a parts list or your machine serial number. MEK Parts replies with a written quote: price, availability, lead time and Incoterm.',
  path: '/request-a-quote/',
})

export default function RequestQuotePage() {
  return (
    <>
      <Breadcrumbs items={[{ name: 'Request a quote', path: '/request-a-quote/' }]} />
      <header className="bg-blueprint text-white">
        <Container className="py-10 sm:py-14">
          <div className="stagger max-w-3xl">
            <p className="eyebrow text-fog">
              <span className="text-accent-bright">RFQ</span> — Request for quotation
            </p>
            <h1 className="mt-4 text-display-lg leading-[0.98] font-bold">Request a quote for genuine Cat® parts.</h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-white/80 sm:text-lg sm:leading-relaxed">
              Four short steps to prepare your e-mail. Add any parts lists or photos in your mail app and send it from your company account.
            </p>
          </div>
        </Container>
      </header>
      <Section tone="paper" space="compact">
        <Container>
          <RfqForm
            countries={countryOptions()}
            labels={{ engines: ENGINE_LABELS, machines: MACHINE_LABELS, categories: CATEGORIES_LABELS, industries: INDUSTRY_LABELS }}
            email={site.contact.quoteEmail}
          />
        </Container>
      </Section>
      <Section tone="paper-2" className="border-t border-line">
        <Container>
          <h2 className="eyebrow mb-6 text-muted">What happens next</h2>
          <ProcessSteps />
        </Container>
      </Section>
    </>
  )
}

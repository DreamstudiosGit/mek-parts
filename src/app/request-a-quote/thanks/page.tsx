import Link from 'next/link'
import { Check, WhatsAppIcon } from '@/components/icons'
import { RefNumber } from '@/components/ref-number'
import { Container } from '@/components/ui'
import { site } from '@/config/site'
import { whatsappFor } from '@/lib/quote'
import { pageMetadata } from '@/lib/seo'

export const metadata = pageMetadata({
  title: 'Quote request received | MEK Parts',
  description: 'Thank you — MEK Parts has received your quote request for genuine Cat® parts.',
  path: '/request-a-quote/thanks/',
  noindex: true,
})

export default function ThanksPage() {
  return (
    <section className="bg-blueprint text-white">
      <Container className="grid min-h-[70vh] content-center py-20">
        <div className="stagger max-w-2xl">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-accent-bright text-night">
            <Check size={28} />
          </span>
          <h1 className="mt-8 text-display-lg leading-[0.98] font-bold">Request received.</h1>
          <p className="mt-5 text-lg leading-relaxed text-white/80">
            Thank you. MEK Parts will reply with a written quote stating the genuine Cat part numbers, price per item,
            availability, lead time and delivery terms.
          </p>
          <RefNumber />
          <p className="mt-8 text-fog">Urgent, or something to add? Quote your reference on WhatsApp or by e-mail.</p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <a href={whatsappFor()} target="_blank" rel="noopener noreferrer" className="btn btn-whatsapp">
              <WhatsAppIcon size={19} /> WhatsApp
            </a>
            <a href={`mailto:${site.contact.email}`} className="btn btn-ghost-dark">
              {site.contact.email}
            </a>
            <Link href="/" className="btn btn-ghost-dark">
              Back to home
            </Link>
          </div>
        </div>
      </Container>
    </section>
  )
}

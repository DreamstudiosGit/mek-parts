import Link from 'next/link'
import { Breadcrumbs } from '@/components/content-blocks'
import { ContactPerson } from '@/components/contact-person'
import { ArrowRight, ArrowUpRight, FileText, Mail, Phone, WhatsAppIcon } from '@/components/icons'
import { JsonLd } from '@/components/json-ld'
import { Container, PageHeader, Section } from '@/components/ui'
import { site } from '@/config/site'
import { whatsappFor } from '@/lib/quote'
import { graph, ORG_ID, pageMetadata } from '@/lib/seo'

export const metadata = pageMetadata({
  title: 'Contact MEK Parts — Quote Form, WhatsApp, E-mail | MEK Parts',
  description:
    'Contact MEK Parts for genuine Cat® parts. Prepare a quote request with the form and send it by e-mail with part numbers or a parts list.',
  path: '/contact/',
})

export default function ContactPage() {
  const address = [site.legal.companyName ?? site.name, site.legal.street, [site.legal.postalCode, site.legal.city].filter(Boolean).join(' '), [site.legal.region, site.legal.country].filter(Boolean).join(', ')].filter(Boolean)
  const channels = [
    {
      icon: FileText,
      title: 'Quote form',
      text: 'Prepare an e-mail with part numbers and machine details. Attach files in your mail app.',
      action: (
        <Link href="/request-a-quote/" className="btn btn-primary w-full">
          Request a quote <ArrowRight size={18} />
        </Link>
      ),
    },
    {
      icon: WhatsAppIcon,
      title: 'WhatsApp',
      text: `General questions. ${site.contact.whatsappDisplay}`,
      action: (
        <a href={whatsappFor()} target="_blank" rel="noopener noreferrer" className="btn btn-whatsapp w-full" data-umami-event="whatsapp_click">
          <WhatsAppIcon size={18} /> Open WhatsApp
        </a>
      ),
    },
    {
      icon: Mail,
      title: 'E-mail',
      text: 'Send part numbers and quantities, or attach your list.',
      action: (
        <a href={`mailto:${site.contact.quoteEmail}`} className="btn btn-ghost w-full">
          {site.contact.quoteEmail}
        </a>
      ),
    },
  ]
  return (
    <>
      <Breadcrumbs items={[{ name: 'Contact', path: '/contact/' }]} />
      <PageHeader
        eyebrow="Contact"
        title="Talk to MEK Parts."
        lead={<p>The most precise route to a quote is a part number. If you don&apos;t have one, the machine model and serial number work too.</p>}
      />
      <Section tone="paper">
        <Container>
          <ul className="grid gap-4 md:grid-cols-3">
            {channels.map((c) => (
              <li key={c.title} className="crop flex flex-col border border-line bg-card p-6">
                <c.icon size={26} className="text-accent" />
                <h2 className="mt-5 font-display text-2xl font-bold text-ink">{c.title}</h2>
                <p className="mt-2 flex-1 leading-relaxed text-muted">{c.text}</p>
                <div className="mt-6">{c.action}</div>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm text-muted">
            How your data is processed when you use these channels, including WhatsApp, is explained in the{' '}
            <Link href="/legal/privacy/#contact" className="link text-ink">
              privacy policy
            </Link>
            .
          </p>
          <div className="crop mt-10 border border-line bg-card p-6 sm:p-8">
            <ContactPerson size="lg" links />
            <p className="mt-4 max-w-2xl leading-relaxed text-muted">
              {site.contactPerson?.name} handles quote requests and questions about parts, engines and delivery terms.
            </p>
          </div>
          <div className="mt-12 grid gap-8 border-t border-line pt-10 md:grid-cols-3">
            {address.length > 0 && (
              <div>
                <p className="eyebrow text-muted">Company</p>
                <address className="mt-3 leading-relaxed text-ink-2 not-italic">
                  {address.map((l, i) => (
                    <span key={l} className="block">
                      {l}
                      {i < address.length - 1 ? ' ' : null}
                    </span>
                  ))}
                </address>
              </div>
            )}
            {site.contact.phone && (
              <div>
                <p className="eyebrow text-muted">Phone</p>
                <a href={`tel:${site.contact.phone}`} className="tap mt-3 inline-flex items-center gap-2 text-ink-2 hover:text-accent max-md:mt-1">
                  <Phone size={16} /> {site.contact.phoneDisplay ?? site.contact.phone}
                </a>
              </div>
            )}
            {site.contact.hours && (
              <div>
                <p className="eyebrow text-muted">Hours</p>
                <p className="mt-3 text-ink-2">{site.contact.hours}</p>
              </div>
            )}
            <div>
              <p className="eyebrow text-muted">Group</p>
              <a href={site.parent.url} target="_blank" rel="noopener" className="tap mt-3 inline-flex items-center gap-1.5 text-ink-2 hover:text-accent max-md:mt-1">
                Part of {site.parent.legalName} <ArrowUpRight size={14} />
              </a>
            </div>
          </div>
        </Container>
      </Section>
      <JsonLd data={graph({ '@type': 'ContactPage', name: 'Contact MEK Parts', url: `${site.url}/contact/`, about: { '@id': ORG_ID } })} />
    </>
  )
}

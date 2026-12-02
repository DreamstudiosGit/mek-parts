import { LegalPage, V } from '@/components/legal'
import { site } from '@/config/site'
import { pageMetadata } from '@/lib/seo'

export const metadata = pageMetadata({
  title: 'Imprint | MEK Parts',
  description: 'Legal information about the operator of mek-parts.com: company, address, representatives, registration and contact.',
  path: '/legal/imprint/',
})

export default function ImprintPage() {
  const l = site.legal
  return (
    <LegalPage title="Imprint" path="/legal/imprint/" updated="24 November 2026">
      <h2>Operator of this website</h2>
      <p>
        <strong>
          <V v={l.companyName} />
        </strong>
        <br />
        <V v={l.street} />
        <br />
        <V v={[l.postalCode, l.city].filter(Boolean).join(' ') || null} />
        <br />
        {l.region}, {l.country}
      </p>
      <p>
        Represented by: <V v={l.representedBy} />
        <br />
        Commercial registry (Conservatória do Registo Comercial) / NIPC: <V v={l.registry} />
        <br />
        VAT number (NIF): <V v={l.vatId} />
      </p>

      <h2>Contact</h2>
      <p>
        E-mail: <a href={`mailto:${site.contact.email}`}>{site.contact.email}</a>
        <br />
        WhatsApp: {site.contact.whatsappDisplay}
        {site.contact.phone && (
          <>
            <br />
            Phone: {site.contact.phoneDisplay ?? site.contact.phone}
          </>
        )}
      </p>

      <h2>Group</h2>
      <p>
        MEK Parts is part of {site.parent.legalName},{' '}
        <a href={site.parent.url} target="_blank" rel="noopener">
          {site.parent.url}
        </a>
        .
      </p>

      <h2>Responsible for content</h2>
      <p>
        <V v={l.representedBy} />, address as above.
      </p>

      <h2>Trademarks</h2>
      <p>
        MEK Parts is an independent supplier and is not affiliated with, authorized or endorsed by Caterpillar Inc. CAT®,
        CATERPILLAR®, their respective logos and product names are trademarks of Caterpillar Inc. They are used on this website
        for identification purposes only.
      </p>

      <h2>Complaints and dispute resolution</h2>
      <p>
        This website is directed at business customers. Where applicable, complaints can also be submitted via the
        Portuguese electronic complaints book (Livro de Reclamações Eletrónico):{' '}
        <a href="https://www.livroreclamacoes.pt" target="_blank" rel="noopener noreferrer">
          www.livroreclamacoes.pt
        </a>
        .
      </p>

      <h2>Liability for content and links</h2>
      <p>
        The content of this website has been prepared with care and, where it states facts about third parties, is linked to
        its sources. MEK Parts cannot guarantee that third-party information is complete or remains current. Linked external
        websites are the responsibility of their operators; no unlawful content was apparent when the links were set.
      </p>
    </LegalPage>
  )
}

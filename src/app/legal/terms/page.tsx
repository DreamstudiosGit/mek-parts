import { LegalPage } from '@/components/legal'
import { site } from '@/config/site'
import { pageMetadata } from '@/lib/seo'

export const metadata = pageMetadata({
  title: 'Terms of Use | MEK Parts',
  description: 'Terms for using mek-parts.com: information on the website, quotes and orders, trademarks, external links and liability.',
  path: '/legal/terms/',
})

export default function TermsPage() {
  return (
    <LegalPage title="Terms of Use" path="/legal/terms/" updated="24 November 2026">
      <h2>1. Scope</h2>
      <p>
        These terms apply to the use of the website {site.url.replace(/^https?:\/\//, '')}. They do not govern the sale of
        parts: the terms of each sale are stated in the respective quote and order confirmation.
      </p>

      <h2>2. Information on this website</h2>
      <p>
        The website describes genuine Cat parts, engines and components and the markets in which they are used. Facts about
        third parties — such as production figures, machine specifications or projects — are taken from the sources linked on
        each page and are dated. They are provided for general information. MEK Parts reviews them but cannot
        guarantee that third-party information is complete, current or error-free. Machine and engine specifications should be
        confirmed against the official documentation for the individual serial number.
      </p>

      <h2>3. Quotes and orders</h2>
      <p>
        Requests sent via this website, e-mail or WhatsApp are invitations to submit a quote. Quotes are free of charge and
        without obligation. A contract is concluded only when a quote is confirmed in writing, on the terms stated in that
        quote (including price, lead time, Incoterm and payment terms). All deliveries are subject to applicable export-control
        and sanctions regulations.
      </p>

      <h2>4. Trademarks and independence</h2>
      <p>
        MEK Parts is an independent supplier and is not affiliated with, authorized or endorsed by Caterpillar Inc. CAT®,
        CATERPILLAR®, their logos and product names are trademarks of Caterpillar Inc. and are used only to identify the
        products to which the supplied genuine parts belong. See the{' '}
        <a href="/legal/trademarks/">trademark notice</a>.
      </p>

      <h2>5. Copyright</h2>
      <p>
        Texts, graphics and the design of this website are protected by copyright. Short quotations with attribution and a
        link are welcome; any other reproduction requires prior written consent.
      </p>

      <h2>6. External links</h2>
      <p>
        This website links to external websites, in particular to sources. MEK Parts has no influence on their content and
        accepts no responsibility for it.
      </p>

      <h2>7. Liability</h2>
      <p>
        MEK Parts is liable without limitation for intent and gross negligence and for injury to life, body or health. Otherwise
        liability for the use of this website is excluded to the extent permitted by law.
      </p>
    </LegalPage>
  )
}

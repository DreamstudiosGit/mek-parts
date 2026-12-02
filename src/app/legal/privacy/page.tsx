import Link from 'next/link'
import { LegalPage, V } from '@/components/legal'
import { analyticsEnabled, site } from '@/config/site'
import { pageMetadata } from '@/lib/seo'

export const metadata = pageMetadata({
  title: 'Privacy Policy | MEK Parts',
  description:
    'How MEK Parts processes personal data on mek-parts.com under the GDPR: no cookies, self-hosted fonts, quote form, e-mail, WhatsApp links and your rights.',
  path: '/legal/privacy/',
})

export default function PrivacyPage() {
  const l = site.legal
  const privacyEmail = l.privacyContactEmail ?? site.contact.email
  return (
    <LegalPage title="Privacy Policy" path="/legal/privacy/" updated="24 November 2026">
      <p>
        This policy explains which personal data is processed when you use this website and contact MEK Parts, for what
        purposes, on which legal basis under the EU General Data Protection Regulation (GDPR) and which rights you have.
      </p>

      <h2>1. Controller</h2>
      <p>
        <V v={l.companyName} />
        <br />
        <V v={l.street} />, <V v={[l.postalCode, l.city].filter(Boolean).join(' ') || null} />, {l.region}, <V v={l.country} />
        <br />
        Represented by: <V v={l.representedBy} />
        <br />
        E-mail for data protection matters: <a href={`mailto:${privacyEmail}`}>{privacyEmail}</a>
      </p>

      <h2>2. Summary</h2>
      <ul>
        <li>
          This website sets no cookies and uses no advertising or cross-site tracking technologies
          {analyticsEnabled ? '; it only uses cookieless, aggregated website statistics (see section 6)' : ''}.
        </li>
        <li>Fonts are served from this website&apos;s own server; no connection to Google or other font services is made.</li>
        <li>No third-party scripts, maps, videos or social media plug-ins are embedded.</li>
        <li>
          Personal data is processed only when you send a request (quote form, e-mail, WhatsApp) and, technically, in server log
          files{analyticsEnabled ? ' and, briefly, for the cookieless statistics described in section 6' : ''}.
        </li>
      </ul>

      <h2>3. Hosting and server log files</h2>
      <p>
        The website is operated on a server run by <V v={l.hostingProvider} /> on behalf of MEK Parts. When you open a page,
        the server automatically processes: IP address, date and time of the request, requested URL, referrer URL, browser
        type and version, operating system and HTTP status code. This is necessary to deliver the website and to keep it
        secure (e.g. to detect attacks). Legal basis: Art. 6(1)(f) GDPR (legitimate interest in a secure and functional
        website). Log files are deleted after 14 days at the latest, unless a security incident requires longer retention for
        its investigation. Where the hosting provider processes data on behalf of MEK Parts, a data processing agreement under
        Art. 28 GDPR is in place.
      </p>
      <p>All connections to this website are encrypted using TLS (HTTPS).</p>

      <h2>4. Quote form and contact by e-mail</h2>
      <p>
        When you send a quote request or an e-mail, MEK Parts processes the data you provide: name, company, e-mail address,
        optionally phone/WhatsApp number, delivery country and place, the parts, machine and engine details, your message and
        any files you upload. The data is used to identify the parts, prepare and send the quote and to communicate with you
        about it.
      </p>
      <p>
        Legal basis: Art. 6(1)(b) GDPR (steps prior to entering into a contract at your request) and Art. 6(1)(f) GDPR
        (legitimate interest in answering business enquiries). Providing the data is voluntary; without the mandatory fields a
        quote cannot be prepared.
      </p>
      <p>
        Form submissions are transmitted to MEK Parts by e-mail through an SMTP mail service. To protect the form against
        abuse, the server counts requests per IP address in volatile memory for ten minutes (not stored on disk) and uses a
        hidden check field; no third-party CAPTCHA service is used.
      </p>
      <p>
        Retention: request data is deleted when it is no longer needed for the purpose, normally 24 months after the last
        communication, unless a contract is concluded. In that case, statutory retention periods for commercial and tax records
        apply.
      </p>

      <h2>5. WhatsApp</h2>
      <p>
        This website contains plain links to WhatsApp. No WhatsApp code is loaded and no data is transmitted to WhatsApp unless
        you click such a link. If you contact MEK Parts via WhatsApp, the messenger service (in the EEA: WhatsApp Ireland
        Limited, Merrion Road, Dublin 4, Ireland) processes your data, including your phone number and metadata, under its own
        privacy policy; data may be transferred to Meta Platforms Inc. in the USA. Using WhatsApp is voluntary — you can
        always use the quote form or e-mail instead. Legal basis for MEK Parts&apos; processing of your messages: Art. 6(1)(b)
        and (f) GDPR.
      </p>

      {analyticsEnabled && (
        <>
          <h2>6. Website statistics (Umami)</h2>
          <p>
            To understand which pages are useful, this website uses Umami, an open-source analytics tool operated on a server
            controlled by MEK Parts; no data is passed to third parties. Umami sets no cookies and creates no user profiles.
            When a page is opened, the script transmits the page address (without query parameters), the referring page,
            browser, operating system, device type, screen size and language; the country is derived from the IP address,
            which is not stored. Visits are counted using a daily changing anonymous identifier, so the aggregated statistics
            cannot be traced back to individual persons. Browsers that send a &ldquo;Do Not Track&rdquo; signal are not
            counted. Legal basis: Art. 6(1)(f) GDPR (legitimate interest in improving the website). You can object at any
            time, for example by enabling &ldquo;Do Not Track&rdquo; in your browser.
          </p>
        </>
      )}

      <h2>{analyticsEnabled ? '7' : '6'}. External links</h2>
      <p>
        Pages on this website link to external sources (for example statistics and manufacturer publications) and to{' '}
        <a href={site.parent.url} target="_blank" rel="noopener">
          mek-global.com
        </a>
        . No data is transmitted to these websites until you follow a link; from then on their privacy policies apply.
      </p>

      <h2>{analyticsEnabled ? '8' : '7'}. Recipients and international transfers</h2>
      <p>
        Personal data is shared only where necessary for the purposes above: with the hosting and e-mail service providers
        acting on behalf of MEK Parts, within {site.parent.legalName} where your request is handled jointly, and with logistics
        providers once an order is placed. If data is processed outside the European Economic Area, this happens on the basis
        of an adequacy decision, appropriate safeguards such as the EU Standard Contractual Clauses (Art. 46 GDPR), or because
        the transfer is necessary for steps taken at your request prior to a contract (Art. 49(1)(b) GDPR).
      </p>

      <h2>{analyticsEnabled ? '9' : '8'}. Your rights</h2>
      <p>You have the right to:</p>
      <ul>
        <li>access the personal data concerning you (Art. 15 GDPR);</li>
        <li>rectification of inaccurate data (Art. 16 GDPR);</li>
        <li>erasure (Art. 17 GDPR) and restriction of processing (Art. 18 GDPR);</li>
        <li>data portability (Art. 20 GDPR);</li>
        <li>
          <strong>object</strong> at any time to processing based on Art. 6(1)(f) GDPR on grounds relating to your particular
          situation (Art. 21 GDPR);
        </li>
        <li>
          lodge a complaint with a data protection supervisory authority (Art. 77 GDPR) — the competent authority in Portugal is
          the Comissão Nacional de Proteção de Dados (CNPD),{' '}
          <a href="https://www.cnpd.pt" target="_blank" rel="noopener noreferrer">
            www.cnpd.pt
          </a>
          .
        </li>
      </ul>
      <p>
        To exercise your rights, write to <a href={`mailto:${privacyEmail}`}>{privacyEmail}</a>. Automated decision-making
        including profiling (Art. 22 GDPR) does not take place.
      </p>

      <h2>{analyticsEnabled ? '10' : '9'}. Changes</h2>
      <p>
        This policy is updated when the website or legal requirements change. The current version is always available at{' '}
        <Link href="/legal/privacy/">{site.url.replace(/^https?:\/\//, '')}/legal/privacy/</Link>.
      </p>
    </LegalPage>
  )
}

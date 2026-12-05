import Link from 'next/link'
import { Fragment, type ReactNode } from 'react'
import { LegalPage, V } from '@/components/legal'
import { analyticsEnabled, site } from '@/config/site'
import { pageMetadata } from '@/lib/seo'

export const metadata = pageMetadata({
  title: 'Privacy Policy | MEK Parts',
  description:
    'How MEK Parts processes personal data on mek-parts.com under the GDPR: no tracking cookies, Cloudflare, quote form, e-mail, WhatsApp and your rights.',
  path: '/legal/privacy/',
})

const WHATSAPP_POLICY = 'https://www.whatsapp.com/legal/privacy-policy-eea'

const CLOUDFLARE = {
  home: 'https://www.cloudflare.com/',
  dpa: 'https://www.cloudflare.com/cloudflare-customer-dpa/',
  privacy: 'https://www.cloudflare.com/privacypolicy/',
  cookies: 'https://developers.cloudflare.com/fundamentals/reference/policies-compliances/cloudflare-cookies/',
}

/**
 * Cookies Cloudflare's security features can set (names, purposes and lifetimes from Cloudflare's documentation).
 * Keep in step with the Cloudflare settings: other features set other cookies (see docs/datenschutz-cookies.md).
 */
const CLOUDFLARE_COOKIES = [
  { names: ['__cf_bm'], purpose: 'protection against automated traffic (bots)', lifetime: 'expires after 30 minutes of inactivity' },
  {
    names: ['cf_clearance'],
    purpose: 'proof that your browser has passed a Cloudflare security check, so that you are not checked again',
    lifetime: '30 minutes by default',
  },
  {
    names: ['cf_chl_rc_i', 'cf_chl_rc_ni', 'cf_chl_rc_m'],
    purpose: 'used by the security check so that Cloudflare can identify technical problems with it',
    lifetime: 'Cloudflare states no lifetime',
  },
]

const ext = (href: string, children: ReactNode) => (
  <a href={href} target="_blank" rel="noopener noreferrer">
    {children}
  </a>
)

type Section = { id: string; title: string; body: ReactNode }

export default function PrivacyPage() {
  const l = site.legal
  const privacyEmail = l.privacyContactEmail ?? site.contact.email
  const mail = <a href={`mailto:${privacyEmail}`}>{privacyEmail}</a>
  const whatsappInUae = site.contact.whatsapp.startsWith('971')

  const sections: (Section | false)[] = [
    {
      id: 'controller',
      title: 'Controller',
      body: (
        <>
          <p>
            <V v={l.companyName} />
            <br />
            <V v={l.street} />, <V v={[l.postalCode, l.city].filter(Boolean).join(' ') || null} />, {l.region}, <V v={l.country} />
            <br />
            Represented by: <V v={l.representedBy} />
            <br />
            E-mail for data protection matters: {mail}
          </p>
          <p>
            Further company details are given in the <Link href="/legal/imprint/">imprint</Link>.
          </p>
        </>
      ),
    },
    {
      id: 'summary',
      title: 'At a glance',
      body: (
        <ul>
          <li>
            MEK Parts sets no cookies of its own and uses no advertising or cross-site tracking technologies. Cloudflare, which
            protects the website, can set <a href="#cookies">technically necessary security cookies</a>
            {analyticsEnabled ? (
              <>
                . The website uses cookieless, aggregated <a href="#statistics">website statistics</a>
              </>
            ) : (
              '; there is nothing to consent to and no cookie banner'
            )}
            .
          </li>
          <li>
            Fonts, images, video and maps come from this website&apos;s own domain. No connection to Google or other font services
            is made, and no third-party analytics or advertising scripts or social media plug-ins are embedded.
          </li>
          <li>
            Personal data is processed technically by <a href="#cloudflare">Cloudflare</a> and in{' '}
            <a href="#logs">server log files</a>
            {analyticsEnabled && ', briefly for the website statistics'} and when you contact MEK Parts through the{' '}
            <a href="#quote-form">quote form</a>, by <a href="#contact">e-mail, telephone or WhatsApp</a>.
          </li>
        </ul>
      ),
    },
    {
      id: 'cookies',
      title: 'Cookies and similar technologies',
      body: (
        <>
          {analyticsEnabled ? (
            <p>
              <strong>MEK Parts sets no cookies of its own</strong> and uses no advertising or cross-site tracking technologies.
              For the <a href="#statistics">website statistics</a>, a script reads technical details from your browser, such as
              screen size and language.
            </p>
          ) : (
            <p>
              <strong>MEK Parts sets no cookies of its own.</strong> The website uses no local storage, session storage or other
              browser databases of its own, no device fingerprinting for tracking and no tracking pixels. There are no analytics
              or advertising cookies.
            </p>
          )}
          <h3>Cloudflare security cookies</h3>
          <p>
            <a href="#cloudflare">Cloudflare</a>, which protects and delivers this website, can set the following technically
            necessary cookies. Whether and which of them are set depends on the security checks that apply to your visit.
          </p>
          <ul>
            {CLOUDFLARE_COOKIES.map((c) => (
              <li key={c.names[0]}>
                <strong className="font-mono text-[0.95em] break-words">{c.names.join(', ')}</strong>: {c.purpose}; {c.lifetime}.
              </li>
            ))}
          </ul>
          <p>
            These cookies serve the security and delivery of the website you request; MEK Parts does not use them for analysis or
            advertising. Cookies that are strictly necessary for a service you request need no consent (Art. 5(3) of Directive
            2002/58/EC, in Portugal Art. 5 of Lei n.º 41/2004){!analyticsEnabled && ', which is why this website shows no cookie banner'}
            . Legal basis for the related processing of personal data: Art. 6(1)(f) GDPR (legitimate interest in a secure
            website). You can delete or block cookies in your browser; a security check may then fail. Details:{' '}
            {ext(CLOUDFLARE.cookies, 'Cloudflare cookie documentation')}.
          </p>
          <h3>Display settings and browser cache</h3>
          <p>
            To display itself properly, the website checks in your browser settings such as the window width, support for 3D
            graphics and your &ldquo;reduced motion&rdquo; or &ldquo;data saver&rdquo; preferences and chooses the matching
            presentation. The results stay in your browser. Your browser may also keep copies of pages and files in its ordinary
            cache; MEK Parts does not use this to identify you.
          </p>
          <p>
            If a function is ever added that needs cookies or comparable technologies which are not strictly necessary, this
            policy will be updated first and your consent will be asked before anything is stored or read.
          </p>
        </>
      ),
    },
    {
      id: 'logs',
      title: 'Hosting and server log files',
      body: (
        <>
          <p>
            The website is operated on a server located in <V v={l.hostingLocation} />. The hosting provider is{' '}
            <V v={l.hostingProvider} />, which processes data on behalf of MEK Parts (Art. 28 GDPR) under its{' '}
            {l.hostingDpaUrl ? (
              <a href={l.hostingDpaUrl} target="_blank" rel="noopener noreferrer">
                data processing addendum
              </a>
            ) : (
              'data processing agreement'
            )}
            . Where the provider or its sub-processors transfer data to a country outside the European Economic Area without an
            adequacy decision, the addendum provides for the EU Standard Contractual Clauses (Art. 46(2)(c) GDPR).
          </p>
          <p>
            When you open a page, the server automatically processes: IP address, date and time of the request, requested URL,
            referrer URL, browser type and version, operating system and HTTP status code. This is necessary to deliver the
            website and to keep it secure (e.g. to detect attacks). Legal basis: Art. 6(1)(f) GDPR (legitimate interest in a
            secure and functional website). Log files are deleted after 14 days at the latest, unless a security incident
            requires longer retention for its investigation.
          </p>
          <p>
            The website search runs in your browser. What you type reaches the server only if it becomes part of the address of a
            page you open, for example a pre-filled quote request; that address is then logged like any other. Technical error
            messages, for example when a request cannot be delivered by e-mail, are also written to the server log.
          </p>
        </>
      ),
    },
    {
      id: 'cloudflare',
      title: 'Cloudflare: security and caching',
      body: (
        <>
          <p>
            This website is reached through the network of Cloudflare, Inc., 101 Townsend St, San Francisco, CA 94107, USA.
            Cloudflare protects the website against attacks and abuse and speeds up delivery by caching content. Your requests,
            including data you send through the <a href="#quote-form">quote form</a>, pass through Cloudflare&apos;s servers,
            where the encrypted connection from your browser ends, before they are forwarded to our server.
          </p>
          <p>
            In doing so Cloudflare processes in particular your IP address, technical information about your browser and device,
            the address requested, date and time, security-related information and the content passing through its network. Legal
            basis: Art. 6(1)(f) GDPR (legitimate interest in a secure, available and fast website). Cloudflare processes this
            data on behalf of MEK Parts under its {ext(CLOUDFLARE.dpa, 'data processing addendum')} (Art. 28 GDPR). Further
            information: {ext(CLOUDFLARE.privacy, 'Cloudflare privacy policy')}.
          </p>
          <p>
            Data can be processed outside the European Economic Area, in particular in the USA. Cloudflare relies on its
            certification under the EU-U.S. Data Privacy Framework (Art. 45 GDPR); if that certification lapses, its addendum
            provides for the EU Standard Contractual Clauses (Art. 46(2)(c) GDPR).
          </p>
          <p>
            <a href={CLOUDFLARE.home} target="_blank" rel="noopener noreferrer" className="inline-block">
              {/* eslint-disable-next-line @next/next/no-img-element -- official Cloudflare web badge, served unaltered from this domain */}
              <img src="/images/badges/protected-by-cloudflare.png" alt="Protected by Cloudflare" width={230} height={80} loading="lazy" />
            </a>
          </p>
          <p className="text-sm text-muted">Cloudflare, the Cloudflare logo and the badge are trademarks of Cloudflare, Inc.</p>
        </>
      ),
    },
    {
      id: 'quote-form',
      title: 'Quote form',
      body: (
        <>
          <h3>Data processed</h3>
          <ul>
            <li>
              <strong>Required:</strong> your name, company, e-mail address, delivery country and what you need (part numbers, a
              description, a machine or engine, or a file).
            </li>
            <li>
              <strong>Optional:</strong> phone or WhatsApp number (required if you choose phone or WhatsApp as the way to reach
              you), delivery city, port or site, serial number, arrangement number, urgency, preferred Incoterm, a further
              message and up to five files.
            </li>
            <li>
              <strong>Added automatically:</strong> a reference number, the page of this website from which you opened the form,
              the pre-selection made by that page (for example an engine or part category) and the time taken to fill in the
              form. The previous page is held only in the memory of the open browser tab and is sent only if you submit the form.
            </li>
          </ul>
          <p>
            Files can contain details you do not see at first sight, such as the author of a document or the place and time a
            photo was taken. Please remove anything you do not want to send, and do not include personal data of other people
            that is not needed for the quote.
          </p>
          <h3>Purposes and legal bases</h3>
          <ul>
            <li>
              Identifying parts, preparing and sending the quote and communicating with you about it: Art. 6(1)(b) GDPR (steps
              prior to a contract and performance of a contract) where you are yourself the contracting party; where you act for
              a company or organisation, Art. 6(1)(f) GDPR (legitimate interest in answering business enquiries and maintaining
              the business relationship).
            </li>
            <li>Protecting the form against spam and abuse: Art. 6(1)(f) GDPR (legitimate interest in a secure, usable form).</li>
            <li>
              Meeting legal obligations, for example under tax, accounting, customs, export-control and sanctions law: Art.
              6(1)(c) GDPR.
            </li>
          </ul>
          <h3>Transmission and spam protection</h3>
          <p>
            Your submission is sent to MEK Parts by e-mail through an SMTP mail service; the website does not store it in a
            database. An automatic confirmation with your reference number may be sent to the e-mail address you entered. To
            limit abuse, the server counts requests per IP address (for IPv6, per network prefix) for about ten minutes in
            volatile memory, without writing this to disk, and uses a hidden check field. No third-party CAPTCHA service is used.
          </p>
          <p>
            You are under no statutory or contractual obligation to provide your data. Without the required details, however, the
            form cannot be sent and a quote cannot be prepared.
          </p>
        </>
      ),
    },
    {
      id: 'contact',
      title: 'E-mail, telephone and WhatsApp',
      body: (
        <>
          <p>
            If you write or call, MEK Parts processes your contact details and the content of the communication to deal with your
            matter, on the same legal bases as described for the <a href="#quote-form">quote form</a>.
          </p>
          <h3 id="whatsapp">WhatsApp</h3>
          <p>
            This website contains plain links to WhatsApp. No WhatsApp code is loaded and nothing is sent to WhatsApp unless you
            click such a link. The link may fill in a draft message, for example naming the product or country of the page you
            were on; you can change or delete it before sending.
          </p>
          <p>
            If you use WhatsApp, the provider processes your data, including your phone number and metadata, under its own{' '}
            <a href={WHATSAPP_POLICY} target="_blank" rel="noopener noreferrer">
              privacy policy
            </a>
            . For users in the European Region the provider is WhatsApp Ireland Limited, Merrion Road, Dublin 4, D04 X2K5,
            Ireland. According to that policy, data is also transferred to the USA and other countries outside the European
            Economic Area.
          </p>
          {whatsappInUae && (
            <p>
              The WhatsApp number published on this website ({site.contact.whatsappDisplay}) is a United Arab Emirates number.
              Messages sent to it are therefore received outside the European Economic Area (see{' '}
              <a href="#transfers">transfers</a>).
            </p>
          )}
          <p>
            Using WhatsApp is voluntary — you can always use the quote form or e-mail instead. Legal basis for MEK Parts&apos;
            processing of your messages: Art. 6(1)(b) and (f) GDPR.
          </p>
        </>
      ),
    },
    analyticsEnabled && {
      id: 'statistics',
      title: 'Website statistics (Umami)',
      body: (
        <p>
          To understand which pages are useful, this website uses Umami, an open-source analytics tool operated on a server
          controlled by MEK Parts; no data is passed to third parties. Umami sets no cookies and creates no user profiles. When a
          page is opened, the script transmits the page address (without query parameters), the referring page, browser, operating
          system, device type, screen size and language; the country is derived from the IP address, which is not stored. Visits
          are counted using a daily changing anonymous identifier, so the aggregated statistics cannot be traced back to
          individual persons. Browsers that send a &ldquo;Do Not Track&rdquo; signal are not counted. Legal basis: Art. 6(1)(f)
          GDPR (legitimate interest in improving the website). You can object at any time, for example by enabling &ldquo;Do Not
          Track&rdquo; in your browser.
        </p>
      ),
    },
    {
      id: 'links',
      title: 'External links',
      body: (
        <p>
          Pages on this website link to external sources (for example statistics and manufacturer publications) and to{' '}
          <a href={site.parent.url} target="_blank" rel="noopener">
            mek-global.com
          </a>
          . No data is transmitted to these websites until you follow a link; from then on their privacy policies apply.
        </p>
      ),
    },
    {
      id: 'recipients',
      title: 'Recipients',
      body: (
        <>
          <p>Where necessary for the purposes described above, personal data is passed to:</p>
          <ul>
            <li>
              hosting, security and content delivery (<a href="#cloudflare">Cloudflare</a>) and e-mail service providers acting on
              behalf of MEK Parts;
            </li>
            <li>{site.parent.legalName} in the United Arab Emirates, where your request is handled jointly;</li>
            <li>carriers, freight forwarders and customs service providers once an order is placed;</li>
            <li>banks, tax and legal advisers, public authorities and courts, where necessary or required by law;</li>
            <li>the provider of WhatsApp, if you choose to contact MEK Parts that way.</li>
          </ul>
        </>
      ),
    },
    {
      id: 'transfers',
      title: 'Transfers outside the European Economic Area',
      body: (
        <>
          <ul>
            <li>
              <strong>United Arab Emirates</strong> ({site.parent.legalName}
              {whatsappInUae && ', WhatsApp number'}): the European Commission has not adopted an adequacy decision for this
              country.{' '}
              {l.parentSccSigned
                ? 'Transfers to MEK Global are based on the EU Standard Contractual Clauses (Art. 46(2)(c) GDPR).'
                : 'Data is transferred there only where this is necessary to take the steps you request before a contract, or to conclude or perform a contract with you or in your interest (Art. 49(1)(b) and (c) GDPR).'}
            </li>
            <li>
              <strong>USA</strong> (<a href="#cloudflare">Cloudflare</a>, WhatsApp): transfers to companies certified under the
              EU-U.S. Data Privacy Framework are covered by the Commission&apos;s adequacy decision (Implementing Decision (EU)
              2023/1795, Art. 45 GDPR). Other safeguards, including Standard Contractual Clauses, are named in Cloudflare&apos;s
              addendum and in WhatsApp&apos;s privacy policy.
            </li>
            <li>
              <strong>Delivery countries:</strong> once you order, the data needed for shipment and customs is sent to the country
              of destination (Art. 49(1)(b) and (c) GDPR).
            </li>
            <li>
              <strong>Service providers</strong> outside the European Economic Area are used only on the basis of an adequacy
              decision or appropriate safeguards (Art. 45 and 46 GDPR).
            </li>
          </ul>
          <p>
            In a country without an adequacy decision the level of data protection may be lower than in the EU, and your rights may
            be harder to enforce. For information on the safeguards used, and a copy where safeguards under Art. 46 GDPR apply,
            write to {mail}.
          </p>
        </>
      ),
    },
    {
      id: 'retention',
      title: 'How long data is kept',
      body: (
        <ul>
          <li>Server log files: no longer than 14 days, unless a security incident requires longer retention.</li>
          <li>Request counter against form abuse: about ten minutes, in volatile memory only.</li>
          <li>Enquiries and quotes that do not lead to a contract: normally 24 months after the last communication.</li>
          <li>
            Contracts, invoices and other accounting and tax records: for the statutory retention period, in Portugal generally ten
            years (e.g. Art. 52 of the VAT Code).
          </li>
          <li>Longer only where needed to establish, exercise or defend legal claims or where the law requires it.</li>
        </ul>
      ),
    },
    {
      id: 'rights',
      title: 'Your rights',
      body: (
        <>
          <p>Under the conditions set out in the GDPR, you have the right to:</p>
          <ul>
            <li>access the personal data concerning you and receive a copy (Art. 15 GDPR);</li>
            <li>have inaccurate data corrected and incomplete data completed (Art. 16 GDPR);</li>
            <li>erasure (Art. 17 GDPR) and restriction of processing (Art. 18 GDPR);</li>
            <li>data portability (Art. 20 GDPR);</li>
            <li>
              withdraw any consent at any time with effect for the future (Art. 7(3) GDPR)
              {!analyticsEnabled && ' — this website currently asks for none'};
            </li>
            <li>
              <a href="#objection">object</a> to processing (Art. 21 GDPR);
            </li>
            <li>lodge a complaint with a supervisory authority (Art. 77 GDPR).</li>
          </ul>
          <p>
            To exercise your rights, an informal message to {mail} is enough. As a rule this is free of charge. You receive a reply
            within one month; for complex or numerous requests the GDPR allows an extension by up to two further months, of which
            you would be informed. If there are reasonable doubts about your identity, additional information may be requested.
          </p>
          <h3>Supervisory authority</h3>
          <p>
            The competent authority in Portugal is the Comissão Nacional de Proteção de Dados (CNPD), Av. D. Carlos I, 134, 1.º,
            1200-651 Lisboa, <a href="mailto:geral@cnpd.pt">geral@cnpd.pt</a>,{' '}
            <a href="https://www.cnpd.pt" target="_blank" rel="noopener noreferrer">
              www.cnpd.pt
            </a>
            . You may also complain to a supervisory authority in the EU Member State where you live or work or where the alleged
            infringement took place.
          </p>
        </>
      ),
    },
    {
      id: 'objection',
      title: 'Your right to object',
      body: (
        <div className="crop space-y-3 border border-ink bg-card p-5 sm:p-6">
          <p>
            <strong>
              Where MEK Parts processes your personal data on the basis of legitimate interests (Art. 6(1)(f) GDPR), you have the
              right to object at any time, on grounds relating to your particular situation (Art. 21 GDPR).
            </strong>
          </p>
          <p>
            MEK Parts will then no longer process the data unless it demonstrates compelling legitimate grounds which override your
            interests, rights and freedoms, or the processing serves to establish, exercise or defend legal claims.
          </p>
          <p>Where personal data is processed for direct marketing, you may object at any time without giving reasons.</p>
          <p>An informal message to {mail} is enough.</p>
        </div>
      ),
    },
    {
      id: 'security',
      title: 'Security and automated decisions',
      body: (
        <p>
          All connections to this website are encrypted using TLS (HTTPS). No automated decision-making, including profiling,
          within the meaning of Art. 22 GDPR takes place.
        </p>
      ),
    },
    {
      id: 'changes',
      title: 'Changes to this policy',
      body: (
        <p>
          This policy is updated when the website or legal requirements change. The current version is always available at{' '}
          <Link href="/legal/privacy/">{site.url.replace(/^https?:\/\//, '')}/legal/privacy/</Link>.
        </p>
      ),
    },
  ]
  const shown = sections.filter((s): s is Section => Boolean(s))

  return (
    <LegalPage title="Privacy Policy" path="/legal/privacy/" updated="5 December 2026">
      <p>
        This policy gives the information required by the EU General Data Protection Regulation (GDPR): which personal data is
        processed when you use this website and contact MEK Parts, for what purposes, on which legal basis, who receives it, how
        long it is kept and which rights you have — including your <a href="#objection">right to object</a>.
      </p>
      <nav aria-label="Contents">
        <ol>
          {shown.map((s) => (
            <li key={s.id}>
              <a href={`#${s.id}`}>{s.title}</a>
            </li>
          ))}
        </ol>
      </nav>
      {shown.map((s, i) => (
        <Fragment key={s.id}>
          <h2 id={s.id}>
            {i + 1}. {s.title}
          </h2>
          {s.body}
        </Fragment>
      ))}
    </LegalPage>
  )
}

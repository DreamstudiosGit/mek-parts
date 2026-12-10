/**
 * Central company configuration.
 * Everything marked `null` or flagged in OPEN-QUESTIONS.md must be confirmed by MEK Parts
 * before going live. The UI hides optional values that are null; legal pages show a
 * visible "[to be completed]" marker instead.
 */

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://mek-parts.com').replace(/\/$/, '')

export const site = {
  name: 'MEK Parts',
  tagline: 'Genuine Cat® parts. Sourced internationally. Below OEM list price.',
  description:
    'MEK Parts, based in Madeira, Portugal, is an independent supplier of genuine Cat® parts, engines and components, sourced through an international network at a discount to dealer list prices. Part of MEK Global.',
  url: SITE_URL,
  locale: 'en',
  ogLocale: 'en_GB',

  parent: {
    name: 'MEK Global',
    legalName: 'MEK Global LLC',
    url: 'https://mek-global.com/',
    /** Year MEK Parts became part of MEK Global — confirm (OPEN-QUESTIONS.md #2). */
    since: 2022,
    /** Verifiable statements published on https://mek-global.com/about-us/ */
    facts: {
      aboutUrl: 'https://mek-global.com/about-us/',
    },
  },

  contact: {
    /** International format without + or spaces, used for wa.me links. Confirm (OPEN-QUESTIONS.md #3). */
    // `||` (not `??`): empty Docker build args must fall back to the defaults
    whatsapp: process.env.NEXT_PUBLIC_WHATSAPP || '971508507179',
    whatsappDisplay: process.env.NEXT_PUBLIC_WHATSAPP_DISPLAY || '+971 50 850 7179',
    email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || 'info@mek-parts.com',
    quoteEmail: process.env.NEXT_PUBLIC_RFQ_EMAIL || process.env.NEXT_PUBLIC_CONTACT_EMAIL || 'info@mek-parts.com',
    phone: null as string | null,
    phoneDisplay: null as string | null,
    /** Shown on /contact, e.g. 'Sun–Thu, 09:00–18:00 GST'. */
    hours: null as string | null,
  },

  /**
   * Named contact shown next to the calls to action. The portrait is deliberately a small file (176 px).
   * email / whatsapp: personal contact details — until they are set, the general ones above are used.
   */
  contactPerson: {
    name: 'Michael Warmers',
    role: 'International Sales Manager',
    photo: '/images/team/michael-warmers.webp?v=2',
    linkedin: 'https://www.linkedin.com/in/michael-warmers-30836a40a/',
    xing: 'https://www.xing.com/profile/Michael_Warmers020894',
    email: (process.env.NEXT_PUBLIC_CONTACT_PERSON_EMAIL || null) as string | null,
    /** International format without + or spaces, for wa.me links. */
    whatsapp: (process.env.NEXT_PUBLIC_CONTACT_PERSON_WHATSAPP || null) as string | null,
  } as {
    name: string
    role: string
    photo: string
    linkedin: string | null
    xing: string | null
    email: string | null
    whatsapp: string | null
  } | null,

  /** Legal entity behind mek-parts.com — required for imprint and privacy policy. */
  legal: {
    companyName: 'MEK PARTS, UNIPESSOAL LDA' as string | null,
    /** shown under the company name */
    zone: 'Zona Franca da Madeira' as string | null,
    legalForm: 'Sociedade Unipessoal por Quotas (private limited company)' as string | null,
    street: 'Rua Nova de São Pedro, nº 54, 2º andar, sala D' as string | null,
    postalCode: '9000-048' as string | null,
    city: 'Funchal' as string | null,
    region: 'Madeira' as string | null,
    country: 'Portugal' as string | null,
    countryCode: 'PT',
    /** registry authority — still to be confirmed by MEK Parts */
    registryAuthority: null as string | null,
    registry: '519594525' as string | null, // registration number (= NIPC)
    nipc: '519594525' as string | null,
    vatId: 'PT519594525' as string | null,
    shareCapital: 'EUR 5,000.00' as string | null,
    cae: '46630-R4' as string | null,
    activity:
      'International wholesale, import, export and distribution of construction machinery, industrial equipment, engines, spare parts, components and accessories.' as
        | string
        | null,
    representedBy: null as string | null, // managing director (gerente) — still to be confirmed
    privacyContactEmail: null as string | null,
    /** Server running Coolify. Contracting entity for EU customers per Hostinger's terms of service, section 2. */
    hostingProvider: 'Hostinger International Ltd., 61 Lordou Vironos str., 6023 Larnaca, Cyprus' as string | null,
    hostingLocation: 'Germany' as string | null,
    /** Hostinger's data processing addendum, incorporated into its terms of service by reference. */
    hostingDpaUrl: 'https://www.hostinger.com/legal/dpa' as string | null,
    /** Set to true only once EU Standard Contractual Clauses with MEK Global (UAE) are signed — the privacy policy then says so. */
    parentSccSigned: false as boolean,
  },

  social: {
    linkedin: null as string | null,
  },
} as const

export const TODO = '[to be completed]'

export const whatsappHref = (message?: string) =>
  `https://wa.me/${site.contact.whatsapp}${message ? `?text=${encodeURIComponent(message)}` : ''}`

export const absoluteUrl = (path = '/') => `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`

export const analytics = {
  /** Optional, cookieless, self-hosted Umami (e.g. on the same Coolify server). */
  umamiSrc: process.env.NEXT_PUBLIC_UMAMI_SRC || null,
  umamiWebsiteId: process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID || null,
}
export const analyticsEnabled = Boolean(analytics.umamiSrc && analytics.umamiWebsiteId)

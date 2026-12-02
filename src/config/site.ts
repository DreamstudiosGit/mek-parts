/**
 * Central company configuration.
 * Everything marked `null` or flagged in OPEN-QUESTIONS.md must be confirmed by MEK Parts
 * before going live. The UI hides optional values that are null; legal pages show a
 * visible "[to be completed]" marker instead.
 */

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://mek-parts.com').replace(/\/$/, '')

export const site = {
  name: 'MEK Parts',
  tagline: 'Genuine Cat® parts. Sourced internationally. Below dealer list price.',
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
    photo: '/images/team/michael-warmers.webp',
    email: (process.env.NEXT_PUBLIC_CONTACT_PERSON_EMAIL || null) as string | null,
    /** International format without + or spaces, for wa.me links. */
    whatsapp: (process.env.NEXT_PUBLIC_CONTACT_PERSON_WHATSAPP || null) as string | null,
  } as { name: string; role: string; photo: string; email: string | null; whatsapp: string | null } | null,

  /** Legal entity behind mek-parts.com — required for imprint and privacy policy. */
  legal: {
    companyName: null as string | null, // e.g. 'MEK Parts FZ-LLC'
    street: null as string | null,
    postalCode: null as string | null,
    city: null as string | null,
    /** Seat of the company (confirmed by MEK Parts): Madeira, Portugal. Street and city still to be added. */
    region: 'Madeira' as string | null,
    country: 'Portugal' as string | null,
    countryCode: 'PT',
    registry: null as string | null, // commercial register / trade licence no.
    vatId: null as string | null,
    representedBy: null as string | null, // managing director(s)
    privacyContactEmail: null as string | null,
    hostingProvider: null as string | null, // server/hosting provider running Coolify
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

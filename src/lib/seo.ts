import type { Metadata } from 'next'
import { absoluteUrl, site } from '@/config/site'
import type { Faq } from './content/schema'
import { ogPath } from './og-data'

export function pageMetadata({
  title,
  description,
  path,
  type = 'website',
  noindex,
}: {
  title: string
  description: string
  path: string
  type?: 'website' | 'article'
  noindex?: boolean
}): Metadata {
  const url = absoluteUrl(path)
  // add the brand suffix only if it fits into ~60 characters (Google truncates beyond that)
  const fullTitle = /mek parts/i.test(title) || title.length + 12 > 60 ? title : `${title} | MEK Parts`
  const image = { url: absoluteUrl(ogPath(path)), width: 1200, height: 630, alt: fullTitle }
  return {
    title: { absolute: fullTitle },
    description,
    alternates: { canonical: url },
    openGraph: {
      type,
      url,
      title: fullTitle,
      description,
      siteName: site.name,
      locale: site.ogLocale,
      images: path.startsWith('/legal/') || noindex ? undefined : [image],
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description,
      images: path.startsWith('/legal/') || noindex ? undefined : [image.url],
    },
    // only set on noindex pages, so indexable pages inherit the layout's robots (max-image-preview etc.)
    ...(noindex ? { robots: { index: false, follow: true } } : {}),
  }
}

/* ----------------------------------------------------------------- JSON-LD */

export const ORG_ID = `${site.url}/#organization`
export const WEBSITE_ID = `${site.url}/#website`

export function organizationLd() {
  const person = site.contactPerson
  const personProfiles = [person?.linkedin, person?.xing].filter((url): url is string => Boolean(url))
  const address = site.legal.countryCode
    ? {
        '@type': 'PostalAddress',
        streetAddress: site.legal.street ?? undefined,
        postalCode: site.legal.postalCode ?? undefined,
        addressLocality: site.legal.city ?? undefined,
        addressRegion: site.legal.region ?? undefined,
        addressCountry: site.legal.countryCode,
      }
    : undefined
  return {
    '@type': 'Organization',
    '@id': ORG_ID,
    name: site.name,
    legalName: site.legal.companyName ?? undefined,
    url: site.url,
    logo: absoluteUrl('/brand/mek-parts-logo.png'),
    description: site.description,
    disambiguatingDescription:
      'Independent supplier of genuine Caterpillar parts; not affiliated with, authorized or endorsed by Caterpillar Inc.',
    email: site.contact.email,
    telephone: site.contact.phone ?? undefined,
    address,
    // identifiers from the commercial register, as in the imprint
    vatID: site.legal.vatId ?? undefined,
    taxID: site.legal.nipc ?? undefined,
    parentOrganization: { '@type': 'Organization', name: site.parent.legalName, url: site.parent.url },
    employee: person
      ? {
          '@type': 'Person',
          name: person.name,
          jobTitle: person.role,
          sameAs: personProfiles.length ? personProfiles : undefined,
        }
      : undefined,
    sameAs: site.social.linkedin ? [site.social.linkedin] : undefined,
    areaServed: { '@type': 'Place', name: 'Worldwide' },
    knowsAbout: [
      'Genuine Caterpillar parts',
      'Cat engines',
      'Cat engine components',
      'Heavy equipment spare parts',
      'Mining equipment parts',
      'Undercarriage',
      'Ground engaging tools',
    ],
    contactPoint: [
      {
        '@type': 'ContactPoint',
        contactType: 'sales',
        name: person?.name,
        email: person?.email ?? site.contact.email,
        telephone: site.contact.phone ?? `+${site.contact.whatsapp}`,
        availableLanguage: ['English'],
        areaServed: 'Worldwide',
      },
    ],
  }
}

export function websiteLd() {
  return {
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    url: site.url,
    name: site.name,
    publisher: { '@id': ORG_ID },
    inLanguage: 'en',
  }
}

export function breadcrumbLd(items: { name: string; path: string }[]) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: it.name,
      item: absoluteUrl(it.path),
    })),
  }
}

export function faqLd(faqs: Faq[]) {
  return {
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  }
}

export function serviceLd({
  name,
  description,
  path,
  serviceType,
  areaServed,
}: {
  name: string
  description: string
  path: string
  serviceType: string
  areaServed?: { type: 'Country' | 'Continent' | 'Place'; name: string }
}) {
  return {
    '@type': 'Service',
    '@id': `${absoluteUrl(path)}#service`,
    name,
    description,
    serviceType,
    url: absoluteUrl(path),
    provider: { '@id': ORG_ID },
    areaServed: areaServed ? { '@type': areaServed.type, name: areaServed.name } : { '@type': 'Place', name: 'Worldwide' },
  }
}

export function articleLd({
  title,
  description,
  path,
  datePublished,
  dateModified,
  author,
}: {
  title: string
  description: string
  path: string
  datePublished: string
  dateModified: string
  author: string
}) {
  return {
    '@type': 'Article',
    headline: title,
    description,
    mainEntityOfPage: absoluteUrl(path),
    image: [absoluteUrl(ogPath(path))],
    datePublished,
    dateModified,
    author: { '@type': 'Organization', name: author, url: site.url },
    publisher: { '@id': ORG_ID },
    inLanguage: 'en',
  }
}

export function graph(...nodes: Array<Record<string, unknown> | null | undefined>) {
  return { '@context': 'https://schema.org', '@graph': nodes.filter(Boolean) }
}

/* ------------------------------------------------- equipment reference (KB) */

const CAT_BRAND = { '@type': 'Brand', name: 'Caterpillar' }

/** Stable @id of a model generation page, so parts and families can point at it. */
export const modelLdId = (path: string) => `${absoluteUrl(path)}#model`

/**
 * A model generation as schema.org ProductModel: years, predecessor/successor and specifications as
 * PropertyValue. No offer — these pages describe the machine, they do not sell it.
 */
export function productModelLd({
  path,
  name,
  description,
  alternateNames,
  category,
  productionFrom,
  familyName,
  familyPath,
  predecessorPath,
  successorPath,
  properties,
}: {
  path: string
  name: string
  description: string
  alternateNames?: string[]
  category: string
  productionFrom?: number | null
  familyName?: string
  familyPath?: string
  predecessorPath?: string
  successorPath?: string
  properties: { name: string; value: string }[]
}) {
  return {
    '@type': 'ProductModel',
    '@id': modelLdId(path),
    name,
    description,
    alternateName: alternateNames?.length ? alternateNames : undefined,
    category,
    url: absoluteUrl(path),
    brand: CAT_BRAND,
    manufacturer: { '@type': 'Organization', name: 'Caterpillar Inc.' },
    productionDate: productionFrom ? String(productionFrom) : undefined,
    isVariantOf: familyName && familyPath ? { '@type': 'ProductGroup', name: familyName, url: absoluteUrl(familyPath), brand: CAT_BRAND } : undefined,
    predecessorOf: successorPath ? { '@id': modelLdId(successorPath) } : undefined,
    successorOf: predecessorPath ? { '@id': modelLdId(predecessorPath) } : undefined,
    additionalProperty: properties.map((p) => ({ '@type': 'PropertyValue', name: p.name, value: p.value })),
  }
}

/** A genuine Cat part number with the machines it is documented for. */
export function partLd({
  path,
  number,
  compact,
  name,
  category,
  description,
  fits,
}: {
  path: string
  number: string
  compact: string
  name: string
  category: string
  description: string
  fits: { name: string; path: string }[]
}) {
  return {
    '@type': 'Product',
    '@id': `${absoluteUrl(path)}#part`,
    name: `Cat ${number} ${name}`,
    description,
    mpn: number,
    sku: compact,
    category,
    url: absoluteUrl(path),
    brand: CAT_BRAND,
    manufacturer: { '@type': 'Organization', name: 'Caterpillar Inc.' },
    isAccessoryOrSparePartFor: fits.map((f) => ({ '@type': 'ProductModel', '@id': modelLdId(f.path), name: f.name, url: absoluteUrl(f.path) })),
  }
}

/** Reference article wrapper (TechArticle) for family, model and part pages. */
export function techArticleLd({
  title,
  description,
  path,
  dateModified,
  aboutId,
  citations,
}: {
  title: string
  description: string
  path: string
  /** YYYY-MM or YYYY-MM-DD */
  dateModified: string
  aboutId?: string
  citations?: { title: string; url: string; publisher: string }[]
}) {
  return {
    '@type': 'TechArticle',
    '@id': `${absoluteUrl(path)}#article`,
    headline: title,
    description,
    mainEntityOfPage: absoluteUrl(path),
    image: [absoluteUrl(ogPath(path))],
    dateModified: dateModified.length === 7 ? `${dateModified}-01` : dateModified,
    author: { '@id': ORG_ID },
    publisher: { '@id': ORG_ID },
    inLanguage: 'en',
    about: aboutId ? { '@id': aboutId } : undefined,
    citation: citations?.slice(0, 40).map((c) => ({ '@type': 'CreativeWork', name: c.title, url: c.url, publisher: { '@type': 'Organization', name: c.publisher } })),
  }
}

export function itemListLd(name: string, items: { name: string; path: string }[]) {
  return {
    '@type': 'ItemList',
    name,
    numberOfItems: items.length,
    itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, url: absoluteUrl(it.path) })),
  }
}

/* ------------------------------------------------------------- market data */

/** The page itself, with its review date and the thing it is mainly about. */
export function webPageLd({
  path,
  title,
  description,
  dateModified,
  mainEntityId,
  about,
}: {
  path: string
  title: string
  description: string
  /** YYYY-MM or YYYY-MM-DD */
  dateModified: string
  mainEntityId?: string
  about?: { type: 'Country' | 'Place'; name: string }
}) {
  return {
    '@type': 'WebPage',
    '@id': `${absoluteUrl(path)}#webpage`,
    url: absoluteUrl(path),
    name: title,
    description,
    isPartOf: { '@id': WEBSITE_ID },
    publisher: { '@id': ORG_ID },
    inLanguage: 'en',
    dateModified: dateModified.length === 7 ? `${dateModified}-01` : dateModified,
    about: about ? { '@type': about.type, name: about.name } : undefined,
    mainEntity: mainEntityId ? { '@id': mainEntityId } : undefined,
  }
}

/**
 * A table of official statistics shown on a page, as schema.org Dataset. The figures stay the
 * source's: `isBasedOn` and `creator` name the statistical office, MEK Parts is only the publisher
 * of the extract. `distribution` is set only where the source's licence allows a download.
 */
export function datasetLd({
  path,
  name,
  description,
  country,
  from,
  to,
  dateModified,
  variables,
  keywords,
  source,
  licenseUrl,
  csvPath,
}: {
  path: string
  name: string
  description: string
  country: string
  from: number
  to: number
  /** date of the source data, YYYY-MM-DD */
  dateModified: string
  variables: string[]
  keywords: string[]
  source: { name: string; publisher: string; url: string }
  licenseUrl?: string
  csvPath?: string
}) {
  return {
    '@type': 'Dataset',
    '@id': `${absoluteUrl(path)}#dataset`,
    name,
    description,
    url: `${absoluteUrl(path)}#trade`,
    keywords,
    temporalCoverage: `${from}/${to}`,
    spatialCoverage: { '@type': 'Country', name: country },
    variableMeasured: variables,
    dateModified,
    isAccessibleForFree: true,
    license: licenseUrl,
    creator: { '@type': 'Organization', name: source.publisher },
    publisher: { '@id': ORG_ID },
    isBasedOn: { '@type': 'Dataset', name: source.name, url: source.url, publisher: { '@type': 'Organization', name: source.publisher } },
    distribution: csvPath ? [{ '@type': 'DataDownload', encodingFormat: 'text/csv', contentUrl: absoluteUrl(csvPath) }] : undefined,
  }
}

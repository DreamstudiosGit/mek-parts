import type { Metadata, Viewport } from 'next'
import { Archivo, IBM_Plex_Mono, IBM_Plex_Sans } from 'next/font/google'
import Script from 'next/script'
import { Footer } from '@/components/footer'
import { Header } from '@/components/header'
import { JsonLd } from '@/components/json-ld'
import { Motion } from '@/components/motion'
import { QuickActions } from '@/components/quick-actions'
import { analytics, analyticsEnabled, site } from '@/config/site'
import { graph, organizationLd, websiteLd } from '@/lib/seo'
import './globals.css'

// next/font downloads the font files at build time and serves them from this domain:
// no request to Google from the visitor's browser (GDPR).
const display = Archivo({ subsets: ['latin'], axes: ['wdth'], variable: '--font-archivo', display: 'swap' })
const sans = IBM_Plex_Sans({ subsets: ['latin'], weight: ['400', '500', '600', '700'], variable: '--font-plex-sans', display: 'swap' })
const mono = IBM_Plex_Mono({ subsets: ['latin'], weight: ['400', '500'], variable: '--font-plex-mono', display: 'swap' })

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: 'Genuine Cat® Parts, Engines & Components | MEK Parts',
    template: '%s | MEK Parts',
  },
  description: site.description,
  applicationName: site.name,
  authors: [{ name: site.name, url: site.url }],
  creator: site.name,
  publisher: site.name,
  formatDetection: { telephone: false, email: false, address: false },
  openGraph: { siteName: site.name, locale: site.ogLocale, type: 'website' },
  twitter: { card: 'summary_large_image' },
  robots: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 },
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || undefined,
    other: process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION
      ? { 'msvalidate.01': process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION }
      : undefined,
  },
}

export const viewport: Viewport = {
  themeColor: '#0b1c25',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
        {analyticsEnabled && (
          <script dangerouslySetInnerHTML={{ __html: `
            window.mekAnalyticsBeforeSend = function (_type, payload) {
              const strip = function (value) {
                return typeof value === 'string' ? value.split(/[?#]/, 1)[0] : value
              }
              const url = strip(payload.url)
              if (url && new URL(url, window.location.origin).pathname.startsWith('/request-a-quote')) return false
              return { ...payload, url, referrer: strip(payload.referrer) }
            }
          ` }} />
        )}
      </head>
      <body className="min-h-dvh pb-14 md:pb-0">
        <a
          href="#main"
          className="sr-only z-[100] bg-accent px-4 py-3 font-semibold text-white focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
        >
          Skip to content
        </a>
        <Header />
        <main id="main">{children}</main>
        <Footer />
        <QuickActions />
        <Motion />
        <JsonLd data={graph(organizationLd(), websiteLd())} />
        {analyticsEnabled && (
          <Script
            src={analytics.umamiSrc!}
            data-website-id={analytics.umamiWebsiteId!}
            data-exclude-search="true"
            data-exclude-hash="true"
            data-do-not-track="true"
            data-before-send="mekAnalyticsBeforeSend"
            strategy="afterInteractive"
          />
        )}
      </body>
    </html>
  )
}

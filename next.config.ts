import type { NextConfig } from 'next'

const isProd = process.env.NODE_ENV === 'production'

/** Optional self-hosted Umami origin (cookieless analytics). */
const umamiOrigin = (() => {
  try {
    return process.env.NEXT_PUBLIC_UMAMI_SRC ? new URL(process.env.NEXT_PUBLIC_UMAMI_SRC).origin : ''
  } catch {
    return ''
  }
})()

const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isProd ? '' : " 'unsafe-eval'"}${umamiOrigin ? ` ${umamiOrigin}` : ''}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  `connect-src 'self'${umamiOrigin ? ` ${umamiOrigin}` : ''}${isProd ? '' : ' ws: wss:'}`,
  "frame-ancestors 'none'",
  "form-action 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  ...(isProd ? ['upgrade-insecure-requests'] : []),
].join('; ')

const securityHeaders = [
  { key: 'Content-Security-Policy', value: csp },
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), interest-cohort=(), browsing-topics=()' },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
]

const nextConfig: NextConfig = {
  output: 'standalone',
  trailingSlash: true,
  poweredByHeader: false,
  reactStrictMode: true,
  images: {
    formats: ['image/avif', 'image/webp'],
  },
  async headers() {
    return [
      { source: '/:path*', headers: securityHeaders },
      { source: '/request-a-quote/:path*', headers: [{ key: 'Referrer-Policy', value: 'no-referrer' }] },
    ]
  },
  async rewrites() {
    return [{ source: '/:key([a-zA-Z0-9-]{32,128})\\.txt', destination: '/indexnow-verify/:key.txt' }]
  },
  async redirects() {
    return [
      { source: '/request-a-quote/thanks', destination: '/request-a-quote/', permanent: false },
      { source: '/contact-us', destination: '/contact/', permanent: true },
      { source: '/rfq', destination: '/request-a-quote/', permanent: true },
      { source: '/quote', destination: '/request-a-quote/', permanent: true },
      { source: '/imprint', destination: '/legal/imprint/', permanent: true },
      { source: '/impressum', destination: '/legal/imprint/', permanent: true },
      { source: '/privacy', destination: '/legal/privacy/', permanent: true },
      { source: '/datenschutz', destination: '/legal/privacy/', permanent: true },
    ]
  },
}

export default nextConfig

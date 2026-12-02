import type { MetadataRoute } from 'next'
import { site } from '@/config/site'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'MEK Parts — Genuine Cat® parts',
    short_name: 'MEK Parts',
    description: site.description,
    start_url: '/',
    display: 'standalone',
    background_color: '#f5f4f0',
    theme_color: '#16394d',
    icons: [
      { src: '/icon.svg', type: 'image/svg+xml', sizes: 'any' },
      { src: '/apple-icon', type: 'image/png', sizes: '180x180' },
    ],
  }
}

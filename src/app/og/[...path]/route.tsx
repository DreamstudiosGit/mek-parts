import { ImageResponse } from 'next/og'
import { MARK_AMBER, MARK_NAVY } from '@/components/mek-mark'
import { BRAND } from '@/config/brand'
import { site } from '@/config/site'
import { ogFor } from '@/lib/og-data'
import { allRoutes } from '@/lib/routes'

export const dynamic = 'force-static'
export const dynamicParams = false

export function generateStaticParams() {
  return allRoutes()
    .filter((r) => !r.path.startsWith('/legal/'))
    .map((r) => {
      const p = r.path.replace(/^\/|\/$/g, '') || 'home'
      const segs = p.split('/')
      segs[segs.length - 1] = `${segs[segs.length - 1]}.png`
      return { path: segs }
    })
}

export async function GET(_req: Request, ctx: { params: Promise<{ path: string[] }> }) {
  const { path } = await ctx.params
  const p = path.join('/').replace(/\.png$/, '')
  const { eyebrow, title } = ogFor(p === 'home' ? '' : p)

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '64px 72px',
          background: BRAND.night,
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)',
          backgroundSize: '80px 80px',
          color: '#fff',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', width: 170 }}>
          <svg width="170" height="75" viewBox="0 0 1000 444">
            <path d={MARK_NAVY} fill="#ffffff" />
            <path d={MARK_AMBER} fill={BRAND.amber} />
          </svg>
          <div style={{ display: 'flex', marginTop: 6, justifyContent: 'space-between', fontSize: 26, fontWeight: 800, color: '#ffffff' }}>
            {'PARTS'.split('').map((ch, i) => (
              <span key={i}>{ch}</span>
            ))}
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <span style={{ fontSize: 22, letterSpacing: 4, textTransform: 'uppercase', color: BRAND.amber }}>{eyebrow}</span>
          <span style={{ marginTop: 18, fontSize: title.length > 60 ? 58 : 72, fontWeight: 800, lineHeight: 1.02, letterSpacing: -2, maxWidth: 1000 }}>
            {title}
          </span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 22, color: BRAND.fog }}>
          <span>Independent supplier of genuine Cat® parts · Part of MEK Global</span>
          <span style={{ color: '#fff' }}>{site.url.replace(/^https?:\/\//, '')}</span>
        </div>
      </div>
    ),
    { width: 1200, height: 630 },
  )
}

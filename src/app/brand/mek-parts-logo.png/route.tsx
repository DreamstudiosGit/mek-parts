import { ImageResponse } from 'next/og'
import { MARK_AMBER, MARK_NAVY } from '@/components/mek-mark'
import { BRAND } from '@/config/brand'

export const dynamic = 'force-static'

/** Square logo for structured data (Organization.logo). */
export function GET() {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: '#ffffff' }}>
        <svg width="460" height="204" viewBox="0 0 1000 444">
          <path d={MARK_NAVY} fill={BRAND.navy} />
          <path d={MARK_AMBER} fill={BRAND.amber} />
        </svg>
        <div style={{ display: 'flex', marginTop: 18, width: 460, justifyContent: 'space-between', fontSize: 72, fontWeight: 800, color: BRAND.navy }}>
          {'PARTS'.split('').map((ch, i) => (
            <span key={i}>{ch}</span>
          ))}
        </div>
      </div>
    ),
    { width: 600, height: 600 },
  )
}

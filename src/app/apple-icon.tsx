import { ImageResponse } from 'next/og'
import { MARK_AMBER, MARK_NAVY } from '@/components/mek-mark'
import { BRAND } from '@/config/brand'

export const size = { width: 180, height: 180 }
export const contentType = 'image/png'

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: BRAND.navy }}>
        <svg width="148" height="66" viewBox="0 0 1000 444">
          <path d={MARK_NAVY} fill="#ffffff" />
          <path d={MARK_AMBER} fill={BRAND.amber} />
        </svg>
      </div>
    ),
    size,
  )
}

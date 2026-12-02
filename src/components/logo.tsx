import { BRAND } from '@/config/brand'
import { MARK_AMBER, MARK_NAVY } from './mek-mark'
import { cx } from './ui'

/**
 * MEK mark (from the original MEK Global logo, vectorised) with "PARTS" set to the exact width of the mark —
 * the same lockup as "MEK GLOBAL TRADING".
 */
export function Logo({ dark, className, height = 46 }: { dark?: boolean; className?: string; height?: number }) {
  const ink = dark ? BRAND.white : BRAND.navy
  return (
    <svg
      viewBox="0 0 1000 600"
      height={height}
      width={(height * 1000) / 600}
      role="img"
      aria-label="MEK Parts"
      className={cx('block shrink-0', className)}
    >
      <path d={MARK_NAVY} fill={ink} />
      <path d={MARK_AMBER} fill={BRAND.amber} />
      <text
        x="0"
        y="590"
        textLength="1000"
        lengthAdjust="spacingAndGlyphs"
        fill={ink}
        style={{ font: '800 150px var(--font-archivo), Arial, sans-serif', fontStretch: '112%' }}
      >
        PARTS
      </text>
    </svg>
  )
}

/** Mark only (square-ish usage: favicons, small badges). */
export function LogoMark({ size = 34, dark, className }: { size?: number; dark?: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 1000 444" width={size} height={(size * 444) / 1000} aria-hidden focusable={false} className={className}>
      <path d={MARK_NAVY} fill={dark ? BRAND.white : BRAND.navy} />
      <path d={MARK_AMBER} fill={BRAND.amber} />
    </svg>
  )
}

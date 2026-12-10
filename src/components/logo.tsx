import Image from 'next/image'
import { BRAND } from '@/config/brand'
import { MARK_AMBER, MARK_NAVY } from './mek-mark'
import { cx } from './ui'

export function Logo({ dark, className, height = 46 }: { dark?: boolean; className?: string; height?: number }) {
  return (
    <Image
      src={dark ? '/brand/mek-parts-logo-on-dark.svg' : '/icon.svg'}
      alt="MEK Parts"
      height={height}
      width={Math.round((height * 1000) / 600)}
      className={cx('block shrink-0', className)}
      unoptimized
    />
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

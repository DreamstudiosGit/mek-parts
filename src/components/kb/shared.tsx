import Link from 'next/link'
import type { ReactNode } from 'react'
import type { ModelPart } from '@/lib/content/kb-schema'
import { compactNumber, kbHref } from '@/lib/content/kb'
import { cx } from '../ui'

/** Small bordered label in the site's drawing style. */
export function Tag({ children, tone = 'plain', className }: { children: ReactNode; tone?: 'plain' | 'amber' | 'navy' | 'dark'; className?: string }) {
  return (
    <span
      className={cx(
        'inline-block border px-1.5 py-0.5 font-mono text-[0.65rem] leading-tight tracking-wide whitespace-nowrap uppercase',
        tone === 'plain' && 'border-line-2 text-ink-2',
        tone === 'amber' && 'border-accent/40 bg-accent-soft text-accent-2',
        tone === 'navy' && 'border-navy bg-navy text-white',
        tone === 'dark' && 'border-white/20 text-white',
        className,
      )}
    >
      {children}
    </span>
  )
}

export const DEMAND: Record<ModelPart['demand'], { label: string; short: string; text: string }> = {
  scheduled: {
    label: 'Scheduled maintenance',
    short: 'Scheduled',
    text: 'On a published maintenance schedule or in a planned-maintenance (PM) kit, so demand recurs with the service interval.',
  },
  documented: {
    label: 'Documented demand',
    short: 'Documented',
    text: 'A cited source documents demand for this part directly.',
  },
  typical: {
    label: 'Typical wear or repair part',
    short: 'Typical',
    text: 'The number is verified for the machine. That it is ordered often is an engineering judgement, not a measured figure.',
  },
}

export const ROLE: Record<ModelPart['role'], string> = {
  maintenance: 'Maintenance',
  wear: 'Wear',
  repair: 'Repair',
}

/** Says how well the demand for a part is documented. */
export function DemandTag({ demand }: { demand: ModelPart['demand'] }) {
  return (
    <span title={DEMAND[demand].text}>
      <Tag tone={demand === 'typical' ? 'plain' : 'amber'}>{DEMAND[demand].short}</Tag>
    </span>
  )
}

/** Explains the three demand labels under a parts table. */
export function DemandLegend({ className }: { className?: string }) {
  return (
    <dl className={cx('grid gap-x-6 gap-y-2 text-sm text-muted sm:grid-cols-3', className)}>
      {(Object.keys(DEMAND) as ModelPart['demand'][]).map((k) => (
        <div key={k}>
          <dt>
            <DemandTag demand={k} />
          </dt>
          <dd className="mt-1 leading-snug">{DEMAND[k].text}</dd>
        </div>
      ))}
    </dl>
  )
}

/** Part number in both spellings, linked to its page in the part register. */
export function PartNumberLink({ number, className }: { number: string; className?: string }) {
  return (
    <Link href={kbHref.part(number)} className={cx('group inline-block whitespace-nowrap', className)}>
      <span className="link block font-mono font-medium text-ink group-hover:text-accent-2">{number}</span>
      <span className="block font-mono text-xs font-normal text-muted">{compactNumber(number)}</span>
    </Link>
  )
}

/** Mono serial-prefix chip, e.g. FAL. */
export function PrefixChip({ prefix, dark }: { prefix: string; dark?: boolean }) {
  return (
    <span className={cx('inline-block border px-1.5 py-0.5 font-mono text-xs font-medium tracking-wider', dark ? 'border-white/20 text-white' : 'border-line-2 bg-card text-ink')}>
      {prefix}
    </span>
  )
}

/** Honest box for what could not be verified. Renders nothing when the list is empty. */
export function DataGaps({ items, title = 'What could not be verified' }: { items: string[]; title?: string }) {
  if (!items.length) return null
  return (
    <aside className="border border-dashed border-line-2 bg-paper-2 p-5 sm:p-6">
      <p className="eyebrow text-muted">{title}</p>
      <ul className="mt-3 list-[square] space-y-2 pl-5 leading-relaxed text-ink-2 marker:text-line-2">
        {items.map((t, i) => (
          <li key={i}>{t}</li>
        ))}
      </ul>
    </aside>
  )
}

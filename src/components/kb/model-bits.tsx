import type { ReactNode } from 'react'
import { Cite, type Citations } from '@/components/content-blocks'
import { cx } from '@/components/ui'
import type { Model } from '@/lib/content/kb-schema'
import type { Source } from '@/lib/content/schema'

/** Empty table cell: a dash for the eye, "Not documented" for screen readers. Never a guessed value. */
export function Empty({ label = 'Not documented' }: { label?: string }) {
  return (
    <>
      <span aria-hidden="true" className="text-line-2">
        —
      </span>
      <span className="sr-only">{label}</span>
    </>
  )
}

/** "Cat 320" → "Cat® 320" for the first mention in a heading or lead. */
export const withReg = (name: string) => (/^Cat\b/.test(name) ? name.replace(/^Cat\b/, 'Cat®') : `Cat® ${name}`)

/** "Cat 320" → "320" */
export const bareName = (name: string) => name.replace(/^Cat\s+/, '')

/** Several citations in a row, de-duplicated by source number. */
export function Cites({ sources, cite }: { sources: Source[]; cite: Citations }) {
  const ns = [...new Set(sources.map((s) => cite.n(s)).filter(Boolean))].sort((a, b) => a - b)
  return (
    <>
      {ns.map((n) => (
        <Cite key={n} n={n} />
      ))}
    </>
  )
}

/**
 * Horizontally scrollable wrapper for wide tables. Focusable and labelled, so keyboard users can
 * scroll it with the arrow keys.
 */
export function ScrollBox({ label, children, className, dark }: { label: string; children: ReactNode; className?: string; dark?: boolean }) {
  return (
    <div
      role="region"
      aria-label={label}
      tabIndex={0}
      className={cx('relative overflow-x-auto border', dark ? 'border-white/15' : 'border-line bg-card', className)}
    >
      {children}
    </div>
  )
}

export const CERTAINTY: Record<Model['production']['certainty'], { label: string; tone: 'plain' | 'amber' | 'navy'; text: string }> = {
  manufacturer: {
    label: 'Manufacturer data',
    tone: 'navy',
    text: 'The years are stated by Caterpillar.',
  },
  'third-party': {
    label: 'Third-party data',
    tone: 'plain',
    text: 'Caterpillar does not publish these years; they come from an equipment database, dealer or trade source.',
  },
  conflicting: {
    label: 'Sources disagree',
    tone: 'amber',
    text: 'Published sources give different years; the basis below names the difference.',
  },
  unknown: {
    label: 'Not documented',
    tone: 'plain',
    text: 'No usable source for the production years was found.',
  },
}

/** "1 generation" / "8 generations" */
export const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`

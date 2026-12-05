import Link from 'next/link'
import type { Family, Model } from '@/lib/content/kb-schema'
import { familySpan, kbHref, modelsOfFamily, productionLabel } from '@/lib/content/kb'
import { ArrowRight } from '../icons'
import { cx } from '../ui'

/**
 * Entry points into the equipment reference from existing pages: one row per model family with its
 * generations as direct links.
 */
export function FamilyIndex({ families, showType = false, typeName }: { families: Family[]; showType?: boolean; typeName?: (slug: string) => string }) {
  if (!families.length) return null
  return (
    <ul className="cellgrid grid">
      {families.map((f) => {
        const models = modelsOfFamily(f.slug)
        const span = familySpan(f.slug)
        return (
          <li key={f.slug} className="bg-card p-5 sm:p-6">
            <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
              <Link href={kbHref.family(f)} className="group inline-flex items-baseline gap-2">
                <span className="font-display text-xl font-bold text-ink group-hover:text-accent-2">{f.name}</span>
                <ArrowRight size={16} aria-hidden className="translate-y-0.5 text-line-2 transition-all group-hover:translate-x-0.5 group-hover:text-accent-2" />
              </Link>
              <p className="eyebrow text-[0.66rem] text-muted">
                {showType && typeName ? `${typeName(f.machineType)} · ` : ''}
                {models.length} {models.length === 1 ? 'generation' : 'generations'}
                {span ? ` · ${span.from}–${span.ongoing ? 'today' : span.to}` : ''}
              </p>
            </div>
            <p className="mt-1 text-[0.95rem] text-muted">{f.sizeClass}</p>
            <ul className="mt-4 flex flex-wrap gap-2">
              {models.map((m) => (
                <li key={m.slug}>
                  <GenerationChip model={m} />
                </li>
              ))}
            </ul>
          </li>
        )
      })}
    </ul>
  )
}

export function GenerationChip({ model, current = false }: { model: Model; current?: boolean }) {
  return (
    <Link
      href={kbHref.model(model)}
      aria-current={current ? 'page' : undefined}
      className={cx(
        'inline-flex items-baseline gap-2 border px-2.5 py-1.5 transition-colors',
        current ? 'border-navy bg-navy text-white' : 'border-line-2 bg-paper text-ink hover:border-navy',
      )}
    >
      <span className="font-mono text-sm font-medium">{model.designation}</span>
      <span className={cx('font-mono text-[0.68rem]', current ? 'text-white/70' : 'text-muted')}>{productionLabel(model)}</span>
    </Link>
  )
}

/** Model generations fitted with one engine family (used on engine pages). */
export function EngineModelList({ models }: { models: Model[] }) {
  if (!models.length) return null
  return (
    <ul className="flex flex-wrap gap-2">
      {models.map((m) => (
        <li key={m.slug}>
          <GenerationChip model={m} />
        </li>
      ))}
    </ul>
  )
}

import Link from 'next/link'
import { Container, cx } from '@/components/ui'
import type { Model } from '@/lib/content/kb-schema'
import { keyFigure, kbHref, linkedModel, productionLabel } from '@/lib/content/kb'
import { PrefixChip } from './shared'

/** Dark data-plate aside of a model page: up to four key-figure tiles and the serial prefixes. */
export function ModelAside({ model: m }: { model: Model }) {
  const weight = keyFigure(m, 'operating-weight')
  const power = keyFigure(m, 'net-power')
  const engines = [...new Set(m.engines.map((e) => e.name))]
  const hasYears = m.production.from !== null || m.production.to !== null
  const tiles = [
    weight && { label: 'Operating weight', value: weight.value },
    power && { label: 'Net power', value: power.value },
    engines.length > 0 && { label: engines.length > 1 ? 'Engines' : 'Engine', value: engines.join(' / ') },
    hasYears && { label: 'Production', value: productionLabel(m) },
  ].filter((t): t is { label: string; value: string } => Boolean(t))
  const prefixes = [...new Set(m.serialPrefixes.map((p) => p.prefix))]

  return (
    <div className="border border-white/15 bg-white/[0.03] p-5 backdrop-blur-sm sm:p-6">
      <p className="eyebrow text-fog">Data plate</p>
      <p className="mt-2 font-display text-5xl font-extrabold tracking-tight text-white sm:text-6xl">{m.designation}</p>
      {tiles.length > 0 && (
        <dl className="cellgrid cellgrid-dark mt-5 grid grid-cols-2">
          {tiles.map((t) => (
            <div key={t.label} className="p-3.5">
              <dt className="font-mono text-[0.68rem] tracking-wide text-fog uppercase">{t.label}</dt>
              <dd className="mt-1 text-sm leading-snug font-medium text-white">{t.value}</dd>
            </div>
          ))}
        </dl>
      )}
      {prefixes.length > 0 && (
        <div className="mt-5">
          <p className="font-mono text-[0.68rem] tracking-wide text-fog uppercase">Serial number prefixes</p>
          <ul className="mt-2 flex flex-wrap gap-1.5">
            {prefixes.map((p) => (
              <li key={p}>
                <PrefixChip prefix={p} dark />
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}

/** ← predecessor · all generations of the family · successor → */
export function ModelSwitcher({ model: m, siblings, familyName }: { model: Model; siblings: Model[]; familyName: string }) {
  const prev = linkedModel(m.predecessor)
  const next = linkedModel(m.successor)

  const end = (ref: Model['predecessor'], linked: Model | undefined, dir: 'prev' | 'next') => {
    const label = dir === 'prev' ? 'Predecessor' : 'Successor'
    if (!ref) return <span aria-hidden="true" />
    const inner = (
      <>
        <span className="block font-mono text-[0.64rem] tracking-wide text-muted uppercase">{label}</span>
        <span className="font-mono text-sm font-semibold">
          {dir === 'prev' && linked && <span aria-hidden="true">← </span>}
          {ref.designation}
          {dir === 'next' && linked && <span aria-hidden="true"> →</span>}
        </span>
      </>
    )
    return linked ? (
      <Link href={kbHref.model(linked)} rel={dir} className={cx('group shrink-0 text-ink hover:text-accent-2', dir === 'next' && 'text-right')}>
        {inner}
      </Link>
    ) : (
      <span className={cx('shrink-0 text-ink-2', dir === 'next' && 'text-right')}>{inner}</span>
    )
  }

  return (
    <nav aria-label={`Generations of the ${familyName}`} className="border-b border-line bg-paper-2">
      <Container className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-3 sm:flex-nowrap">
        {end(m.predecessor, prev, 'prev')}
        <ol className="scrollbar-none relative order-last flex w-full gap-1.5 overflow-x-auto sm:order-none sm:w-auto sm:justify-center">
          {siblings.map((s) => {
            const current = s.slug === m.slug
            return (
              <li key={s.slug} className="shrink-0">
                <Link
                  href={kbHref.model(s)}
                  aria-current={current ? 'page' : undefined}
                  className={cx(
                    'inline-block border px-2.5 py-1 font-mono text-xs font-medium tracking-wide',
                    current ? 'border-navy bg-navy text-white' : 'border-line-2 bg-card text-ink hover:border-navy',
                  )}
                >
                  {s.designation}
                </Link>
              </li>
            )
          })}
        </ol>
        {end(m.successor, next, 'next')}
      </Container>
    </nav>
  )
}

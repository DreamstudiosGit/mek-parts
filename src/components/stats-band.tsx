import { getCategories, getCombos, getContinents, getCountries, getEngines, getGuides, getIndustries, getMachineTypes } from '@/lib/content/load'
import { Container } from './ui'

/** Counts that describe this website's own reference content — every number is true by construction. */
export function contentStats() {
  const engines = getEngines()
  const machines = getMachineTypes()
  const sourced =
    engines.reduce((n, e) => n + e.facts.length + e.specs.length, 0) +
    machines.reduce((n, m) => n + m.facts.length + m.models.length, 0) +
    getCategories().reduce((n, c) => n + c.facts.length, 0) +
    getIndustries().reduce((n, i) => n + i.facts.length, 0) +
    getContinents().reduce((n, c) => n + c.facts.length, 0) +
    getCountries().reduce((n, c) => n + c.facts.length + c.logistics.sources.length, 0) +
    getCombos().reduce((n, c) => n + c.facts.length + c.operations.length, 0) +
    getGuides().reduce((n, g) => n + g.sources.length, 0)
  return [
    { value: engines.length, label: 'Cat engine families', sub: 'from C4.4 to C175 and G3600' },
    { value: machines.reduce((n, m) => n + m.models.length, 0), label: 'Cat machine models', sub: `across ${machines.length} machine types` },
    { value: getCountries().length, label: 'Country pages', sub: `on ${getContinents().length} continents` },
    { value: sourced, label: 'Sourced data points', sub: 'every figure linked to its source' },
  ].filter((s) => s.value > 0)
}

export function StatsBand() {
  const stats = contentStats()
  if (!stats.length) return null
  return (
    <section aria-label="This website in numbers" className="border-b border-line bg-paper">
      <Container>
        <dl className="cellgrid grid grid-cols-2 border-t-0 lg:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="reveal px-5 py-8 sm:px-7">
              <dt className="sr-only">{s.label}</dt>
              <dd>
                <span className="count font-display text-5xl font-extrabold tracking-tight text-ink sm:text-6xl" style={{ ['--to' as string]: s.value }}>
                  <span className="count-text">{s.value.toLocaleString('en-US')}</span>
                </span>
                <span className="mt-2 block font-semibold text-ink" aria-hidden>
                  {s.label}
                </span>
                <span className="mt-0.5 block text-sm text-muted">{s.sub}</span>
              </dd>
            </div>
          ))}
        </dl>
      </Container>
    </section>
  )
}

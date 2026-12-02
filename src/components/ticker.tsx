import { getEngines, getMachineTypes } from '@/lib/content/load'

/** Decorative marquee of real engine and machine designations from the content (CSS-only animation). */
export function Ticker() {
  const engines = getEngines().map((e) => e.name.replace(/^Cat /, '').replace(/ Series$/, ''))
  const models = getMachineTypes()
    .flatMap((m) => m.models.filter((x) => x.status === 'current').slice(0, 3).map((x) => x.model))
    .filter((m) => m.length <= 10)
  const items = [...new Set(engines.flatMap((e, i) => [e, models[i]].filter(Boolean) as string[]).concat(models.slice(engines.length)))].slice(0, 40)
  if (!items.length) return null
  const row = (
    <ul className="ticker-row flex shrink-0 items-center gap-10 pr-10">
      {items.map((t) => (
        <li key={t} className="flex items-center gap-10 whitespace-nowrap">
          <span>{t}</span>
          <span className="text-accent-bright/70">◆</span>
        </li>
      ))}
    </ul>
  )
  return (
    <div aria-hidden className="ticker relative overflow-hidden border-y border-white/10 bg-night py-4 font-display text-2xl font-extrabold tracking-tight text-white/25 uppercase sm:text-3xl">
      <div className="ticker-track flex w-max">
        {row}
        {row}
      </div>
    </div>
  )
}

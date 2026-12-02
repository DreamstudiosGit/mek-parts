import Link from 'next/link'
import { Breadcrumbs } from '@/components/content-blocks'
import { CtaBand, QuoteButtons } from '@/components/cta'
import { Container, Section, SectionHeading } from '@/components/ui'
import { HeroVisual } from '@/components/hero-visual'
import { InteractiveMap } from '@/components/interactive-map'
import { CountryFinder } from '@/components/country-finder'
import { continentMeta, countriesForContinent, countryMeta, getContinents, getCountries, href, industryMeta } from '@/lib/content/load'
import { pageMetadata } from '@/lib/seo'

export const metadata = pageMetadata({
  title: 'Genuine Cat® Parts Worldwide — Regions & Countries | MEK Parts',
  description:
    'Country pages for Africa, the Middle East, Asia, Europe and the Americas: industries, Cat fleets and logistics — with sources. Request genuine Cat parts.',
  path: '/regions/',
})

export default function RegionsHub() {
  const continents = getContinents()
  const countries = getCountries()
  return (
    <>
      <Breadcrumbs items={[{ name: 'Regions', path: '/regions/' }]} />
      <header className="bg-blueprint text-white">
        <div className="relative isolate overflow-hidden">
          <HeroVisual />
          <Container className="pointer-events-none relative flex min-h-[34rem] items-center py-14 sm:py-16">
          <div className="stagger pointer-events-auto max-w-2xl">
            <p className="eyebrow text-fog">Regions</p>
            <h1 className="mt-5 text-display-lg leading-[0.98] font-bold">Genuine Cat® parts, wherever the machines work.</h1>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-white/80">
              MEK Parts handles enquiries from customers worldwide. The country pages below describe the industries, fleets and
              logistics routes that matter in each market — every figure with its source.
            </p>
            <div className="mt-8">
              <QuoteButtons dark />
            </div>
          </div>
          </Container>
        </div>
        <Container className="pb-14 sm:pb-16">
          <div>
            <CountryFinder
              countries={countries.map((c) => ({
                name: c.name,
                href: href.country(c.slug),
                region: continentMeta(countryMeta(c.slug)!.continent)?.name ?? '',
                industries: c.industries.map((i) => industryMeta(i.industry)?.short).join(' · '),
              }))}
            />
          </div>
          <InteractiveMap className="mt-12" />
        </Container>
      </header>
      {continents.map((c, idx) => {
        const list = countriesForContinent(c.slug)
        return (
          <Section key={c.slug} tone={idx % 2 ? 'paper-2' : 'paper'} className="border-b border-line">
            <Container>
              <SectionHeading
                index={String(idx + 1).padStart(2, '0')}
                eyebrow={`${list.length} countries`}
                title={
                  <Link href={href.continent(c.slug)} className="hover:text-accent">
                    {c.name}
                  </Link>
                }
                lead={c.summary}
              />
              <ul className="grid cellgrid sm:grid-cols-2 lg:grid-cols-3">
                {list.map((x) => (
                  <li key={x.slug} className="bg-card">
                    <Link href={href.country(x.slug)} className="group block p-5 transition-colors hover:bg-paper">
                      <span className="font-display text-xl font-bold text-ink group-hover:text-accent">{x.name}</span>
                      <span className="mt-1 block text-sm text-muted">
                        {x.industries.map((i) => industryMeta(i.industry)?.short).join(' · ')}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </Container>
          </Section>
        )
      })}
      <CtaBand />
    </>
  )
}

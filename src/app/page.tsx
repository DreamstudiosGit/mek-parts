import Link from 'next/link'
import { FaqList } from '@/components/content-blocks'
import { ContactPerson } from '@/components/contact-person'
import { CatLogo } from '@/components/cat-logo'
import { CtaBand } from '@/components/cta'
import { HeroVideo } from '@/components/hero-video'
import { InteractiveMap } from '@/components/interactive-map'
import { HeroSearch } from '@/components/hero-search'
import { ArrowRight, ArrowUpRight, Check, FileText, Globe, Shield as ShieldCheck } from '@/components/icons'
import { ProcessSteps } from '@/components/process-steps'
import { MachineStrip } from '@/components/machine-strip'
import { MediaCard } from '@/components/media-card'
import { Container, Section, SectionHeading, TextLink } from '@/components/ui'
import { imageFor, teaser } from '@/lib/images'
import { quoteHref } from '@/lib/quote'
import { site } from '@/config/site'
import { COMPANY_FAQS } from '@/lib/company-faq'
import {
  countriesForContinent,
  getCategories,
  getContinents,
  getCountries,
  getEngines,
  getIndustries,
  href,
  machineMeta,
} from '@/lib/content/load'
import heroMedia from '@/lib/hero-media.json'
import { pageMetadata } from '@/lib/seo'

export const metadata = pageMetadata({
  title: 'Genuine Cat® Parts Below OEM List Price | MEK Parts',
  description:
    'Independent supplier of genuine Cat® parts, engines and components, sourced through an international network below OEM list price. Request a quote.',
  path: '/',
})

const ENTRY_POINTS = [
  { title: 'Parts', href: '/parts/', links: [{ label: 'Undercarriage', href: '/parts/undercarriage/' }, { label: 'Ground engaging tools', href: '/parts/ground-engaging-tools/' }, { label: 'Filters', href: '/parts/filters-and-fluids/' }] },
  { title: 'Engine parts', href: '/engines/', links: [{ label: 'C15 · C18 · C32', href: '/engines/' }, { label: 'Overhaul kits', href: '/parts/overhaul-kits/' }] },
  { title: 'Get a quote', href: '/request-a-quote/', links: [{ label: 'Upload a parts list', href: '/request-a-quote/' }, { label: 'By machine model', href: '/machines/' }] },
]

const TRUST = [
  { icon: ShieldCheck, title: 'Genuine Cat parts only', text: 'No will-fit, identified by Cat part number' },
  { icon: FileText, title: 'Written quote', text: 'Price, lead time, shipping mode, Incoterm' },
  { icon: Check, title: `Part of ${site.parent.legalName}`, text: `In the group since ${site.parent.since}` },
  { icon: Globe, title: 'Based in the EU', text: 'Madeira, Portugal · EU export rules apply' },
]

export default function HomePage() {
  const categories = getCategories()
  const engines = getEngines()
  const industries = getIndustries()
  const continents = getContinents()
  const countries = getCountries()

  return (
    <>
      {/* ------------------------------------------------------------ hero */}
      <section className="relative isolate overflow-hidden bg-night text-white" aria-labelledby="hero-title">
        <HeroVideo poster={heroMedia.poster} blur={heroMedia.blur} src={{ sm: heroMedia.sm, lg: heroMedia.lg }} />
        <Container className="flex min-h-[100svh] max-h-[70rem] flex-col justify-end pt-36">
          <div className="hero-copy stagger max-w-[64rem] pb-10 sm:pb-12">
            <p className="eyebrow flex items-center gap-3 text-white/80">
              <span aria-hidden className="h-0.5 w-10 bg-amber" />
              Independent supplier · Genuine Cat® parts only
            </p>
            <h1
              id="hero-title"
              className="hero-lines mt-5 font-display text-[min(5.25rem,calc((100vw-3rem)/9.2))] leading-[0.92] whitespace-nowrap font-extrabold tracking-[-0.025em] uppercase"
            >
              <span className="line">
                <span>
                  Genuine{' '}
                  <span className="sr-only">Cat</span>
                  <CatLogo className="relative -top-[0.04em] inline-block h-[0.86em] w-auto align-baseline" />
                  <sup className="ml-[0.04em] align-super text-[0.32em] font-bold">
                    ®
                  </sup>{' '}
                  parts.
                </span>
              </span>{' '}
              <span className="line" style={{ ['--i' as string]: 1 }}>
                {/* 1.067em: measured so this line ends flush with the full stop of the line above (both scale with the font size) */}
                <span className="text-accent-bright text-[1.067em]">Below OEM price.</span>
              </span>
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-white/85 sm:text-xl">
              MEK Parts supplies genuine Cat® parts, engine parts and Cat Reman components worldwide from Madeira, Portugal (EU). Send a part number and get a written quote with price, lead time and Incoterm.
            </p>
            <div className="mt-8 max-w-2xl">
              <HeroSearch />
            </div>
          </div>
          <nav aria-label="Start here" className="hero-entry grid border-t border-white/20 sm:grid-cols-3">
            {ENTRY_POINTS.map((e, i) => (
              <div key={e.title} style={{ ['--i' as string]: i }} className="border-white/20 py-6 not-first:border-t sm:px-7 sm:not-first:border-t-0 sm:not-first:border-l sm:first:pl-0">
                <Link
                  href={e.href}
                  className="group flex items-center justify-between font-display text-3xl font-extrabold tracking-tight uppercase transition-colors hover:text-accent-bright lg:text-4xl"
                >
                  {e.title}
                  <ArrowRight size={26} className="text-accent-bright transition-transform duration-300 ease-out group-hover:translate-x-1.5" />
                </Link>
                <p className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-white/70">
                  {e.links.map((l) => (
                    <Link key={l.href} href={l.href} className="hover:text-white hover:underline hover:underline-offset-4">
                      {l.label}
                    </Link>
                  ))}
                </p>
              </div>
            ))}
          </nav>
        </Container>
      </section>

      {/* ---------------------------------------------------- trust strip */}
      <section aria-label="Why buyers work with MEK Parts" className="border-b border-white/10 bg-night text-white">
        <Container>
          <ul className="grid grid-cols-2 gap-px bg-white/10 lg:grid-cols-4">
            {TRUST.map((t, i) => (
              <li key={t.title} className="reveal-group flex gap-3 bg-night py-5 pr-4 sm:py-6">
                <t.icon size={20} style={{ ['--i' as string]: i }} className="ri mt-0.5 shrink-0 text-accent-bright" />
                <span style={{ ['--i' as string]: i }} className="ri">
                  <span className="block font-semibold">{t.title}</span>
                  <span className="mt-0.5 block text-sm text-fog">{t.text}</span>
                </span>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* ------------------------------------------------------ statement */}
      <Section tone="paper" labelledBy="statement-title">
        <Container className="grid gap-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:items-end lg:gap-20">
          <div className="reveal-group">
            <p className="ri eyebrow text-accent">Why MEK Parts</p>
            <h2 id="statement-title" className="mt-4 font-display text-[clamp(2.1rem,4.4vw,3.9rem)] leading-[0.95] font-extrabold tracking-[-0.02em] text-ink uppercase">
              <span className="line" style={{ ['--i' as string]: 1 }}>
                <span>The genuine part.</span>
              </span>{' '}
              <span className="line" style={{ ['--i' as string]: 2 }}>
                <span className="text-muted">A better price. One contact.</span>
              </span>
            </h2>
          </div>
          <div className="reveal-group">
            <p style={{ ['--i' as string]: 2 }} className="ri text-lg leading-relaxed text-ink-2">
              MEK Parts is an independent supplier, not a Cat dealer. It sources genuine Cat parts through an international
              sourcing network and quotes them at a discount to dealer list prices.
            </p>
            <p style={{ ['--i' as string]: 3 }} className="ri mt-4 leading-relaxed text-muted">
              Behind it: the {site.parent.name} team, with experience in heavy machinery
              gained with a Caterpillar dealer.
            </p>
            <div style={{ ['--i' as string]: 4 }} className="ri mt-8 flex flex-wrap gap-3">
              <Link href="/request-a-quote/" className="btn btn-navy">
                Request a quote <ArrowRight size={17} />
              </Link>
              <Link href="/about/" className="btn btn-ghost">
                About MEK Parts
              </Link>
            </div>
            <div style={{ ['--i' as string]: 5 }} className="ri mt-9 border-t border-line pt-6">
              <ContactPerson links />
            </div>
          </div>
        </Container>
      </Section>

      {/* ------------------------------------------------------- process */}
      <Section tone="paper" labelledBy="process-title">
        <Container>
          <SectionHeading
            index="01"
            eyebrow="How it works"
            id="process-title"
            title="From part number to shipment in four steps."
            lead="No web shop: each request is quoted individually, with the genuine part, its price and the delivery terms."
            action={<TextLink href="/request-a-quote/">Start a request</TextLink>}
          />
          <div aria-hidden className="mb-px h-0.5 bg-line">
            <div className="scroll-progress h-full bg-accent" />
          </div>
          <ProcessSteps />
        </Container>
      </Section>

      {/* ---------------------------------------------------------- parts */}
      {categories.length > 0 && (
        <Section tone="paper-2" labelledBy="parts-title" className="border-y border-line">
          <Container>
            <SectionHeading
              index="02"
              eyebrow="Parts"
              id="parts-title"
              title="Genuine Cat parts by system and category."
              action={<TextLink href="/parts/">All part categories</TextLink>}
            />
            <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {categories.slice(0, 8).map((c, i) => (
                <li key={c.slug} style={{ ['--i' as string]: i % 4 }} className="reveal">
                  <MediaCard
                    href={href.category(c.slug)}
                    quoteHref={quoteHref({ category: c.slug, topic: `genuine Cat ${c.name.toLowerCase()}` })}
                    image={imageFor('categories', c.slug)}
                    meta={`${c.groups.length} part groups`}
                    title={c.name}
                    short={c.groups.slice(0, 3).map((g) => g.name).join(" · ")}
                    detail={teaser(c.summary, 230)}
                    
                  />
                </li>
              ))}
            </ul>
            <p className="reveal mt-8 text-sm text-muted">
              Also:{' '}
              {categories.slice(8).map((c, i, a) => (
                <span key={c.slug}>
                  <Link href={href.category(c.slug)} className="font-semibold text-navy underline-offset-4 hover:underline">
                    {c.name}
                  </Link>
                  {i < a.length - 1 ? ' · ' : ''}
                </span>
              ))}
            </p>
          </Container>
        </Section>
      )}

      <MachineStrip />

      {/* -------------------------------------------------------- engines */}
      {engines.length > 0 && (
        <Section tone="dark" labelledBy="engines-title">
          <Container>
            <SectionHeading
              dark
              index="03"
              eyebrow="Engines"
              id="engines-title"
              title="Cat engine parts, components and complete engines."
              lead="From the C4.4 in excavators and telehandlers to the C175 in large mining trucks and G3600 gas compression engines."
              action={
                <TextLink href="/engines/" dark>
                  All engines
                </TextLink>
              }
            />
            <ul className="grid grid-cols-2 cellgrid cellgrid-dark sm:grid-cols-3 lg:grid-cols-6">
              {engines.map((e, i) => {
                const disp = e.specs.find((s) => /displacement/i.test(s.label))
                return (
                  <li key={e.slug} style={{ ['--i' as string]: i % 6 }} className="reveal bg-night">
                    <Link
                      href={href.engine(e.slug)}
                      className="group flex h-full flex-col justify-between gap-6 p-5 transition-colors hover:bg-night-2"
                    >
                      <span className="font-display text-3xl font-extrabold tracking-tight text-white group-hover:text-accent-bright">
                        {e.name.replace(/^Cat /, '').replace(/ Series$/, '')}
                      </span>
                      <span className="flex items-center justify-between font-mono text-[0.7rem] tracking-wide text-fog uppercase">
                        <span className="truncate">{disp ? disp.value : e.fuel}</span>
                        <ArrowUpRight size={14} className="shrink-0 opacity-0 transition-opacity group-hover:opacity-100" />
                      </span>
                    </Link>
                  </li>
                )
              })}
            </ul>
          </Container>
        </Section>
      )}

      {/* ----------------------------------------------------- industries */}
      {industries.length > 0 && (
        <Section tone="paper" labelledBy="industries-title">
          <Container>
            <SectionHeading
              index="04"
              eyebrow="Industries"
              id="industries-title"
              title="Genuine Cat parts by industry, from mining to marine."
              action={<TextLink href="/industries/">All industries</TextLink>}
            />
            <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {industries.slice(0, 6).map((ind, i) => (
                <li key={ind.slug} style={{ ['--i' as string]: i % 3 }} className="reveal">
                  <MediaCard
                    href={href.industry(ind.slug)}
                    quoteHref={quoteHref({ industry: ind.slug, topic: `genuine Cat parts for ${ind.name.toLowerCase()}` })}
                    image={imageFor('industries', ind.slug)}
                    meta={`${ind.fleet.length} machine types`}
                    title={ind.name}
                    short={ind.fleet.slice(0, 3).map((f) => machineMeta(f.machineType)?.name ?? f.machineType).join(" · ")}
                    detail={teaser(ind.summary, 230)}
                    
                  />
                </li>
              ))}
            </ul>
            <ul className="reveal mt-8 flex flex-wrap gap-2">
              {industries.slice(6).map((ind) => (
                <li key={ind.slug}>
                  <Link
                    href={href.industry(ind.slug)}
                    className="inline-flex min-h-10 items-center gap-2 border border-line bg-card px-4 text-sm font-semibold text-ink transition-colors hover:border-navy hover:text-navy"
                  >
                    {ind.name} <ArrowRight size={14} />
                  </Link>
                </li>
              ))}
            </ul>
          </Container>
        </Section>
      )}

      {/* -------------------------------------------------------- regions */}
      {countries.length > 0 && (
        <Section tone="dark" labelledBy="regions-title">
          <Container>
            <SectionHeading
              dark
              index="05"
              eyebrow="Regions"
              id="regions-title"
              title="Country pages with the industries and logistics that matter locally."
              lead="Each country page lists the industries that drive demand for Cat equipment there — with sources — and the main ports and airports."
              action={
                <TextLink href="/regions/" dark>
                  All regions
                </TextLink>
              }
            />
            {/* geometry is fetched lazily when the map comes near the viewport, so the page itself stays light */}
            <div className="reveal">
              <InteractiveMap />
            </div>
            <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
              {continents.map((c, i) => {
                const list = countriesForContinent(c.slug)
                return (
                  <div key={c.slug} style={{ ['--i' as string]: i % 4 }} className="reveal">
                    <Link href={href.continent(c.slug)} className="eyebrow text-white hover:text-accent-bright">
                      {c.name} <span className="text-fog">({list.length})</span>
                    </Link>
                    <ul className="mt-3 space-y-1.5 text-sm">
                      {list.slice(0, 8).map((country) => (
                        <li key={country.slug}>
                          <Link href={href.country(country.slug)} className="text-fog hover:text-white">
                            {country.name}
                          </Link>
                        </li>
                      ))}
                      {list.length > 8 && (
                        <li>
                          <Link href={href.continent(c.slug)} className="font-semibold text-accent-bright hover:text-white">
                            All {list.length} countries →
                          </Link>
                        </li>
                      )}
                    </ul>
                  </div>
                )
              })}
            </div>
          </Container>
        </Section>
      )}

      {/* ----------------------------------------------------------- faq */}
      <Section tone="paper" labelledBy="faq-frequently-asked-questions">
        <Container className="max-w-4xl">
          <FaqList faqs={COMPANY_FAQS} withSchema={false} />
          <p className="mt-8">
            <TextLink href="/faq/">All questions on parts, prices and delivery</TextLink>
          </p>
        </Container>
      </Section>

      <CtaBand />
    </>
  )
}

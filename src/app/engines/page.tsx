import Link from 'next/link'
import { Breadcrumbs, FaqList } from '@/components/content-blocks'
import { CtaBand, QuoteButtons } from '@/components/cta'
import { ArrowUpRight } from '@/components/icons'
import { Container, PageHeader, Section, SectionHeading } from '@/components/ui'
import { getEngines, href, modelsForEngine } from '@/lib/content/load'
import { pageMetadata } from '@/lib/seo'

export const metadata = pageMetadata({
  title: 'Cat® Engine Parts & Complete Engines | MEK Parts',
  description:
    'Genuine parts for Cat® C-series, 3500 and G3500/G3600 engines: injectors, turbochargers, overhaul kits and complete engines. Request a quote.',
  path: '/engines/',
})

const GROUPS = [
  { key: 'c', title: 'C-series diesel engines', match: (s: string) => /^c\d/.test(s) },
  { key: '3', title: '3300, 3400 & 3500 series', match: (s: string) => /^3\d{3}$/.test(s) },
  { key: 'g', title: 'Gas engines', match: (s: string) => /^g/.test(s) },
]

export default function EnginesHub() {
  const engines = getEngines()
  return (
    <>
      <Breadcrumbs items={[{ name: 'Engines', path: '/engines/' }]} />
      <PageHeader
        eyebrow="Engines"
        title="Cat® engine parts, components and complete engines."
        lead={
          <p>
            MEK Parts supplies genuine parts for Cat engines from the C4.4 to the C175 and the G3500 and G3600 gas engines —
            individual parts, overhaul kits, major components and complete engines, quoted below dealer list price.
          </p>
        }
      >
        <QuoteButtons ctx={{ topic: 'Cat engine parts' }} dark />
      </PageHeader>

      {GROUPS.map((g) => {
        const list = engines.filter((e) => g.match(e.slug))
        if (!list.length) return null
        return (
          <Section key={g.key} tone={g.key === '3' ? 'paper-2' : 'paper'} className="border-b border-line">
            <Container>
              <SectionHeading eyebrow="Engine family" title={g.title} />
              <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {list.map((e) => {
                  const models = modelsForEngine(e.slug)
                  return (
                    <li key={e.slug}>
                      <Link
                        href={href.engine(e.slug)}
                        className="crop group flex h-full flex-col border border-line bg-card p-6 transition-colors hover:border-ink hover:[--crop-color:var(--color-accent)]"
                      >
                        <span className="flex items-start justify-between">
                          <span className="font-display text-4xl font-extrabold tracking-tight text-ink group-hover:text-accent">
                            {e.name.replace(/^Cat /, '').replace(/ Series$/, '')}
                          </span>
                          <ArrowUpRight size={18} className="text-line-2 group-hover:text-accent" />
                        </span>
                        <dl className="mt-5 space-y-1.5 border-t border-line pt-4 text-sm">
                          {e.specs.slice(0, 2).map((s) => (
                            <div key={s.label} className="flex justify-between gap-4">
                              <dt className="font-mono text-[0.68rem] tracking-wide text-muted uppercase">{s.label}</dt>
                              <dd className="text-right text-ink-2">{s.value}</dd>
                            </div>
                          ))}
                        </dl>
                        {models.length > 0 && (
                          <p className="mt-4 text-sm text-muted">
                            In Cat {models.slice(0, 4).map((m) => m.model).join(', ')}
                            {models.length > 4 ? ' …' : ''}
                          </p>
                        )}
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </Container>
          </Section>
        )
      })}

      <Section tone="paper">
        <Container className="max-w-4xl">
          <FaqList
            faqs={[
              {
                q: 'Can MEK Parts supply complete Cat engines?',
                a: 'Yes, complete engines as well as long blocks, short blocks and major components can be quoted on request. Send the engine serial number prefix and arrangement number so the exact configuration can be matched.',
              },
              {
                q: 'Which details identify the right engine parts?',
                a: 'The engine serial number (or its three-character prefix) and the arrangement number on the engine information plate identify the configuration. Part numbers from the parts manual or from the old part make the quote fastest.',
              },
              {
                q: 'Are the engine parts genuine Cat parts?',
                a: 'Yes. MEK Parts supplies genuine Cat parts only and identifies every item by its Cat part number in the quote. MEK Parts is an independent supplier and not a Cat dealer.',
              },
            ]}
          />
        </Container>
      </Section>
      <CtaBand ctx={{ topic: 'Cat engine parts' }} />
    </>
  )
}

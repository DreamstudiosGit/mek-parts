import Link from 'next/link'
import { Breadcrumbs } from '@/components/content-blocks'
import { CtaBand } from '@/components/cta'
import { ArrowRight, Plus } from '@/components/icons'
import { JsonLd } from '@/components/json-ld'
import { Container, PageHeader, Section } from '@/components/ui'
import { faqCatalogue } from '@/lib/faq-catalogue'
import { faqLd, pageMetadata } from '@/lib/seo'

export const metadata = pageMetadata({
  title: 'Cat® Parts FAQ: Identification, Price, Delivery | MEK Parts',
  description:
    'Answers on buying genuine Cat® parts outside the dealer network: part numbers, serial numbers, Cat Reman, quotes, urgent requests and worldwide delivery.',
  path: '/faq/',
})

export default function FaqPage() {
  const groups = faqCatalogue()
  const all = groups.flatMap((g) => g.items)
  return (
    <>
      <Breadcrumbs items={[{ name: 'FAQ', path: '/faq/' }]} />
      <PageHeader
        eyebrow={`FAQ · ${all.length} questions`}
        title="Questions buyers ask before ordering."
        lead={
          <p>
            Short, direct answers on finding the right genuine Cat part, prices and quotes, and delivery worldwide. Every answer is fully readable
            on this page — open a question or jump to a topic.
          </p>
        }
      />
      <Section tone="paper">
        <Container className="grid gap-12 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-16">
          {/* topic navigation */}
          <nav aria-label="FAQ topics" className="lg:sticky lg:top-28 lg:self-start">
            <p className="eyebrow text-muted">Topics</p>
            <ul className="mt-4 flex flex-wrap gap-2 lg:flex-col lg:gap-0 lg:border-l lg:border-line">
              {groups.map((g) => (
                <li key={g.id}>
                  <a
                    href={`#${g.id}`}
                    className="inline-flex min-h-9 items-center border border-line px-3 text-sm font-semibold text-ink-2 transition-colors hover:border-navy hover:text-navy lg:-ml-px lg:w-full lg:border-0 lg:border-l-2 lg:border-transparent lg:px-4 lg:hover:border-navy"
                  >
                    {g.title}
                    <span className="ml-2 font-mono text-[0.7rem] font-normal text-muted">{g.items.length}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="space-y-16">
            {groups.map((g) => (
              <section key={g.id} id={g.id} aria-labelledby={`${g.id}-title`} className="scroll-mt-28">
                <h2 id={`${g.id}-title`} className="reveal text-display-md leading-tight font-bold">
                  {g.title}
                </h2>
                <p className="mt-2 text-muted">{g.intro}</p>
                <div className="reveal mt-6 divide-y divide-line border-y border-line">
                  {g.items.map((f) => (
                    <details key={f.q} className="smooth group py-1" name={`faq-${g.id}`}>
                      <summary className="flex cursor-pointer list-none items-start justify-between gap-6 py-4 text-left text-lg font-semibold text-ink hover:text-accent">
                        <h3 className="font-sans text-lg font-semibold tracking-normal">{f.q}</h3>
                        <Plus size={20} className="mt-1 shrink-0 text-muted transition-transform duration-300 group-open:rotate-45" />
                      </summary>
                      <div className="max-w-3xl pb-5">
                        <p className="leading-relaxed text-ink-2">{f.a}</p>
                        {f.link && (
                          <Link href={f.link.href} className="nudge mt-3 inline-flex items-center gap-2 text-sm font-semibold text-navy">
                            {f.link.label} <ArrowRight size={15} />
                          </Link>
                        )}
                      </div>
                    </details>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </Container>
      </Section>
      <CtaBand />
      <JsonLd data={{ '@context': 'https://schema.org', ...faqLd(all.map(({ q, a }) => ({ q, a }))) }} />
    </>
  )
}

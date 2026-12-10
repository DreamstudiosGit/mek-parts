import Image from 'next/image'
import Link from 'next/link'
import { getMachineTypes, href, machineMeta } from '@/lib/content/load'
import { imageFor } from '@/lib/images'
import { ArrowRight } from './icons'
import { Container } from './ui'

/** "Find your machine": compact row of machine photos linking to the machine pages. */
export function MachineStrip() {
  const types = getMachineTypes()
  if (types.length === 0) return null
  return (
    <section className="border-b border-line bg-paper py-10 sm:py-12 lg:py-14" aria-labelledby="machine-strip-title">
      <Container>
        <div className="reveal flex flex-wrap items-end justify-between gap-x-4 gap-y-1">
          <div>
            <p className="eyebrow text-accent">Find your machine</p>
            <h2 id="machine-strip-title" className="mt-2 font-display text-2xl font-bold text-ink sm:text-3xl">
              Parts by Cat machine type
            </h2>
          </div>
          <Link href="/machines/" className="tap nudge inline-flex items-center gap-2 text-sm font-semibold text-navy hover:underline">
            All {types.length} machine types <ArrowRight size={15} />
          </Link>
        </div>
        <ul className="mt-5 -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-3 [scrollbar-width:thin] sm:mx-0 sm:mt-8 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 lg:grid-cols-6">
          {types.map((m, i) => {
            const img = imageFor('machines', m.slug)
            return (
              <li key={m.slug} style={{ ['--i' as string]: i % 6 }} className="reveal w-40 shrink-0 snap-start sm:w-auto">
                <Link href={href.machine(m.slug)} className="group block">
                  <span className="relative block aspect-[4/3] overflow-hidden border border-line bg-night">
                    {img && (
                      <Image
                        src={img}
                        alt={`Cat ${machineMeta(m.slug)?.singular ?? m.name}`}
                        fill
                        sizes="(min-width: 1024px) 16vw, (min-width: 640px) 33vw, 160px"
                        className="card-img img-fade object-cover transition-transform duration-500 group-hover:scale-[1.07]"
                      />
                    )}
                  </span>
                  <span className="mt-2 flex items-center justify-between gap-2 text-sm font-semibold text-ink group-hover:text-navy">
                    <span className="line-clamp-1">{m.name}</span>
                    <span title={`${m.models.length} Cat models listed`} className="shrink-0 font-mono text-[0.68rem] font-normal text-muted">{m.models.length}</span>
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
      </Container>
    </section>
  )
}

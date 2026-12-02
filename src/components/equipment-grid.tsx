import Image from 'next/image'
import Link from 'next/link'
import { getIndustry, getMachineType, href, industryMeta, machineMeta } from '@/lib/content/load'
import type { PartCategorySlug } from '@/lib/content/taxonomy'
import { PART_CATEGORIES } from '@/lib/content/taxonomy'
import { imageFor } from '@/lib/images'
import { isLiveHref } from '@/lib/routes'
import { ArrowRight } from './icons'

/**
 * Machine types behind a country's industries — with the industries they belong to, example models with engine and
 * the part categories that wear on that machine. Everything comes from the reviewed industry and machine content;
 * nothing claims to be "most used" in the country.
 */
export function EquipmentGrid({ industries, limit = 6 }: { industries: string[]; limit?: number }) {
  const usage = new Map<string, string[]>()
  for (const slug of industries) {
    for (const f of getIndustry(slug)?.fleet ?? []) {
      const list = usage.get(f.machineType) ?? []
      const short = industryMeta(slug)?.short ?? slug
      if (!list.includes(short)) list.push(short)
      usage.set(f.machineType, list)
    }
  }
  // machine types shared by more of the country's industries first
  const types = [...usage.entries()].sort((a, b) => b[1].length - a[1].length)
  const shown = types.slice(0, limit)
  const rest = types.slice(limit)
  if (!shown.length) return null

  const categoryName = (slug: PartCategorySlug | string) => PART_CATEGORIES.find((c) => c.slug === slug)?.name

  return (
    <>
      <ul className="grid gap-4 md:grid-cols-2">
        {shown.map(([slug, usedIn]) => {
          const m = getMachineType(slug)
          if (!m) return null
          // examples spread across the current range (small, middle, large), not just the first three
          const current = m.models.filter((x) => x.status === 'current')
          const pool = current.length >= 3 ? current : m.models
          const models = [...new Set([pool[0], pool[Math.floor((pool.length - 1) / 2)], pool[pool.length - 1]])]
          const parts = m.partCategories.filter((p) => isLiveHref(href.category(p))).slice(0, 3)
          const img = imageFor('machines', slug)
          const name = machineMeta(slug)?.name ?? m.name
          return (
            <li key={slug} className="reveal flex flex-col border border-line bg-card">
              <Link href={href.machine(slug)} className="group flex items-center gap-4 border-b border-line p-3">
                {img && (
                  <span className="relative block h-16 w-[5.4rem] shrink-0 overflow-hidden bg-night">
                    <Image src={img} alt={`Cat ${name.toLowerCase()}`} fill sizes="90px" className="object-cover transition-transform duration-500 group-hover:scale-105" />
                  </span>
                )}
                <span className="min-w-0 flex-1">
                  <span className="block font-display text-lg leading-tight font-bold text-ink group-hover:text-accent-2">{name}</span>
                  <span className="eyebrow mt-1 block text-[0.6rem] text-muted">{usedIn.join(' · ')}</span>
                </span>
                <ArrowRight size={16} aria-hidden className="shrink-0 text-line-2 group-hover:text-accent-2" />
              </Link>
              <dl className="grid flex-1 content-start gap-3 p-4 text-sm">
                <div>
                  <dt className="eyebrow text-[0.6rem] text-muted">Example models across the range · engine</dt>
                  <dd className="mt-1.5">
                    <ul className="space-y-0.5 text-ink-2">
                      {models.map((x) => (
                        <li key={x.model}>
                          <span className="font-semibold text-ink">Cat {x.model}</span> ·{' '}
                          {x.engineSlug && isLiveHref(href.engine(x.engineSlug)) ? (
                            <Link href={href.engine(x.engineSlug)} className="link">
                              {x.engine}
                            </Link>
                          ) : (
                            x.engine
                          )}
                        </li>
                      ))}
                    </ul>
                  </dd>
                </div>
                {parts.length > 0 && (
                  <div>
                    <dt className="eyebrow text-[0.6rem] text-muted">Typical wear-part groups</dt>
                    <dd className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1">
                      {parts.map((p) => (
                        <Link key={p} href={href.category(p)} className="link text-ink-2">
                          {categoryName(p)}
                        </Link>
                      ))}
                    </dd>
                  </div>
                )}
              </dl>
            </li>
          )
        })}
      </ul>
      {rest.length > 0 && (
        <p className="mt-4 text-sm text-muted">
          Also used in these industries:{' '}
          {rest.map(([slug], i) => (
            <span key={slug}>
              <Link href={href.machine(slug)} className="link text-ink-2">
                {machineMeta(slug)?.name ?? slug}
              </Link>
              {i < rest.length - 1 ? ', ' : ''}
            </span>
          ))}
        </p>
      )}
    </>
  )
}

import Link from 'next/link'
import type { QuoteContext } from '@/lib/quote'
import { quoteHref } from '@/lib/quote'
import type { Fleet, PartNumber } from '@/lib/verified'
import { JsonLd } from './json-ld'

/**
 * Genuine Cat part numbers with the catalogue entry they come from. Each number starts a pre-filled quote request.
 * Both spellings of a number (20R-9968 / 20R9968) are on the page, because buyers search both.
 */
export function PartNumberTable({ items, ctx, title, showFits = true }: { items: PartNumber[]; ctx?: QuoteContext; title: string; showFits?: boolean }) {
  if (!items.length) return null
  return (
    <>
      <div className="relative overflow-x-auto border border-line bg-card">
        <table className="table-spec min-w-[36rem]">
          <thead>
            <tr>
              <th scope="col">Cat part number</th>
              <th scope="col">Part</th>
              {showFits && <th scope="col">Listed for</th>}
              <th scope="col">Catalogue</th>
              <th scope="col">
                <span className="sr-only">Quote</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {items.map((p) => (
              <tr key={p.number}>
                <th scope="row" className="whitespace-nowrap">
                  <span className="block font-mono text-ink">{p.number}</span>
                  <span className="block font-mono text-xs font-normal text-muted">{p.compact}</span>
                </th>
                <td>
                  {p.name}
                  {p.kind === 'Reman' && (
                    <span className="ml-2 inline-block border border-line-2 px-1.5 py-0.5 font-mono text-[0.65rem] tracking-wide text-ink-2 uppercase">Cat Reman</span>
                  )}
                </td>
                {showFits && <td>{p.fits || '—'}</td>}
                <td>
                  <a href={p.source.url} rel="noopener" target="_blank" className="link whitespace-nowrap">
                    {p.source.publisher}
                  </a>
                </td>
                <td className="text-right">
                  <Link href={quoteHref({ ...ctx, parts: p.number })} className="link font-semibold whitespace-nowrap" data-umami-event="part_quote">
                    Request quote
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-sm text-muted">
        Examples from the parts catalogue of MEK Global, the group MEK Parts belongs to. Cat part numbers are superseded from time to time and
        fitment depends on the serial number: send the serial number prefix with the request so the current number can be confirmed.
      </p>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'ItemList',
          name: title,
          numberOfItems: items.length,
          itemListElement: items.map((p, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            item: {
              '@type': 'Product',
              name: `${p.number} ${p.name}`,
              mpn: p.number,
              sku: p.compact,
              brand: { '@type': 'Brand', name: 'Caterpillar' },
              itemCondition: p.kind === 'Reman' ? 'https://schema.org/RefurbishedCondition' : 'https://schema.org/NewCondition',
              url: p.source.url,
              ...(p.fits ? { isAccessoryOrSparePartFor: { '@type': 'Product', name: `Cat ${p.fits}`, brand: { '@type': 'Brand', name: 'Caterpillar' } } } : {}),
            },
          })),
        }}
      />
    </>
  )
}

/** Projects whose published sources name their equipment. */
export function FleetTable({ items }: { items: Fleet[] }) {
  return (
    <>
      <div className="relative overflow-x-auto border border-line bg-card">
        <table className="table-spec min-w-[34rem]">
          <thead>
            <tr>
              <th scope="col">Project</th>
              <th scope="col">Commodity</th>
              <th scope="col">Equipment named in the source</th>
              <th scope="col">Source</th>
            </tr>
          </thead>
          <tbody>
            {items.map((f) => (
              <tr key={f.project + f.source.url}>
                <th scope="row">{f.project}</th>
                <td>{f.commodity}</td>
                <td>{f.equipment}</td>
                <td>
                  <a href={f.source.url} rel="noopener noreferrer nofollow" target="_blank" className="link">
                    {f.source.publisher}
                    {f.year ? ` (${f.year})` : ''}
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-sm text-muted">
        Taken from the linked publications. The operators named are not presented as customers of MEK Parts.
      </p>
    </>
  )
}

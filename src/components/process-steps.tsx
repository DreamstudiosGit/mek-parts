import Image from 'next/image'
import { Box, FileText, Search, Tag } from './icons'
import { cx } from './ui'

export const STEPS = [
  {
    icon: FileText,
    title: 'Send your request',
    text: 'Send part numbers and quantities or the machine model and serial number prefix by e-mail. Attach your parts list or a photo of the identification plate if available.',
    image: '/images/trust/photo-request.webp',
  },
  {
    icon: Search,
    title: 'Identification & sourcing',
    text: 'MEK Parts identifies the requested parts and sources the genuine Cat parts through its international network.',
    image: '/images/trust/inspection.webp',
  },
  {
    icon: Tag,
    title: 'Written quote',
    text: 'Price per item, availability, lead time, shipping mode and Incoterm — stated in the quote before you commit.',
    image: null,
  },
  {
    icon: Box,
    title: 'Order & shipment',
    text: 'After order confirmation the parts are packed and shipped by the mode and under the Incoterm stated in the quote.',
    image: '/images/trust/container.webp',
  },
]

/** What every written quote states — shown as a stylised document instead of a photo. */
function QuoteSheet() {
  const rows = ['Cat part number', 'Price per item', 'Lead time', 'Shipping mode', 'Incoterm']
  return (
    <div aria-hidden className="absolute inset-0 flex items-center justify-center bg-navy p-4">
      <div className="w-full max-w-[15rem] rotate-[-2deg] bg-white px-4 py-3 shadow-[0_18px_40px_-12px_rgb(0_0_0/0.55)]">
        <div className="flex items-center justify-between border-b border-line pb-2">
          <span className="font-display text-sm font-bold text-ink">Quotation</span>
          <span className="h-2 w-10 bg-amber" />
        </div>
        <ul className="mt-2 space-y-1">
          {rows.map((r) => (
            <li key={r} className="flex items-center justify-between gap-3 text-[0.68rem] text-muted">
              <span>{r}</span>
              <span className="h-1.5 w-12 bg-line" />
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

export function ProcessSteps({ dark }: { dark?: boolean }) {
  return (
    <ol className={cx('cellgrid grid sm:grid-cols-2 lg:grid-cols-4', dark && 'cellgrid-dark')}>
      {STEPS.map((s, i) => (
        <li key={s.title} style={{ ['--i' as string]: i }} className={cx('reveal group flex flex-col', dark ? 'bg-night' : 'bg-paper')}>
          <div className="relative aspect-[16/10] overflow-hidden bg-night">
            {s.image ? (
              <Image
                src={s.image}
                alt=""
                fill
                sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                className="card-img img-fade object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
              />
            ) : (
              <QuoteSheet />
            )}
            <span className="absolute top-0 left-0 bg-amber px-2.5 py-1 font-mono text-sm font-semibold text-night">
              {String(i + 1).padStart(2, '0')}
            </span>
          </div>
          <div className="flex flex-1 flex-col p-6 sm:p-7">
            <div className="flex items-center gap-3">
              <s.icon size={20} className={dark ? 'text-accent-bright' : 'text-accent'} />
              <h3 className={cx('font-display text-xl font-bold', dark ? 'text-white' : 'text-ink')}>{s.title}</h3>
            </div>
            <p className={cx('mt-2 leading-relaxed', dark ? 'text-fog' : 'text-muted')}>{s.text}</p>
          </div>
        </li>
      ))}
    </ol>
  )
}

import Image from 'next/image'
import Link from 'next/link'
import { quoteHref, whatsappFor, type QuoteContext } from '@/lib/quote'
import { ContactPerson } from './contact-person'
import { ArrowRight, WhatsAppIcon } from './icons'
import { Container, cx } from './ui'

export function QuoteButtons({ ctx, dark, className, size = 'md' }: { ctx?: QuoteContext; dark?: boolean; className?: string; size?: 'md' | 'lg' }) {
  return (
    <div className={cx('flex flex-col gap-3 sm:flex-row sm:flex-wrap', className)}>
      <Link
        href={quoteHref(ctx)}
        className={cx('btn btn-primary', size === 'lg' && 'min-h-[3.4rem] px-6 text-base')}
        data-umami-event="cta_quote"
      >
        Request a quote
        <ArrowRight size={18} />
      </Link>
      <a
        href={whatsappFor(ctx)}
        target="_blank"
        rel="noopener noreferrer"
        className={cx('btn', dark ? 'btn-ghost-dark' : 'btn-ghost', size === 'lg' && 'min-h-[3.4rem] px-6 text-base')}
        data-umami-event="whatsapp_click"
      >
        <WhatsAppIcon size={19} className="text-whatsapp" />
        WhatsApp
      </a>
    </div>
  )
}

/** Full-width closing call to action, dark blueprint band. */
export function CtaBand({
  ctx,
  title = 'Send the part number. Get a quote for the genuine part.',
  lead = 'Share part numbers, a parts list or the machine serial number. MEK Parts confirms price, availability, lead time and delivery terms in the quote.',
}: {
  ctx?: QuoteContext
  title?: string
  lead?: string
}) {
  return (
    <section className="bg-blueprint relative overflow-hidden text-white" aria-labelledby="cta-band-title">
      <Container className="relative grid gap-10 py-16 sm:py-20 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] lg:items-center lg:gap-16">
        <div className="reveal-group max-w-3xl">
          <p className="ri eyebrow text-fog">
            <span className="text-accent-bright">RFQ</span> — Request for quotation
          </p>
          <h2 id="cta-band-title" style={{ ['--i' as string]: 1 }} className="ri mt-4 text-display-md leading-[1.02] font-bold">
            {title}
          </h2>
          <p style={{ ['--i' as string]: 2 }} className="ri mt-5 max-w-2xl text-lg leading-relaxed text-white/75">{lead}</p>
          {/* part-number quick request: a plain GET form, works without JavaScript */}
          <form action="/request-a-quote/" method="get" style={{ ['--i' as string]: 3 }} className="ri mt-8 max-w-2xl">
            <label htmlFor="cta-parts" className="eyebrow mb-2 block text-fog">
              Cat part number(s)
            </label>
            <div className="flex flex-col gap-3 sm:flex-row">
              <input
                id="cta-parts"
                name="parts"
                required
                autoComplete="off"
                spellCheck={false}
                placeholder="e.g. 1R-0750, 326-1644"
                className="h-[3.4rem] min-w-0 flex-1 border border-white/25 bg-white/[0.06] px-4 font-mono text-lg tracking-wide text-white uppercase outline-none placeholder:font-sans placeholder:tracking-normal placeholder:text-white/55 placeholder:normal-case focus:border-accent-bright"
              />
              {ctx?.topic && <input type="hidden" name="topic" value={ctx.topic} />}
              {ctx?.country && <input type="hidden" name="country" value={ctx.country} />}
              <button type="submit" className="btn btn-primary min-h-[3.4rem] px-6 text-base" data-umami-event="cta_partnumber">
                Get quote <ArrowRight size={18} />
              </button>
            </div>
          </form>
          <div style={{ ['--i' as string]: 4 }} className="ri mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-fog">
            <span>No part number?</span>
            <Link href={quoteHref(ctx)} className="link font-semibold text-white">
              Describe the part or upload a list
            </Link>
            <a href={whatsappFor(ctx)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 font-semibold text-white hover:underline" data-umami-event="whatsapp_click">
              <WhatsAppIcon size={16} className="text-whatsapp" /> WhatsApp
            </a>
          </div>
          <div style={{ ['--i' as string]: 5 }} className="ri mt-9 border-t border-white/15 pt-7">
            <ContactPerson dark size="lg" links ctx={ctx} />
          </div>
        </div>
        <figure className="relative hidden lg:block">
          <div className="reveal-media relative aspect-[4/3] overflow-hidden border border-white/15">
            <Image src="/images/trust/packing.webp" alt="" fill sizes="24rem" className="img-fade object-cover" />
          </div>
          <span aria-hidden className="absolute -top-2 -left-2 h-10 w-10 border-t-4 border-l-4 border-amber" />
          <figcaption className="mt-3 text-sm text-fog">
            Packed for export. Shipping mode and Incoterm are confirmed in the quote.
          </figcaption>
        </figure>
      </Container>
    </section>
  )
}

/** Compact sticky sidebar CTA for detail pages. */
export function SideCta({ ctx, heading }: { ctx?: QuoteContext; heading: string }) {
  return (
    <aside className="crop border border-line bg-card p-6" aria-label="Request a quote">
      <p className="eyebrow text-accent">Quote request</p>
      <p className="mt-3 font-display text-2xl leading-tight font-bold text-ink">{heading}</p>
      <ul className="mt-4 space-y-2 text-sm text-ink-2">
        <li className="flex gap-2">
          <span className="text-accent">—</span> Genuine Cat parts only
        </li>
        <li className="flex gap-2">
          <span className="text-accent">—</span> Priced below OEM list price
        </li>
        <li className="flex gap-2">
          <span className="text-accent">—</span> Lead time and Incoterm stated in the quote
        </li>
      </ul>
      <QuoteButtons ctx={ctx} className="mt-6 [&>*]:w-full" />
      <ContactPerson className="mt-6 border-t border-line pt-5" />
    </aside>
  )
}

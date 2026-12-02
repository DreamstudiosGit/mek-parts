import Link from 'next/link'
import { whatsappFor } from '@/lib/quote'
import { FileText, WhatsAppIcon } from './icons'

/**
 * Mobile: fixed bottom action bar (quote + WhatsApp).
 * Desktop: floating WhatsApp button bottom-right.
 * Plain links only — no third-party widget, nothing loads from WhatsApp until clicked.
 */
export function QuickActions() {
  const wa = whatsappFor()
  return (
    <>
      <div className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-2 gap-px border-t border-line bg-line pb-[env(safe-area-inset-bottom)] md:hidden">
        <Link href="/request-a-quote/" className="flex h-14 items-center justify-center gap-2 bg-amber font-semibold text-night" data-umami-event="cta_quote_mobilebar">
          <FileText size={18} /> Request quote
        </Link>
        <a
          href={wa}
          target="_blank"
          rel="noopener noreferrer"
          className="flex h-14 items-center justify-center gap-2 bg-whatsapp font-semibold text-whatsapp-ink"
          data-umami-event="whatsapp_click"
        >
          <WhatsAppIcon size={20} /> WhatsApp
        </a>
      </div>
      <a
        href={wa}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with MEK Parts on WhatsApp"
        data-umami-event="whatsapp_click"
        className="group fixed right-6 bottom-6 z-40 hidden items-center gap-0 overflow-hidden rounded-full bg-whatsapp text-whatsapp-ink shadow-[0_14px_40px_-10px_rgb(7_59_31/0.6)] transition-all duration-300 hover:gap-2 hover:pr-5 md:flex"
      >
        <span className="flex h-14 w-14 items-center justify-center">
          <WhatsAppIcon size={28} />
        </span>
        <span className="max-w-0 overflow-hidden font-semibold whitespace-nowrap transition-all duration-300 group-hover:max-w-40">
          Chat on WhatsApp
        </span>
      </a>
    </>
  )
}

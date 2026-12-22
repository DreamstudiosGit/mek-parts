import Link from 'next/link'
import { whatsappFor } from '@/lib/quote'
import { FileText, WhatsAppIcon } from './icons'

/**
 * Fixed mobile action bar (quote + WhatsApp).
 * Plain links only — no third-party widget, nothing loads from WhatsApp until clicked.
 */
export function QuickActions() {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-2 gap-px border-t border-line bg-line pb-[env(safe-area-inset-bottom)] md:hidden">
      <Link href="/request-a-quote/" className="flex h-14 items-center justify-center gap-2 bg-amber font-semibold text-night" data-umami-event="cta_quote_mobilebar">
        <FileText size={18} /> Request quote
      </Link>
      <a
        href={whatsappFor()}
        target="_blank"
        rel="noopener noreferrer"
        className="flex h-14 items-center justify-center gap-2 bg-whatsapp font-semibold text-whatsapp-ink"
        data-umami-event="whatsapp_click"
      >
        <WhatsAppIcon size={20} /> WhatsApp
      </a>
    </div>
  )
}

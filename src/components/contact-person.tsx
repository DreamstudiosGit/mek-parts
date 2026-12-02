import { site } from '@/config/site'
import { whatsappFor, type QuoteContext } from '@/lib/quote'
import { Mail, WhatsAppIcon } from './icons'
import { cx } from './ui'

/**
 * The named contact at MEK Parts: small portrait, name and role, optionally with direct e-mail / WhatsApp links.
 * The portrait exists only as a small file (176 px) and is shown at 56–72 px — it is not linked and cannot be enlarged.
 */
export function ContactPerson({
  dark,
  size = 'md',
  links,
  ctx,
  className,
}: {
  dark?: boolean
  size?: 'md' | 'lg'
  links?: boolean
  ctx?: QuoteContext
  className?: string
}) {
  const p = site.contactPerson
  if (!p) return null
  const email = p.email ?? site.contact.email
  const px = size === 'lg' ? 72 : 56
  return (
    <div className={cx('flex items-center gap-4', className)}>
      <span className="relative shrink-0">
        {/* eslint-disable-next-line @next/next/no-img-element -- fixed small file on purpose, no larger variants */}
        <img
          src={p.photo}
          alt={`${p.name}, ${p.role}`}
          width={px}
          height={px}
          loading="lazy"
          decoding="async"
          draggable={false}
          className={cx('rounded-full object-cover ring-2', dark ? 'ring-white/25' : 'ring-line-2')}
        />
        <span aria-hidden className={cx('absolute right-0 bottom-0 h-3 w-3 rounded-full bg-amber ring-2', dark ? 'ring-night' : 'ring-paper')} />
      </span>
      <div className="min-w-0">
        <p className={cx('eyebrow text-[0.62rem]', dark ? 'text-fog' : 'text-muted')}>Your contact</p>
        <p className={cx('font-display leading-tight font-bold', size === 'lg' ? 'text-xl' : 'text-lg', dark ? 'text-white' : 'text-ink')}>{p.name}</p>
        <p className={cx('text-sm', dark ? 'text-fog' : 'text-muted')}>{p.role}</p>
        {links && (
          <p className={cx('mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm', dark ? 'text-white/85' : 'text-ink-2')}>
            <a href={`mailto:${email}`} className="inline-flex items-center gap-1.5 underline-offset-4 hover:underline">
              <Mail size={15} /> {email}
            </a>
            <a
              href={p.whatsapp ? `https://wa.me/${p.whatsapp}` : whatsappFor(ctx)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 underline-offset-4 hover:underline"
              data-umami-event="whatsapp_click"
            >
              <WhatsAppIcon size={15} className="text-whatsapp" /> WhatsApp
            </a>
          </p>
        )}
      </div>
    </div>
  )
}

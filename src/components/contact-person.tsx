import Image from 'next/image'
import { site } from '@/config/site'
import { whatsappFor, type QuoteContext } from '@/lib/quote'
import { Mail, WhatsAppIcon } from './icons'
import { cx } from './ui'

const iconLinkClass = 'tap group relative inline-flex min-w-8 items-center justify-center rounded-sm max-md:min-w-11'
const tooltipClass = 'pointer-events-none invisible absolute bottom-full left-1/2 z-10 mb-1 -translate-x-1/2 rounded bg-night px-2 py-1 text-xs whitespace-nowrap text-white shadow-sm group-hover:visible group-focus-visible:visible'

/**
 * The named contact at MEK Parts: small portrait, name and role, optionally with contact and profile links.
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
  const profiles = [
    { platform: 'LinkedIn', href: p.linkedin, image: '/images/linkedin-icon.png', width: 635, height: 540 },
    { platform: 'XING', href: p.xing, image: '/images/xing-icon.png', width: 444, height: 496 },
  ].filter((profile): profile is typeof profile & { href: string } => Boolean(profile.href))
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
        <p className="flex flex-wrap items-center gap-x-2">
          <span className={cx('font-display leading-tight font-bold', size === 'lg' ? 'text-xl' : 'text-lg', dark ? 'text-white' : 'text-ink')}>
            {p.name}
          </span>
          {links && profiles.length > 0 && (
            <span className="inline-flex shrink-0">
              {profiles.map(({ platform, href, image, width, height }) => (
                <a
                  key={platform}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${p.name} on ${platform} (opens in a new tab)`}
                  className={iconLinkClass}
                >
                  <Image src={image} width={width} height={height} alt="" unoptimized className="h-[22px] w-auto" />
                  <span aria-hidden="true" className={tooltipClass}>{p.name} on {platform}</span>
                </a>
              ))}
            </span>
          )}
        </p>
        <p className={cx('text-sm', dark ? 'text-fog' : 'text-muted')}>{p.role}</p>
        {links && (
          <p className={cx('flex flex-wrap gap-x-5 text-sm md:mt-2 md:gap-y-1', dark ? 'text-white/85' : 'text-ink-2')}>
            <a href={`mailto:${email}`} className="tap inline-flex items-center gap-1.5 underline-offset-4 hover:underline">
              <Mail size={15} /> {email}
            </a>
            <a
              href={p.whatsapp ? `https://wa.me/${p.whatsapp}` : whatsappFor(ctx)}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Chat on WhatsApp (opens in a new tab)"
              className={iconLinkClass}
              data-umami-event="whatsapp_click"
            >
              <WhatsAppIcon size={22} className="text-whatsapp" />
              <span aria-hidden="true" className={tooltipClass}>WhatsApp</span>
            </a>
          </p>
        )}
      </div>
    </div>
  )
}

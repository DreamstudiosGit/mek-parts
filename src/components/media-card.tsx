import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, FileText } from './icons'
import { cx } from './ui'

/**
 * Photo card: image + short, punchy line. On hover/focus (pointer devices) a detail layer slides up with a
 * longer description and two actions. On touch devices the short line and the actions stay visible.
 *
 * The card adapts to its own width (container query, 13rem): in a two-column phone grid it is reduced to
 * picture and title, so eight cards take two screens instead of eight.
 */
export function MediaCard({
  href,
  quoteHref,
  image,
  title,
  meta,
  short,
  detail,
  chips,
  alt = '',
  priority,
}: {
  href: string
  quoteHref: string
  image: string | null
  title: string
  meta?: string
  short: string
  detail: string
  chips?: string[]
  alt?: string
  priority?: boolean
}) {
  return (
    <article className="@container brand-corner group relative flex h-full flex-col overflow-hidden border border-line bg-card transition-colors duration-300 hover:border-navy">
      <span aria-hidden className="corner z-20" />
      <div className="relative aspect-[4/3] overflow-hidden bg-night">
        {image && (
          <Image
            src={image}
            alt={alt}
            fill
            priority={priority}
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
            className="card-img img-fade object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
          />
        )}
        <div aria-hidden className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-night/70 to-transparent" />
        {meta && (
          <span className="absolute top-2 left-2 bg-night/80 px-1.5 py-1 font-mono text-[0.56rem] tracking-[0.1em] text-white uppercase backdrop-blur-sm @[13rem]:top-3 @[13rem]:left-3 @[13rem]:px-2 @[13rem]:text-[0.62rem] @[13rem]:tracking-[0.14em]">
            {meta}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-3.5 @[13rem]:p-5">
        <h3 className="font-display text-[1.05rem] leading-tight font-bold text-ink @[13rem]:text-xl">
          {/* stretched link: the whole card opens the detail page */}
          <Link href={href} className="after:absolute after:inset-0 after:z-10 focus-visible:outline-none">
            {title}
          </Link>
        </h3>
        <div className="hidden @[13rem]:block">
          <p className="mt-2 line-clamp-2 text-[0.95rem] leading-relaxed text-muted">{short}</p>
          <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-navy [@media(hover:hover)]:hidden">
            Details <ArrowRight size={15} />
          </span>
        </div>
      </div>

      {/* detail layer (pointer devices) */}
      <div
        className={cx(
          'card-ov absolute inset-0 z-20 hidden flex-col justify-end bg-night/94 p-6 text-white',
          'opacity-0 transition-opacity duration-300 ease-out',
          'group-focus-within:opacity-100 group-hover:opacity-100',
          '[@media(hover:hover)]:flex',
        )}
      >
        {meta && <p className="eyebrow text-[0.62rem] text-accent-bright">{meta}</p>}
        <p className="mt-2 font-display text-2xl leading-tight font-bold">{title}</p>
        <p className="mt-3 line-clamp-4 text-sm leading-relaxed text-white/80">{detail}</p>
        {chips && chips.length > 0 && (
          <p className="mt-3 line-clamp-1 font-mono text-[0.7rem] tracking-wide text-accent-bright">{chips.join(' · ')}</p>
        )}
        <div className="mt-5 flex flex-wrap gap-2">
          <Link href={href} tabIndex={-1} className="btn btn-ghost-dark min-h-10 px-4 text-sm">
            Details <ArrowRight size={15} />
          </Link>
          <Link href={quoteHref} className="btn btn-primary min-h-10 px-4 text-sm" data-umami-event="card_quote">
            <FileText size={15} /> Request a quote
          </Link>
        </div>
      </div>
    </article>
  )
}

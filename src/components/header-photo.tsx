import Image from 'next/image'
import credits from '@/lib/image-credits.json'
import { imageFor, type ImageGroup } from '@/lib/images'

type Credit = { kind: 'photo' | 'ai'; author?: string; license?: string }

/** Photo for the dark page header, with its credit line (real photo) or an AI-illustration label. */
export function HeaderPhoto({ group, slug, alt }: { group: ImageGroup; slug: string; alt: string }) {
  const src = imageFor(group, slug)
  if (!src) return null
  const credit = (credits as Record<string, Credit>)[`${group}/${slug}`]
  return (
    <figure className="relative">
      <div className="relative aspect-[4/3] overflow-hidden border border-white/15 bg-night-2">
        <Image src={src} alt={alt} fill priority sizes="(min-width: 1024px) 34vw, 100vw" className="object-cover" />
      </div>
      <span aria-hidden className="absolute -top-2 -left-2 h-10 w-10 border-t-4 border-l-4 border-amber" />
      <figcaption className="mt-2 text-xs text-fog/80">
        {credit?.kind === 'photo' ? (
          <>
            Photo: {credit.author || 'Wikimedia Commons'}, {credit.license} ·{' '}
            <a href="/legal/image-credits/" className="underline underline-offset-2 hover:text-white">
              credits
            </a>
          </>
        ) : (
          <>
            AI-generated illustration ·{' '}
            <a href="/legal/image-credits/" className="underline underline-offset-2 hover:text-white">
              image notes
            </a>
          </>
        )}
      </figcaption>
    </figure>
  )
}

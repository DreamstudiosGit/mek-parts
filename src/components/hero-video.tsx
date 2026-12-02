'use client'

import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'

/**
 * Full-bleed hero background.
 * 1. The poster (= first video frame, optimised by next/image, preloaded) is the LCP element and paints immediately.
 * 2. The muted loop is attached only after the page has loaded and the browser is idle — never for reduced motion or
 *    data-saver — and fades in once it actually plays. Small screens get the 720p file, large screens 1080p.
 */
export function HeroVideo({ poster, blur, src }: { poster: string; blur: string; src: { sm: string; lg: string } }) {
  const ref = useRef<HTMLVideoElement>(null)
  const [source, setSource] = useState<string | null>(null)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection
    if (!src.lg || reduce || conn?.saveData || /(^|-)2g$/.test(conn?.effectiveType ?? '')) return
    const pick = () => setSource(window.matchMedia('(min-width: 768px)').matches ? src.lg : src.sm)
    const start = () => ('requestIdleCallback' in window ? window.requestIdleCallback(pick, { timeout: 2500 }) : setTimeout(pick, 600))
    if (document.readyState === 'complete') start()
    else window.addEventListener('load', start, { once: true })
    return () => window.removeEventListener('load', start)
  }, [src.lg, src.sm])

  useEffect(() => {
    const v = ref.current
    if (!v || !source) return
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? v.play().catch(() => {}) : v.pause()), { threshold: 0.1 })
    io.observe(v)
    return () => io.disconnect()
  }, [source])

  return (
    <div aria-hidden className="absolute inset-0 -z-10 overflow-hidden bg-night">
      <div className="hero-media absolute inset-0">
      <Image
        src={poster}
        alt=""
        fill
        priority
        fetchPriority="high"
        sizes="100vw"
        quality={70}
        placeholder="blur"
        blurDataURL={blur}
        className="object-cover"
      />
      {source && (
        <video
          ref={ref}
          src={source}
          muted
          loop
          playsInline
          autoPlay
          preload="auto"
          disablePictureInPicture
          disableRemotePlayback
          onPlaying={() => setPlaying(true)}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${playing ? 'opacity-100' : 'opacity-0'}`}
        />
      )}
      </div>
      {/* legibility: strong on the left (copy), light on the right (motion stays visible) */}
      <div className="absolute inset-0 bg-gradient-to-r from-night/90 via-night/55 to-night/10" />
      <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-night via-night/60 to-transparent" />
      <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-night/70 to-transparent" />
    </div>
  )
}

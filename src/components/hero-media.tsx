'use client'

import { useEffect, useRef, useState } from 'react'

/**
 * Hero motion video (self-hosted, muted, looping). Starts only when:
 * the visitor has not asked for reduced motion, is not in data-saver mode and the hero is visible.
 * Otherwise the poster still is shown. Rendered on black and blended with `screen`,
 * so the page's blueprint grid shows through.
 */
export function HeroMedia({ allowVideo = true }: { allowVideo?: boolean }) {
  const ref = useRef<HTMLVideoElement>(null)
  const [enabled, setEnabled] = useState(false)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)')
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
    // the media column is only shown from 1024 px — never download the video on smaller screens
    const wide = window.matchMedia('(min-width: 1024px)')
    const update = () => setEnabled(allowVideo && wide.matches && !reduce.matches && !conn?.saveData)
    update()
    reduce.addEventListener('change', update)
    return () => reduce.removeEventListener('change', update)
  }, [allowVideo])

  useEffect(() => {
    const v = ref.current
    if (!v || !enabled) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && document.visibilityState === 'visible') v.play().catch(() => {})
        else v.pause()
      },
      { threshold: 0.05 },
    )
    io.observe(v)
    const onVis = () => (document.visibilityState === 'visible' ? v.play().catch(() => {}) : v.pause())
    document.addEventListener('visibilitychange', onVis)
    return () => {
      io.disconnect()
      document.removeEventListener('visibilitychange', onVis)
    }
  }, [enabled])

  return (
    <div className="hero-media pointer-events-none absolute inset-y-0 right-0 hidden w-[68%] lg:block" aria-hidden>
      {/* eslint-disable-next-line @next/next/no-img-element -- decorative still, already optimised WebP */}
      <img
        src="/media/hero-routes-poster.webp"
        alt=""
        width={1600}
        height={900}
        className={`absolute inset-0 h-full w-full object-cover mix-blend-screen transition-opacity duration-700 ${playing ? 'opacity-0' : 'opacity-100'}`}
      />
      {enabled && (
        <video
          ref={ref}
          onPlaying={() => setPlaying(true)}
          className={`absolute inset-0 h-full w-full object-cover mix-blend-screen transition-opacity duration-700 ${playing ? 'opacity-100' : 'opacity-0'}`}
          muted
          loop
          playsInline
          preload="auto"
          poster="/media/hero-routes-poster.webp"
          disablePictureInPicture
          disableRemotePlayback
        >
          <source src="/media/hero-routes.webm" type="video/webm" />
          <source src="/media/hero-routes.mp4" type="video/mp4" />
        </video>
      )}
      <div className="absolute inset-0 bg-gradient-to-r from-night via-night/30 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-night to-transparent" />
    </div>
  )
}

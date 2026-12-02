'use client'

import { usePathname } from 'next/navigation'
import { useEffect, useState, type ReactNode } from 'react'

/**
 * Fixed site header with three states (styles in globals.css, `.hdr`):
 *  - transparent: home page at the very top — sits over the hero video, light logo and text
 *  - solid:       after 24 px of scrolling — the info bar slides away, paper background
 *  - hidden:      while scrolling down past 480 px — slides out; any upward scroll or keyboard focus brings it back
 * Other pages get a spacer so content starts below the header.
 */
export function HeaderChrome({ topBar, children }: { topBar: ReactNode; children: ReactNode }) {
  const overlay = usePathname() === '/'
  const [scrolled, setScrolled] = useState(false)
  const [hidden, setHidden] = useState(false)

  useEffect(() => {
    // React skips re-renders when the state value is unchanged, so updating on every scroll event is cheap
    let last = window.scrollY
    const update = () => {
      const y = window.scrollY
      setScrolled(y > 24)
      if (y < 480) setHidden(false)
      else if (Math.abs(y - last) > 8) setHidden(y > last)
      if (Math.abs(y - last) > 8 || y < 480) last = y
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])

  return (
    <>
      <div
        className="hdr fixed inset-x-0 top-0 z-50"
        data-transparent={overlay && !scrolled}
        data-scrolled={scrolled}
        data-hidden={hidden}
        onFocusCapture={() => setHidden(false)}
      >
        {topBar}
        {children}
      </div>
      {!overlay && <div aria-hidden className="h-[6.75rem]" />}
    </>
  )
}

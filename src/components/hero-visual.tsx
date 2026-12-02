'use client'

import { useState } from 'react'
import { HeroGlobe } from './globe/hero-globe'
import { HeroMedia } from './hero-media'

/**
 * Hero visual orchestration: the interactive three.js globe on capable desktops,
 * the routes video (or its still) everywhere else and while the globe is loading.
 */
export function HeroVisual() {
  const [status, setStatus] = useState<'pending' | 'unsupported' | 'loading' | 'ready'>('pending')
  return (
    <>
      {status !== 'ready' && <HeroMedia allowVideo={status === 'unsupported'} />}
      <HeroGlobe onStatus={setStatus} />
    </>
  )
}

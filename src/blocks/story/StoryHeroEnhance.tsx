'use client'

import dynamic from 'next/dynamic'
import { useEffect, useState } from 'react'

const StoryHeroMotion = dynamic(() => import('./StoryHeroMotion').then((m) => m.StoryHeroMotion), {
  ssr: false,
})

/** Loads cinematic hero motion right after first paint (idle), or earlier on first interaction. */
export function StoryHeroEnhance() {
  const [active, setActive] = useState(false)

  useEffect(() => {
    const enable = () => setActive(true)
    const opts: AddEventListenerOptions = { once: true, passive: true }
    window.addEventListener('pointerdown', enable, opts)
    window.addEventListener('keydown', enable, opts)
    window.addEventListener('scroll', enable, opts)

    // Warm the chunk and mount as soon as the main thread is idle so the console is ready quickly.
    const hasIdle = 'requestIdleCallback' in window
    const handle = hasIdle
      ? window.requestIdleCallback(enable, { timeout: 400 })
      : window.setTimeout(enable, 150)

    return () => {
      window.removeEventListener('pointerdown', enable)
      window.removeEventListener('keydown', enable)
      window.removeEventListener('scroll', enable)
      if (hasIdle) window.cancelIdleCallback(handle)
      else window.clearTimeout(handle)
    }
  }, [])

  if (!active) return null
  return <StoryHeroMotion />
}

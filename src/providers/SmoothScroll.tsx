'use client'

import { usePathname } from 'next/navigation'
import { useEffect, useRef } from 'react'

import { registerPageScroller } from '@/lib/page-scroll'

type LenisInstance = {
  raf: (time: number) => void
  destroy: () => void
  stop: () => void
  start: () => void
  scrollTo: (
    target: number | string | HTMLElement,
    options?: { immediate?: boolean; force?: boolean },
  ) => void
}

export function SmoothScroll({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const lenisRef = useRef<LenisInstance | null>(null)

  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const coarsePointer = window.matchMedia('(pointer: coarse)')
    const narrowViewport = window.matchMedia('(max-width: 1023px)')

    // Skip Lenis on reduced-motion, touch-first, and tablet/phone viewports. It is loaded on
    // demand so phones never download it.
    if (reduceMotion.matches || coarsePointer.matches || narrowViewport.matches) return

    let cancelled = false
    let frame = 0
    let destroy: (() => void) | undefined
    let unregister: (() => void) | undefined

    void import('lenis').then(({ default: Lenis }) => {
      if (cancelled) return
      const lenis = new Lenis({
        duration: 0.9,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        touchMultiplier: 1,
      }) as LenisInstance
      lenisRef.current = lenis
      unregister = registerPageScroller(lenis)
      const raf = (time: number) => {
        lenis.raf(time)
        frame = requestAnimationFrame(raf)
      }
      frame = requestAnimationFrame(raf)
      destroy = () => {
        lenis.destroy()
        lenisRef.current = null
      }
    })

    return () => {
      cancelled = true
      cancelAnimationFrame(frame)
      unregister?.()
      destroy?.()
    }
  }, [])

  // Soft navigations: jump to top immediately so Lenis does not animate a long scroll.
  useEffect(() => {
    const lenis = lenisRef.current
    if (lenis) {
      lenis.scrollTo(0, { immediate: true, force: true })
    } else {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
    }
  }, [pathname])

  return <>{children}</>
}

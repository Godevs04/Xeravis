'use client'

import { usePathname, useSearchParams } from 'next/navigation'
import { Suspense, useEffect, useRef, useState } from 'react'

/**
 * Instant feedback on internal link clicks. Soft navigations wait on RSC + CMS; without a
 * progress cue the site feels frozen even when work is underway.
 */
function NavigationProgressInner() {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [active, setActive] = useState(false)
  const [visible, setVisible] = useState(false)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const routeKey = `${pathname}?${searchParams?.toString() || ''}`

  useEffect(() => {
    setActive(false)
    setVisible(false)
    if (timerRef.current) {
      clearTimeout(timerRef.current)
      timerRef.current = null
    }
  }, [routeKey])

  useEffect(() => {
    const isInternalNav = (anchor: HTMLAnchorElement) => {
      if (anchor.target && anchor.target !== '_self') return false
      if (anchor.hasAttribute('download')) return false
      const href = anchor.getAttribute('href')
      if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:')) {
        return false
      }
      try {
        const url = new URL(href, window.location.href)
        if (url.origin !== window.location.origin) return false
        if (url.pathname === window.location.pathname && url.search === window.location.search) {
          return false
        }
        return true
      } catch {
        return false
      }
    }

    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented) return
      if (event.button !== 0) return
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      const anchor = (event.target as HTMLElement | null)?.closest('a')
      if (!anchor || !(anchor instanceof HTMLAnchorElement)) return
      if (!isInternalNav(anchor)) return
      setActive(true)
      // Avoid a flash on cached/instant transitions.
      timerRef.current = setTimeout(() => setVisible(true), 80)
    }

    document.addEventListener('click', onClick, true)
    return () => {
      document.removeEventListener('click', onClick, true)
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [])

  if (!active) return null

  return (
    <div
      className="pointer-events-none fixed inset-x-0 top-0 z-[120] h-0.5 overflow-hidden"
      aria-hidden
      data-nav-progress={visible ? 'visible' : 'pending'}
    >
      <div
        className="h-full w-full origin-left bg-gradient-to-r from-teal-500 via-cyan-400 to-teal-500"
        style={{
          transform: visible ? 'scaleX(1)' : 'scaleX(0.15)',
          opacity: visible ? 1 : 0,
          transition: visible
            ? 'transform 8s cubic-bezier(0.1, 0.05, 0, 1), opacity 120ms ease'
            : 'transform 200ms ease, opacity 120ms ease',
        }}
      />
    </div>
  )
}

export function NavigationProgress() {
  return (
    <Suspense fallback={null}>
      <NavigationProgressInner />
    </Suspense>
  )
}

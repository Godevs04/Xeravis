'use client'

import { clsx } from 'clsx'
import { AnimatePresence, m as motion, useReducedMotion } from 'framer-motion'
import { Download, X } from 'lucide-react'
import { usePathname } from 'next/navigation'
import { useCallback, useEffect, useState, type MouseEvent, type PointerEvent } from 'react'

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

type PwaInstallPromptProps = {
  appName: string
  description: string
  storageKey: string
  tone?: 'site' | 'admin'
}

const REPROMPT_MS = 14 * 24 * 60 * 60 * 1000

function sessionFlagKey(storageKey: string) {
  return `${storageKey}:session`
}

function wasShownThisSession(storageKey: string) {
  try {
    return sessionStorage.getItem(sessionFlagKey(storageKey)) === '1'
  } catch {
    return false
  }
}

function markShownThisSession(storageKey: string) {
  try {
    sessionStorage.setItem(sessionFlagKey(storageKey), '1')
  } catch {
    // Private mode / blocked storage — still fine to show at most once in memory.
  }
}

function canShowPrompt(storageKey: string) {
  if (wasShownThisSession(storageKey)) return false
  const raw = localStorage.getItem(storageKey)
  if (!raw) return true
  if (raw === 'installed') return false
  if (raw === 'dismissed') return false
  try {
    const data = JSON.parse(raw) as { status?: string; at?: number }
    if (data.status === 'installed') return false
    if (data.status === 'dismissed' && typeof data.at === 'number') {
      return Date.now() - data.at > REPROMPT_MS
    }
  } catch {
    return false
  }
  return true
}

const ENGAGEMENT_EVENTS = ['scroll', 'pointerdown', 'keydown'] as const

/**
 * Runs `callback` shortly after the visitor first scrolls, taps or types. Waiting for engagement
 * keeps the prompt from interrupting first paint and from becoming the page's LCP element.
 */
function afterEngagement(callback: () => void, delayMs = 1500) {
  let timer = 0
  const onEngage = () => {
    stop()
    timer = window.setTimeout(callback, delayMs)
  }
  const stop = () => {
    for (const type of ENGAGEMENT_EVENTS) window.removeEventListener(type, onEngage)
  }
  for (const type of ENGAGEMENT_EVENTS) {
    window.addEventListener(type, onEngage, { once: true, passive: true })
  }
  return () => {
    stop()
    window.clearTimeout(timer)
  }
}

function persist(storageKey: string, status: 'dismissed' | 'installed') {
  try {
    localStorage.setItem(storageKey, JSON.stringify({ status, at: Date.now() }))
  } catch {
    // Storage blocked — session flag below still keeps the prompt closed for this visit.
  }
  markShownThisSession(storageKey)
}

export function PwaInstallPrompt({
  appName,
  description,
  storageKey,
  tone = 'site',
}: PwaInstallPromptProps) {
  const pathname = usePathname()
  const reduce = useReducedMotion()
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null)
  const [open, setOpen] = useState(false)
  const [iosHint, setIosHint] = useState(false)

  useEffect(() => {
    if (typeof window === 'undefined') return
    if (window.matchMedia('(display-mode: standalone)').matches) return
    if (!canShowPrompt(storageKey)) return

    const reveal = () => {
      if (!canShowPrompt(storageKey)) return
      markShownThisSession(storageKey)
      setOpen(true)
    }

    const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent)
    const isSafari = Boolean(navigator.userAgent.match(/Version\/[\d.]+.*Safari/))
    if (isIos && isSafari) {
      return afterEngagement(() => {
        if (!canShowPrompt(storageKey)) return
        markShownThisSession(storageKey)
        setIosHint(true)
      })
    }

    let cancelEngagement: (() => void) | undefined
    const onBip = (e: Event) => {
      e.preventDefault()
      setDeferred(e as BeforeInstallPromptEvent)
      cancelEngagement?.()
      cancelEngagement = afterEngagement(reveal)
    }

    window.addEventListener('beforeinstallprompt', onBip)
    return () => {
      window.removeEventListener('beforeinstallprompt', onBip)
      cancelEngagement?.()
    }
  }, [storageKey])

  // Don't carry the banner across client-side navigations.
  useEffect(() => {
    setOpen(false)
    setIosHint(false)
  }, [pathname])

  const dismiss = useCallback(() => {
    persist(storageKey, 'dismissed')
    setOpen(false)
    setIosHint(false)
    setDeferred(null)
  }, [storageKey])

  const onDismissPointer = (
    event: PointerEvent<HTMLButtonElement> | MouseEvent<HTMLButtonElement>,
  ) => {
    event.preventDefault()
    event.stopPropagation()
    dismiss()
  }

  const install = async () => {
    if (!deferred) return
    await deferred.prompt()
    const choice = await deferred.userChoice
    if (choice.outcome === 'accepted') {
      persist(storageKey, 'installed')
    } else {
      persist(storageKey, 'dismissed')
    }
    setOpen(false)
    setDeferred(null)
  }

  const visible = open || iosHint
  const isAdmin = tone === 'admin'

  return (
    <AnimatePresence>
      {visible ? (
        <motion.div
          className="xe-pwa-root"
          initial={reduce ? false : { opacity: 0, y: 24, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={reduce ? undefined : { opacity: 0, y: 16, scale: 0.96 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          role="dialog"
          aria-label={`Install ${appName}`}
        >
          <div className={`xe-pwa-card xe-pwa-card--${isAdmin ? 'admin' : 'site'}`}>
            <div className="xe-pwa-glow" aria-hidden />
            <button
              type="button"
              onPointerDown={onDismissPointer}
              onClick={onDismissPointer}
              className="xe-pwa-dismiss"
              aria-label="Dismiss install prompt"
            >
              <X size={16} strokeWidth={2} />
            </button>

            <div className="xe-pwa-body">
              <div className="xe-pwa-mark" aria-hidden>
                {isAdmin ? 'XV' : 'X'}
              </div>
              <div className="xe-pwa-copy">
                <p className="xe-pwa-title">{appName}</p>
                <p className="xe-pwa-desc">
                  {iosHint
                    ? 'On iPhone: tap Share, then “Add to Home Screen” for the full app experience.'
                    : description}
                </p>
              </div>
            </div>

            <div className="xe-pwa-actions">
              {!iosHint ? (
                <button type="button" onClick={install} className="xe-pwa-btn xe-pwa-btn--primary">
                  <Download size={16} strokeWidth={2} />
                  Install app
                </button>
              ) : null}
              <button
                type="button"
                onClick={dismiss}
                className={clsx('xe-pwa-btn xe-pwa-btn--ghost', iosHint && 'xe-pwa-btn--full')}
              >
                {iosHint ? 'Got it' : 'Not now'}
              </button>
            </div>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}

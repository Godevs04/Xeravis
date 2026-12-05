'use client'

import Link from '@/components/ui/link'
import dynamic from 'next/dynamic'
import { usePathname, useRouter } from 'next/navigation'
import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import { ChevronDown, Menu } from 'lucide-react'

import { BrandLogo } from '@/components/brand/BrandLogo'
import { AnnouncementBar, type AnnouncementData } from '@/components/layout/AnnouncementBar'
import type { MegaMenuItem } from '@/components/layout/MegaMenu'
import { SiteSearchTrigger } from '@/components/layout/SiteSearchTrigger'
import { Button } from '@/components/ui/button'
import { ThemeToggle } from '@/components/ui/theme-toggle'
import { useScrollHeader } from '@/hooks/useScrollHeader'
import { lockPageScroll, unlockPageScroll } from '@/lib/page-scroll'
import { cn } from '@/lib/utils'

// Menus only render after a hover or tap, so their code (icons, Radix dialog, motion
// variants) stays out of the initial bundle.
const loadMegaMenu = () => import('@/components/layout/MegaMenu')
const MegaMenu = dynamic(() => loadMegaMenu().then((m) => m.MegaMenu), { ssr: false })
const MobileNav = dynamic(() => import('@/components/layout/MobileNav').then((m) => m.MobileNav), {
  ssr: false,
})

export type NavLinkItem = {
  label: string
  href: string
  mega?: 'none' | 'solutions' | 'services' | 'industries' | string | null
}

type SiteHeaderClientProps = {
  links: NavLinkItem[]
  ctaLabel: string
  ctaHref: string
  brandName: string
  megaMenus: Record<string, MegaMenuItem[]>
  announcement?: AnnouncementData | null
}

const MEGA_CLOSE_DELAY_MS = 380

export function SiteHeaderClient({
  links,
  ctaLabel,
  ctaHref,
  brandName,
  megaMenus,
  announcement,
}: SiteHeaderClientProps) {
  const { solid, hidden } = useScrollHeader(48)
  const pathname = usePathname()
  const router = useRouter()
  const [openMega, setOpenMega] = useState<string | null>(null)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [drawerMounted, setDrawerMounted] = useState(false)
  const menuButtonRef = useRef<HTMLButtonElement>(null)
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const brand = brandName.split(' ')[0]
  const ctaText =
    ctaLabel === "Let's Talk" || ctaLabel === 'Talk to us' || !ctaLabel ? 'Contact Us' : ctaLabel

  const openItems = openMega ? megaMenus[openMega] : null

  const cancelMegaClose = useCallback(() => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current)
      closeTimerRef.current = null
    }
  }, [])

  const scheduleMegaClose = useCallback(() => {
    cancelMegaClose()
    closeTimerRef.current = setTimeout(() => {
      setOpenMega(null)
      closeTimerRef.current = null
    }, MEGA_CLOSE_DELAY_MS)
  }, [cancelMegaClose])

  const openMegaMenu = useCallback(
    (key: string | null) => {
      cancelMegaClose()
      setOpenMega(key)
      // Prefetch destinations while the menu is open so clicks feel instant.
      const items = key ? megaMenus[key] : null
      items?.forEach((item) => {
        if (item.href?.startsWith('/')) router.prefetch(item.href)
      })
    },
    [cancelMegaClose, megaMenus, router],
  )

  const closeMegaMenu = useCallback(() => {
    cancelMegaClose()
    setOpenMega(null)
  }, [cancelMegaClose])

  const [menuPath, setMenuPath] = useState(pathname)
  if (menuPath !== pathname) {
    setMenuPath(pathname)
    setOpenMega(null)
  }

  useEffect(() => {
    return () => cancelMegaClose()
  }, [cancelMegaClose])

  useEffect(() => {
    if (!openMega) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        cancelMegaClose()
        setOpenMega(null)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [openMega, cancelMegaClose])

  // Lenis owns wheel scrolling on desktop — overflow:hidden alone does not stop it.
  useEffect(() => {
    if (!openMega) return
    const html = document.documentElement
    const { body } = document
    const prevHtmlOverflow = html.style.overflow
    const prevBodyOverflow = body.style.overflow
    const prevPaddingRight = body.style.paddingRight
    const scrollbarGap = window.innerWidth - html.clientWidth
    lockPageScroll()
    html.style.overflow = 'hidden'
    body.style.overflow = 'hidden'
    if (scrollbarGap > 0) body.style.paddingRight = `${scrollbarGap}px`
    return () => {
      unlockPageScroll()
      html.style.overflow = prevHtmlOverflow
      body.style.overflow = prevBodyOverflow
      body.style.paddingRight = prevPaddingRight
    }
  }, [openMega])

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-50 transition-[transform,padding] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]',
        hidden && '-translate-y-full',
        solid
          ? 'pt-[max(0.5rem,env(safe-area-inset-top))]'
          : 'pt-[max(0.75rem,env(safe-area-inset-top))]',
      )}
    >
      <div
        className="container-x relative"
        onMouseEnter={() => {
          cancelMegaClose()
          void loadMegaMenu()
        }}
        onMouseLeave={scheduleMegaClose}
      >
        <div className="relative mx-auto max-w-[1280px]">
          <div
            className={cn(
              'flex items-center gap-2 rounded-full border py-1.5 pr-1.5 pl-2.5 sm:gap-3 sm:pl-3.5',
              'border-[color:var(--glass-border)] bg-[color:var(--glass-bg-strong)] shadow-[var(--shadow-medium)] backdrop-blur-xl',
              'transition-[height,box-shadow,max-width,background-color,border-color] duration-300',
              solid ? 'h-14 shadow-[var(--shadow-large)]' : 'h-[3.75rem]',
            )}
          >
            <BrandLogo
              variant="header"
              wordmark="Xelarvis"
              size={42}
              priority
              wordmarkClassName="hidden min-[380px]:inline"
            />

            <nav
              className="ml-auto hidden min-w-0 items-center justify-end gap-0.5 lg:flex"
              aria-label="Primary"
            >
              {links.map((link) => {
                const megaKey = link.mega && link.mega !== 'none' ? link.mega : null
                const megaItems = megaKey ? megaMenus[megaKey] : null
                const open = openMega === megaKey
                const active =
                  pathname === link.href ||
                  (link.href !== '/' && pathname.startsWith(`${link.href}/`)) ||
                  (megaItems?.some(
                    (item) => pathname === item.href || pathname.startsWith(`${item.href}/`),
                  ) ??
                    false)

                return (
                  <div
                    key={link.href}
                    className="relative"
                    onMouseEnter={() => {
                      // Only switch/open when the link has a mega; otherwise keep the
                      // panel open while the cursor travels diagonally through the bar.
                      if (megaKey && megaItems?.length) openMegaMenu(megaKey)
                    }}
                  >
                    <Link
                      href={link.href}
                      className={cn(
                        'inline-flex h-9 items-center gap-0.5 rounded-full px-1.5 text-[12px] font-semibold tracking-[-0.01em] whitespace-nowrap transition-colors xl:gap-1 xl:px-2.5 xl:text-[13px]',
                        'text-[color:var(--color-primary)]/85 hover:bg-[color:var(--color-hover)] hover:text-[color:var(--color-primary)]',
                        (active || open) &&
                          'bg-[color:var(--color-hover)] text-[color:var(--color-accent)]',
                      )}
                      aria-expanded={megaItems?.length ? open : undefined}
                      aria-haspopup={megaItems?.length ? 'menu' : undefined}
                      aria-controls={megaItems?.length && open ? 'xe-mega-menu' : undefined}
                      onFocus={() => {
                        if (megaKey && megaItems?.length) openMegaMenu(megaKey)
                      }}
                    >
                      {link.label === 'Research & Innovation' ? (
                        <>
                          <span className="xl:hidden">Research</span>
                          <span className="hidden xl:inline">Research & Innovation</span>
                        </>
                      ) : (
                        link.label
                      )}
                      {megaItems?.length ? (
                        <ChevronDown
                          className={cn(
                            'h-3.5 w-3.5 text-[color:var(--color-muted)] transition-transform',
                            open && 'rotate-180 text-[color:var(--color-accent)]',
                          )}
                        />
                      ) : null}
                    </Link>
                  </div>
                )
              })}
            </nav>

            <div className="ml-auto flex shrink-0 items-center gap-0.5 sm:gap-1 lg:ml-1">
              <ThemeToggle className="text-[color:var(--color-primary)] hover:bg-[color:var(--color-hover)] hover:text-[color:var(--color-primary)]" />
              <SiteSearchTrigger triggerClassName="text-[color:var(--color-primary)] hover:bg-[color:var(--color-hover)]" />
              <Button
                asChild
                size="sm"
                className="inline-flex h-9 shrink-0 rounded-full bg-[color:var(--color-accent)] px-3.5 font-semibold text-[color:var(--color-on-accent)] shadow-[var(--shadow-hover)] hover:bg-[color:var(--color-accent-hover)] sm:px-4"
              >
                <Link href={ctaHref}>
                  <span className="sm:hidden">Contact</span>
                  <span className="hidden sm:inline">{ctaText}</span>
                </Link>
              </Button>

              <Button
                ref={menuButtonRef}
                variant="ghost"
                size="icon"
                className="text-[color:var(--color-primary)] hover:bg-[color:var(--color-hover)] lg:hidden"
                aria-label="Open menu"
                aria-haspopup="dialog"
                aria-expanded={drawerOpen}
                onClick={() => {
                  setDrawerMounted(true)
                  setDrawerOpen(true)
                }}
              >
                <Menu className="h-5 w-5" />
              </Button>
              {drawerMounted ? (
                <MobileNav
                  open={drawerOpen}
                  onOpenChange={setDrawerOpen}
                  links={links}
                  megaMenus={megaMenus}
                  brand={brand}
                  ctaHref={ctaHref}
                  ctaText={ctaText}
                  returnFocusRef={menuButtonRef}
                />
              ) : null}
            </div>
          </div>
        </div>

        {announcement && !openMega && !solid ? <AnnouncementBar {...announcement} /> : null}

        <AnimatePresence>
          {openItems?.length && openMega ? (
            <div
              data-mega-scroll
              data-lenis-prevent
              className="pointer-events-auto absolute top-full right-0 left-0 z-50 hidden max-h-[min(calc(100svh-5.5rem),44rem)] overflow-y-auto overscroll-contain pt-3 lg:block"
              onClick={(event) => {
                if ((event.target as HTMLElement).closest('a')) closeMegaMenu()
              }}
            >
              {/* Extends upward into the pill so the cursor never hits empty space */}
              <div aria-hidden className="absolute inset-x-0 -top-6 h-6" />
              <MegaMenu key={openMega} id="xe-mega-menu" items={openItems} category={openMega} />
            </div>
          ) : null}
        </AnimatePresence>
      </div>
    </header>
  )
}

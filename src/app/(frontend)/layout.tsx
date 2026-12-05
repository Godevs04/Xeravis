import type { Metadata, Viewport } from 'next'
import localFont from 'next/font/local'
import { Suspense, type ReactNode } from 'react'

import { PageviewBeacon } from '@/components/analytics/PageviewBeacon'
import { TrackingScripts } from '@/components/analytics/TrackingScripts'
import { AmbientBackground } from '@/components/layout/AmbientBackground'
import { CookieBanner } from '@/components/layout/CookieBanner'
import { SiteFooter } from '@/components/layout/SiteFooter'
import { SiteHeader } from '@/components/layout/SiteHeader'
import { SkipLink } from '@/components/layout/SkipLink'
import { PreviewBanner } from '@/components/preview/PreviewBanner'
import { JsonLd } from '@/components/seo/JsonLd'
import {
  buildMetadata,
  DEFAULT_DESCRIPTION,
  graphJsonLd,
  organizationJsonLd,
  websiteJsonLd,
} from '@/lib/seo'
import { getGlobal } from '@/lib/cms'
import type {
  CookieBanner as CookieBannerGlobal,
  SeoDefault,
} from '@/payload/generated-types/payload-types'
import { AppProviders } from '@/providers'

import './globals.css'

/** Display — Manrope (enterprise tech). Self-hosted so builds never depend on Google Fonts. */
const display = localFont({
  src: '../../fonts/manrope-latin.woff2',
  variable: '--font-display',
  display: 'swap',
  weight: '600 700',
  preload: true,
})

/** Body — Plus Jakarta Sans */
const body = localFont({
  src: '../../fonts/plus-jakarta-sans-latin.woff2',
  variable: '--font-body',
  display: 'swap',
  weight: '400 600',
  preload: true,
})

export async function generateMetadata(): Promise<Metadata> {
  const seo = await getGlobal<SeoDefault>('seo-defaults')
  const base = buildMetadata({
    title: '',
    description: seo?.defaultDescription?.trim() || DEFAULT_DESCRIPTION,
    path: '/',
  })
  const handle = seo?.twitterHandle?.trim()
  return {
    ...base,
    twitter: handle ? { ...base.twitter, site: handle, creator: handle } : base.twitter,
    verification: {
      google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || undefined,
    },
  }
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#0D9488' },
    { media: '(prefers-color-scheme: dark)', color: '#020617' },
  ],
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  viewportFit: 'cover',
  // Keep single scheme — Payload Critical-CH is stripped in next.config; avoid dual scheme re-negotiation.
  colorScheme: 'light',
}

export default async function FrontendLayout({ children }: { children: ReactNode }) {
  const jsonLd = graphJsonLd(organizationJsonLd(), websiteJsonLd())
  // Do not await cookie CMS before painting the shell — Suspense keeps first paint fast.
  const cookieBannerPromise = getGlobal<CookieBannerGlobal>('cookie-banner')

  return (
    <html lang="en" className={`${display.variable} ${body.variable}`} suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://res.cloudinary.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://res.cloudinary.com" />
        <link rel="preconnect" href="https://www.googletagmanager.com" crossOrigin="anonymous" />
        <link
          rel="alternate"
          type="application/rss+xml"
          title="Xelarvis Insights"
          href="/feed.xml"
        />
      </head>
      <body className="text-primary relative min-h-screen bg-transparent font-sans antialiased">
        <AppProviders>
          <AmbientBackground />
          <SkipLink />
          <Suspense fallback={<div className="h-[4.5rem]" aria-hidden />}>
            <SiteHeader />
          </Suspense>
          <main id="main" className="relative">
            {children}
          </main>
          <Suspense fallback={null}>
            <SiteFooter />
          </Suspense>
          <PageviewBeacon />
          <Suspense fallback={null}>
            <CookieBannerSlot promise={cookieBannerPromise} />
          </Suspense>
          <JsonLd id="site-graph-jsonld" data={jsonLd} />
          <PreviewBanner />
        </AppProviders>
      </body>
    </html>
  )
}

async function CookieBannerSlot({ promise }: { promise: Promise<CookieBannerGlobal | null> }) {
  const cookieBanner = await promise
  const cookieMessage = cookieBanner?.enabled ? cookieBanner.message?.trim() : undefined
  return (
    <>
      <TrackingScripts consentRequired={Boolean(cookieMessage)} />
      {cookieMessage ? (
        <CookieBanner
          message={cookieMessage}
          policyHref={cookieBanner?.policyHref}
          acceptLabel={cookieBanner?.acceptLabel}
        />
      ) : null}
    </>
  )
}

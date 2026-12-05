import { SiteHeaderClient } from '@/components/layout/SiteHeaderClient'
import type { MegaMenuItem } from '@/components/layout/MegaMenu'
import { getGlobal, listPublished } from '@/lib/cms'
import { BRAND, DEFAULT_NAV, FALLBACK_INDUSTRIES } from '@/lib/fallback-data'
import { mergePublishedServices } from '@/lib/services-catalog'
import { mergePublishedSolutions } from '@/lib/solutions-catalog'
import { ABOUT_MEGA, INSIGHTS_MEGA, RESEARCH_MEGA } from '@/lib/site-ia'
import type { AnnouncementBar as AnnouncementBarGlobal } from '@/payload/generated-types/payload-types'

type NavigationGlobal = {
  primaryLinks?: { label: string; href: string; mega?: string | null }[]
  cta?: { label?: string | null; href?: string | null } | null
  ctaLabel?: string
  ctaHref?: string
}

type CmsNavDoc = {
  title?: string | null
  name?: string | null
  slug?: string | null
  summary?: string | null
  shortDescription?: string | null
}

function toMegaItems(docs: CmsNavDoc[], basePath: string, overview: MegaMenuItem): MegaMenuItem[] {
  const items: MegaMenuItem[] = []

  for (const doc of docs) {
    const label = doc.title || doc.name
    if (!label || !doc.slug) continue
    items.push({
      label,
      href: `${basePath}/${doc.slug}`,
      description: doc.summary || doc.shortDescription || undefined,
    })
  }

  return [overview, ...items]
}

const ABOUT_MENU: MegaMenuItem[] = [
  {
    label: 'About XELARVIS',
    href: '/about',
    description: 'Who we are, how we think, and how we work with clients.',
  },
  ...ABOUT_MEGA,
]

/** CMS nav is used only when it matches Mainplan top nav (no stale Company / Technologies top-level). */
function isMainplanAlignedNav(
  links: { label: string; href: string; mega?: string | null }[],
): boolean {
  if (links.length === 0 || links.length > 9) return false
  const megas = new Set(links.map((l) => l.mega).filter(Boolean))
  const labels = links.map((l) => l.label.trim().toLowerCase())
  const hasResearch = megas.has('research')
  const hasAbout = megas.has('about') || labels.includes('about')
  const hasCapabilities =
    megas.has('services') || labels.includes('services') || labels.includes('capabilities')
  const hasSolutions = megas.has('solutions') || labels.includes('solutions')
  const hasStaleCompany = labels.includes('company')
  const hasTechnologiesTop = labels.includes('technologies')
  const hasApproachTop = labels.includes('approach')
  return (
    hasResearch &&
    hasAbout &&
    hasCapabilities &&
    hasSolutions &&
    !hasStaleCompany &&
    !hasTechnologiesTop &&
    !hasApproachTop
  )
}

export async function SiteHeader() {
  // depth: 0 keeps mega-menu payloads small — labels/slugs/summaries live on the docs themselves.
  const [navigation, solutions, services, industries, announcementGlobal] = await Promise.all([
    getGlobal<NavigationGlobal>('navigation'),
    listPublished<CmsNavDoc>('solutions', { limit: 9, sort: 'order', depth: 0 }),
    listPublished<CmsNavDoc>('services', { limit: 8, sort: 'order', depth: 0 }),
    listPublished<CmsNavDoc & { tier?: string | null }>('industries', {
      limit: 12,
      sort: 'order',
      depth: 0,
    }),
    getGlobal<AnnouncementBarGlobal>('announcement-bar'),
  ])

  const announcementMessage = announcementGlobal?.message?.trim()
  const announcementLive =
    announcementGlobal?.enabled &&
    announcementMessage &&
    (!announcementGlobal.expiresAt || new Date(announcementGlobal.expiresAt).getTime() > Date.now())
  const announcement = announcementLive
    ? {
        message: announcementMessage,
        ctaLabel: announcementGlobal.ctaLabel,
        ctaLink: announcementGlobal.ctaLink,
      }
    : null

  const cmsLinks = navigation?.primaryLinks ?? []
  const links = isMainplanAlignedNav(cmsLinks) ? cmsLinks : DEFAULT_NAV.primaryLinks
  const ctaLabel = navigation?.cta?.label || navigation?.ctaLabel || DEFAULT_NAV.ctaLabel
  const ctaHref = navigation?.cta?.href || navigation?.ctaHref || DEFAULT_NAV.ctaHref

  const industryMegaSource = (industries.length ? industries : FALLBACK_INDUSTRIES).filter((i) => {
    const tier = 'tier' in i && i.tier ? String(i.tier) : '3'
    return tier === '1' || tier === '2'
  })

  const megaMenus: Record<string, MegaMenuItem[]> = {
    about: ABOUT_MENU,
    company: ABOUT_MENU,
    research: RESEARCH_MEGA,
    solutions: toMegaItems(
      mergePublishedSolutions(
        solutions
          .filter((s): s is CmsNavDoc & { slug: string } => Boolean(s.slug))
          .map((s) => ({
            id: s.slug,
            slug: s.slug,
            title: s.title || s.name || s.slug,
            summary: s.summary || s.shortDescription || '',
          })),
      ),
      '/solutions',
      {
        label: 'All solutions',
        href: '/solutions',
        description: 'Browse solution catalog.',
      },
    ).concat({
      label: 'AI readiness assessment',
      href: '/ai-readiness',
      description: 'Free 2-minute maturity score with next steps.',
    }),
    services: toMegaItems(
      mergePublishedServices(
        services
          .filter((s): s is CmsNavDoc & { slug: string } => Boolean(s.slug))
          .map((s) => ({
            id: s.slug,
            slug: s.slug,
            title: s.title || s.name || s.slug,
            summary: s.summary || s.shortDescription || '',
          })),
      ),
      '/services',
      {
        label: 'All capabilities',
        href: '/services',
        description:
          'Five practice areas — AI, Data Science, IT Consulting, Data Engineering, Healthcare.',
      },
    ),
    industries: toMegaItems(industryMegaSource, '/industries', {
      label: 'All industries',
      href: '/industries',
      description: 'Sector experience.',
    }),
    insights: INSIGHTS_MEGA,
  }

  return (
    <SiteHeaderClient
      links={links}
      ctaLabel={ctaLabel}
      ctaHref={ctaHref}
      brandName={BRAND.name}
      megaMenus={megaMenus}
      announcement={announcement}
    />
  )
}

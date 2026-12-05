import { Suspense } from 'react'
import { ExternalLink } from 'lucide-react'

import { BookCallButton } from '@/components/booking/BookCallButton'
import { ContactCardVisual } from '@/components/contact/ContactCardVisual'
import { ContactForm } from '@/components/forms/ContactForm'
import { Container } from '@/components/layout/Container'
import { PageHero } from '@/components/layout/PageHero'
import { Section } from '@/components/layout/Section'
import { getGlobal } from '@/lib/cms'
import { FALLBACK_CONTACT } from '@/lib/fallback-data'
import { buildMetadata, SOCIAL_PROFILES } from '@/lib/seo'
import { CONTACT_INTENTS } from '@/lib/site-ia'

export const revalidate = 60

type OfficeGlobal = {
  locations?: {
    name: string
    address: string
    city: string
    country: string
    hours?: string | null
  }[]
}

type ContactGlobal = {
  email?: string | null
  phone?: string | null
  whatsapp?: string | null
  hours?: string | null
  mapEmbedUrl?: string | null
  mapEmbed?: string | null
}

type SocialGlobal = {
  linkedin?: string | null
  instagram?: string | null
  facebook?: string | null
  youtube?: string | null
  twitter?: string | null
  github?: string | null
}

export const metadata = buildMetadata({
  title: 'Contact Us',
  description:
    "Let's solve your next data, AI or technology challenge. Talk with XELARVIS about Artificial Intelligence, Data Science, IT Consulting, data platforms or Healthcare specialty programs.",
  path: '/contact',
})

function extractIframeSrc(html: string | null | undefined): string | null {
  if (!html) return null
  const match = html.match(/src=["']([^"']+)["']/i)
  return match?.[1] ?? null
}

function BookingCard() {
  if (!process.env.NEXT_PUBLIC_CALCOM_LINK) return null
  return (
    <div className="flex min-h-[18rem] flex-col overflow-hidden rounded-[28px] border border-[color:var(--glass-border-soft)] bg-[color:var(--card-bg)] p-6 shadow-[var(--shadow-medium)] backdrop-blur-xl">
      <h2 className="text-lg font-semibold">Prefer to talk?</h2>
      <p className="text-secondary mt-2 text-sm">
        Book a 30-minute discovery call with our team at a time that suits you.
      </p>
      <BookCallButton variant="primary" className="mt-4 w-full rounded-full sm:w-auto" />
      <ContactCardVisual variant="call" className="-mx-2 mt-6 -mb-2" />
    </div>
  )
}

export default async function ContactPage() {
  const [offices, contact, social] = await Promise.all([
    getGlobal<OfficeGlobal>('office-locations'),
    getGlobal<ContactGlobal>('contact-details'),
    getGlobal<SocialGlobal>('social-media'),
  ])

  const locations = offices?.locations ?? []
  const details = {
    ...contact,
    email: contact?.email || FALLBACK_CONTACT.email,
    phone: contact?.phone || FALLBACK_CONTACT.phone,
  }
  const mapSrc = details.mapEmbedUrl || extractIframeSrc(details.mapEmbed)

  const socialLinks = [
    {
      label: 'LinkedIn',
      href:
        social?.linkedin ||
        SOCIAL_PROFILES.find((url) => url.includes('linkedin.com')) ||
        'https://www.linkedin.com/company/xelarvis',
    },
    {
      label: 'X / Twitter',
      href:
        social?.twitter ||
        SOCIAL_PROFILES.find((url) => url.includes('x.com')) ||
        'https://x.com/xelarvis_ai',
    },
    { label: 'Instagram', href: social?.instagram },
    { label: 'Facebook', href: social?.facebook },
    { label: 'YouTube', href: social?.youtube },
    { label: 'GitHub', href: social?.github },
  ].filter((item): item is { label: string; href: string } => Boolean(item.href))

  return (
    <>
      <PageHero
        brand="Xelarvis"
        eyebrow="Contact"
        title="Let's solve your next data, AI or technology challenge."
        subtitle="Tell us about your challenge across AI, data science, IT consulting, digital transformation, data engineering, healthcare specialty work, research or partnership."
        size="compact"
      />
      <Section>
        <Container className="space-y-10 lg:space-y-12">
          {/* Form full width — no sticky sidebar creating empty column space */}
          <Suspense
            fallback={
              <div className="h-64 animate-pulse rounded-[28px] border border-[color:var(--glass-border-soft)] bg-[color:var(--card-bg)]" />
            }
          >
            <div className="rounded-[32px] border border-[color:var(--glass-border-soft)] bg-[color:var(--card-bg)] p-6 shadow-[var(--shadow-floating)] backdrop-blur-2xl sm:p-8 lg:p-10">
              <ContactForm />
            </div>
          </Suspense>

          {/* Three columns: short cards stack beside enquiry — no stretched empty panes */}
          <div className="grid gap-6 lg:grid-cols-3 lg:items-start">
            <div className="flex flex-col gap-6">
              <BookingCard />
              {locations.length > 0 ? (
                <div className="rounded-[28px] border border-[color:var(--glass-border-soft)] bg-[color:var(--card-bg)] p-6 shadow-[var(--shadow-medium)] backdrop-blur-xl">
                  <h2 className="text-lg font-semibold">Offices</h2>
                  <ul className="mt-4 space-y-6">
                    {locations.map((office) => (
                      <li key={office.name} className="text-secondary text-sm">
                        <p className="text-primary font-semibold">{office.name}</p>
                        {office.address &&
                        office.address !== office.country &&
                        office.address !== office.city ? (
                          <p className="mt-1 whitespace-pre-line">{office.address}</p>
                        ) : null}
                        <p>
                          {office.address?.includes(office.city)
                            ? office.country
                            : `${office.city}, ${office.country}`}
                        </p>
                        {office.hours ? <p className="text-muted mt-1">{office.hours}</p> : null}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>

            <div className="rounded-[28px] border border-[color:var(--glass-border-soft)] bg-[color:var(--card-bg)] p-6 shadow-[var(--shadow-medium)] backdrop-blur-xl lg:min-h-full">
              <h2 className="text-lg font-semibold">Enquiry types</h2>
              <ul className="mt-4 space-y-3">
                {CONTACT_INTENTS.map((item) => (
                  <li key={item.value}>
                    <a
                      href={`/contact?intent=${item.value}`}
                      className="text-secondary hover:text-accent block rounded-xl px-2 py-1.5 text-sm transition-colors hover:bg-[color:var(--color-hover)]"
                    >
                      <span className="text-primary font-medium">{item.label}</span>
                      <span className="text-muted mt-0.5 block text-xs">{item.description}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-col gap-6">
              <div className="flex min-h-[16rem] flex-col overflow-hidden rounded-[28px] border border-[color:var(--glass-border-soft)] bg-[color:var(--card-bg)] p-6 shadow-[var(--shadow-medium)] backdrop-blur-xl">
                <h2 className="text-lg font-semibold">Direct</h2>
                <ul className="text-secondary mt-4 space-y-2 text-sm">
                  {details.email ? (
                    <li>
                      <a href={`mailto:${details.email}`} className="hover:text-accent">
                        {details.email}
                      </a>
                    </li>
                  ) : null}
                  {details.phone ? (
                    <li>
                      <a
                        href={`tel:${details.phone.replace(/[^\d+]/g, '')}`}
                        className="hover:text-accent"
                      >
                        {details.phone}
                      </a>
                    </li>
                  ) : null}
                  {details.whatsapp ? (
                    <li>
                      <a
                        href={
                          details.whatsapp.startsWith('http')
                            ? details.whatsapp
                            : `https://wa.me/${details.whatsapp}`
                        }
                        className="hover:text-accent"
                      >
                        WhatsApp
                      </a>
                    </li>
                  ) : null}
                  {details.hours ? <li className="text-muted">{details.hours}</li> : null}
                </ul>
                <ContactCardVisual variant="signal" className="-mx-2 mt-6 -mb-2" />
              </div>
              {socialLinks.length > 0 ? (
                <div className="flex min-h-[14rem] flex-col overflow-hidden rounded-[28px] border border-[color:var(--glass-border-soft)] bg-[color:var(--card-bg)] p-6 shadow-[var(--shadow-medium)] backdrop-blur-xl">
                  <h2 className="text-lg font-semibold">Social</h2>
                  <ul className="mt-4 space-y-2 text-sm">
                    {socialLinks.map((link) => (
                      <li key={link.label}>
                        <a
                          href={link.href}
                          target="_blank"
                          rel="noreferrer"
                          className="text-secondary hover:text-accent inline-flex items-center gap-1.5 transition-colors"
                        >
                          {link.label}
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden />
                        </a>
                      </li>
                    ))}
                  </ul>
                  <ContactCardVisual variant="network" className="-mx-2 mt-6 -mb-2" />
                </div>
              ) : null}
            </div>
          </div>
        </Container>
      </Section>
      {mapSrc ? (
        <Section surface>
          <Container>
            <h2 className="mb-6 text-lg font-semibold">Location</h2>
            <div className="overflow-hidden rounded-[28px] border border-[color:var(--glass-border-soft)] shadow-[var(--shadow-medium)]">
              <iframe
                title="Office location map"
                src={mapSrc}
                className="h-80 w-full border-0 md:h-[28rem]"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            </div>
          </Container>
        </Section>
      ) : null}
    </>
  )
}

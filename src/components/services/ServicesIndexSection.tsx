'use client'

import Link from '@/components/ui/link'
import { m as motion, useReducedMotion } from 'framer-motion'
import {
  ArrowUpRight,
  BarChart3,
  Briefcase,
  Cloud,
  HeartPulse,
  Layers,
  Sparkles,
  type LucideIcon,
} from 'lucide-react'

import { Container } from '@/components/layout/Container'
import { cn } from '@/lib/utils'

type ServiceItem = {
  id: string
  title: string
  slug: string
  summary: string
  icon?: string | null
}

type ServicesIndexSectionProps = {
  services: readonly ServiceItem[]
}

const EASE = [0.22, 1, 0.36, 1] as const

const ICONS_BY_SLUG: Record<string, LucideIcon> = {
  'artificial-intelligence-ai-research': Sparkles,
  'data-science-advanced-analytics': BarChart3,
  'it-consulting-digital-transformation': Briefcase,
  'clinical-data-science-healthcare-ai': HeartPulse,
  'data-engineering-cloud-solutions': Cloud,
}

const ICONS_BY_NAME: Record<string, LucideIcon> = {
  Sparkles,
  BarChart3,
  Briefcase,
  HeartPulse,
  Cloud,
  Layers,
}

function iconFor(service: ServiceItem): LucideIcon {
  if (service.icon && ICONS_BY_NAME[service.icon]) return ICONS_BY_NAME[service.icon]
  return ICONS_BY_SLUG[service.slug] ?? Layers
}

export function ServicesIndexSection({ services }: ServicesIndexSectionProps) {
  const reduce = useReducedMotion()
  const items = [...services]

  return (
    <section
      id="services-catalog"
      className="relative overflow-hidden bg-[color:var(--color-background)] py-16 sm:py-20 lg:py-16"
      aria-label="Core services"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_45%_at_100%_0%,rgba(6,182,212,0.1),transparent_55%),radial-gradient(ellipse_50%_40%_at_0%_100%,rgba(13,148,136,0.1),transparent_50%)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage:
            'linear-gradient(var(--grid-line) 1px, transparent 1px), linear-gradient(90deg, var(--grid-line) 1px, transparent 1px)',
          backgroundSize: '56px 56px',
          maskImage: 'radial-gradient(ellipse 70% 55% at 50% 30%, black, transparent)',
        }}
      />

      <Container className="relative z-10">
        <div className="mb-10 flex flex-col gap-3 sm:mb-12 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <motion.p
              className="text-[11px] font-bold tracking-[0.22em] text-[color:var(--color-accent)] uppercase"
              initial={reduce ? false : { opacity: 0, y: 10 }}
              data-reveal
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, ease: EASE }}
            >
              Capabilities
            </motion.p>
            <motion.h2
              className="font-display mt-3 max-w-xl text-[clamp(1.75rem,3.5vw,2.375rem)] leading-[1.08] font-bold tracking-[-0.04em] text-[color:var(--color-primary)]"
              initial={reduce ? false : { opacity: 0, y: 16 }}
              data-reveal
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.05, ease: EASE }}
            >
              Built for production
            </motion.h2>
          </div>
          <motion.p
            className="max-w-sm text-sm leading-relaxed text-[color:var(--color-secondary)] sm:text-right"
            initial={reduce ? false : { opacity: 0, y: 12 }}
            data-reveal
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45, delay: 0.1, ease: EASE }}
          >
            {items.length} practice areas spanning AI, data science, IT consulting, and cloud
            delivery.
          </motion.p>
        </div>

        <ul className="grid gap-3 sm:gap-4">
          {items.map((service, index) => {
            const Icon = iconFor(service)

            return (
              <motion.li
                key={service.id}
                initial={reduce ? false : { opacity: 0, y: 20 }}
                data-reveal
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-4% 0px' }}
                transition={{ duration: 0.45, delay: index * 0.04, ease: EASE }}
              >
                <Link
                  href={`/services/${service.slug}`}
                  className={cn(
                    'group relative flex flex-col gap-4 overflow-hidden rounded-[22px] border border-[color:var(--glass-border)]',
                    'bg-[color:var(--glass-bg)] p-5 shadow-[var(--shadow-light)] backdrop-blur-xl',
                    'sm:flex-row sm:items-center sm:justify-between sm:gap-8 sm:p-6 lg:p-7',
                    'transition-[transform,border-color,box-shadow,background] duration-300',
                    'hover:-translate-y-0.5 hover:border-[color:var(--color-accent)] hover:bg-[color:var(--glass-bg-strong)] hover:shadow-[var(--shadow-hover)]',
                  )}
                >
                  <div
                    aria-hidden
                    className="pointer-events-none absolute -top-16 -right-12 h-36 w-36 rounded-full opacity-0 blur-2xl transition-opacity duration-300 group-hover:opacity-100"
                    style={{
                      background: 'radial-gradient(circle, rgba(13,148,136,0.3), transparent 70%)',
                    }}
                  />

                  <div className="relative flex min-w-0 items-start gap-4 sm:items-center">
                    <span className="font-display hidden w-10 shrink-0 text-sm font-bold tracking-[0.14em] text-[color:var(--color-accent)] sm:block">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border border-[color:var(--glass-border)] bg-[color:var(--glass-bg-strong)] text-[color:var(--color-accent)] shadow-[var(--shadow-light)] transition-colors group-hover:border-[color:var(--color-accent)]/40 group-hover:bg-teal-500/15">
                      <Icon className="h-[1.125rem] w-[1.125rem]" strokeWidth={1.75} />
                    </span>
                    <div className="min-w-0">
                      <span className="font-display text-[10px] font-bold tracking-[0.16em] text-[color:var(--color-muted)] uppercase sm:hidden">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <h3 className="font-display mt-1 text-xl font-semibold tracking-tight text-[color:var(--color-primary)] transition-colors group-hover:text-[color:var(--color-accent)] sm:mt-0 sm:text-2xl">
                        {service.title}
                      </h3>
                    </div>
                  </div>

                  <div className="relative flex items-end justify-between gap-4 sm:max-w-md sm:items-center sm:justify-end lg:max-w-lg">
                    <p className="text-sm leading-relaxed text-[color:var(--color-secondary)] sm:text-right">
                      {service.summary}
                    </p>
                    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[color:var(--glass-border)] text-[color:var(--color-accent)] transition-all group-hover:border-[color:var(--color-accent)] group-hover:bg-[color:var(--color-accent)] group-hover:text-[color:var(--color-on-accent)]">
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </div>
                </Link>
              </motion.li>
            )
          })}
        </ul>
      </Container>
    </section>
  )
}

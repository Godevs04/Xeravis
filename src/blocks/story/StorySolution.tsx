'use client'

import Link from '@/components/ui/link'
import { m as motion, useReducedMotion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'

import { Container } from '@/components/layout/Container'

export type SolutionChapter = { title: string; body: string; href?: string }

type StorySolutionProps = {
  eyebrow?: string | null
  heading: string
  chapters?: SolutionChapter[] | null
  viewAllHref?: string
}

const FALLBACK: SolutionChapter[] = [
  {
    title: 'Intelligence that ships',
    body: 'We design AI and analytics systems that survive audits, scale in production, and move real enterprise decisions.',
  },
  {
    title: 'Research-driven engineering',
    body: 'Evaluation, governance, and regulated workflows sit beside modern cloud and LLM stacks — not as afterthoughts. Healthcare is a specialty practice.',
  },
  {
    title: 'One narrative, many surfaces',
    body: 'From research lab to delivery cockpit, every capability connects to an outcome your teams can track.',
  },
]

export function StorySolution({
  eyebrow = 'The solution',
  heading,
  chapters,
  viewAllHref,
}: StorySolutionProps) {
  const reduce = useReducedMotion()
  const items = chapters?.length ? chapters : FALLBACK

  return (
    <section className="surface-navy relative overflow-hidden bg-[color:var(--hero-bg)] text-[color:var(--hero-text)]">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_0%_0%,rgba(13,148,136,0.16),transparent_60%),radial-gradient(ellipse_50%_40%_at_100%_100%,rgba(6,182,212,0.1),transparent_55%)]"
      />

      <Container className="relative grid gap-10 py-16 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16 lg:py-20">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <p className="text-[11px] font-bold tracking-[0.2em] text-teal-300 uppercase">
            {eyebrow}
          </p>
          <h2 className="font-display mt-4 text-[clamp(1.75rem,3vw,2.5rem)] leading-[1.1] font-bold tracking-[-0.03em] text-balance">
            {heading}
          </h2>
          {viewAllHref ? (
            <Link
              href={viewAllHref}
              className="mt-6 inline-flex items-center gap-2 rounded-full border border-teal-400/40 bg-teal-400/10 px-4 py-2 text-sm font-semibold text-teal-200 transition-colors hover:bg-teal-400/20 hover:text-white"
            >
              All services
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          ) : null}
        </div>

        <ol className="divide-y divide-white/10 border-y border-white/10">
          {items.map((chapter, index) => {
            const content = (
              <>
                <span className="font-display pt-1 text-sm tracking-[0.16em] text-cyan-300/70 tabular-nums">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span className="min-w-0">
                  <span className="font-display block text-lg font-semibold tracking-[-0.02em] transition-colors group-hover:text-teal-300 sm:text-xl">
                    {chapter.title}
                  </span>
                  <span className="mt-1.5 block text-sm leading-relaxed text-slate-300">
                    {chapter.body}
                  </span>
                </span>
                {chapter.href ? (
                  <ArrowRight
                    className="mt-1.5 h-5 w-5 text-slate-500 transition-[transform,color] group-hover:translate-x-1 group-hover:text-teal-300"
                    aria-hidden
                  />
                ) : (
                  <span aria-hidden />
                )}
              </>
            )
            const row =
              'group grid grid-cols-[2.5rem_minmax(0,1fr)_1.25rem] items-start gap-4 py-5 sm:gap-5 sm:py-6'
            return (
              <motion.li
                key={chapter.title}
                initial={reduce ? false : { opacity: 0, y: 16 }}
                data-reveal
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.45, delay: index * 0.04, ease: [0.22, 1, 0.36, 1] }}
              >
                {chapter.href ? (
                  <Link
                    href={chapter.href}
                    aria-label={`Explore ${chapter.title}`}
                    className={`${row} -mx-3 rounded-xl px-3 transition-colors hover:bg-white/[0.04]`}
                  >
                    {content}
                  </Link>
                ) : (
                  <div className={row}>{content}</div>
                )}
              </motion.li>
            )
          })}
        </ol>
      </Container>
    </section>
  )
}

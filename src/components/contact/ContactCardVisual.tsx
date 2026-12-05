'use client'

import { m as motion, useReducedMotion } from 'framer-motion'

import { RICH_MOTION_QUERY, useMediaQuery } from '@/hooks/useMediaQuery'

type Variant = 'call' | 'signal' | 'network'

type ContactCardVisualProps = {
  variant: Variant
  className?: string
}

/**
 * Lightweight brand motifs for contact support cards.
 * SVG + motion only — no Lottie dependency.
 */
export function ContactCardVisual({ variant, className = '' }: ContactCardVisualProps) {
  const reduce = useReducedMotion()
  const rich = useMediaQuery(RICH_MOTION_QUERY)
  const animate = !reduce && rich

  return (
    <div
      aria-hidden
      className={`pointer-events-none relative mt-auto min-h-[8.5rem] overflow-hidden rounded-2xl ${className}`}
    >
      <div className="absolute inset-0 bg-gradient-to-br from-teal-500/[0.07] via-transparent to-cyan-400/[0.1]" />
      {variant === 'call' ? <CallMotif animate={animate} /> : null}
      {variant === 'signal' ? <SignalMotif animate={animate} /> : null}
      {variant === 'network' ? <NetworkMotif animate={animate} /> : null}
    </div>
  )
}

function CallMotif({ animate }: { animate: boolean }) {
  return (
    <svg viewBox="0 0 280 140" className="absolute inset-0 h-full w-full" fill="none">
      <defs>
        <linearGradient id="contact-call-stroke" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="rgb(20 184 166)" stopOpacity="0.55" />
          <stop offset="100%" stopColor="rgb(34 211 238)" stopOpacity="0.35" />
        </linearGradient>
      </defs>
      {[36, 58, 80].map((r, i) => (
        <motion.circle
          key={r}
          cx="210"
          cy="70"
          r={r}
          stroke="url(#contact-call-stroke)"
          strokeWidth="1.25"
          initial={false}
          animate={
            animate
              ? { opacity: [0.15, 0.45, 0.15], scale: [0.92, 1.04, 0.92] }
              : { opacity: 0.28, scale: 1 }
          }
          transition={
            animate
              ? { duration: 4.2 + i * 0.55, repeat: Infinity, ease: 'easeInOut', delay: i * 0.35 }
              : undefined
          }
          style={{ transformOrigin: '210px 70px' }}
        />
      ))}
      <motion.circle
        cx="210"
        cy="70"
        r="10"
        fill="rgb(13 148 136)"
        fillOpacity="0.85"
        animate={animate ? { scale: [1, 1.12, 1] } : undefined}
        transition={animate ? { duration: 2.4, repeat: Infinity, ease: 'easeInOut' } : undefined}
        style={{ transformOrigin: '210px 70px' }}
      />
      <path
        d="M40 96c18-28 42-42 72-42 22 0 40 8 54 22"
        stroke="url(#contact-call-stroke)"
        strokeWidth="1.5"
        strokeLinecap="round"
        opacity="0.5"
      />
      <circle cx="40" cy="96" r="3.5" fill="rgb(20 184 166)" fillOpacity="0.7" />
      <circle cx="166" cy="76" r="3" fill="rgb(34 211 238)" fillOpacity="0.65" />
    </svg>
  )
}

function SignalMotif({ animate }: { animate: boolean }) {
  const bars = [28, 46, 34, 62, 40, 72, 48, 58, 36, 66]
  return (
    <svg viewBox="0 0 280 140" className="absolute inset-0 h-full w-full" fill="none">
      <defs>
        <linearGradient id="contact-signal-fill" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor="rgb(13 148 136)" stopOpacity="0.15" />
          <stop offset="100%" stopColor="rgb(34 211 238)" stopOpacity="0.55" />
        </linearGradient>
      </defs>
      {bars.map((h, i) => {
        const x = 28 + i * 24
        const y = 110 - h
        return (
          <motion.rect
            key={i}
            x={x}
            width="12"
            rx="4"
            fill="url(#contact-signal-fill)"
            initial={false}
            animate={
              animate
                ? { height: [h * 0.55, h, h * 0.7, h], y: [110 - h * 0.55, y, 110 - h * 0.7, y] }
                : { height: h, y }
            }
            transition={
              animate
                ? {
                    duration: 2.8 + (i % 3) * 0.35,
                    repeat: Infinity,
                    ease: 'easeInOut',
                    delay: i * 0.12,
                  }
                : undefined
            }
          />
        )
      })}
      <motion.path
        d="M24 48c36 18 72-22 108 6s72-18 124 10"
        stroke="rgb(34 211 238)"
        strokeOpacity="0.35"
        strokeWidth="1.5"
        strokeLinecap="round"
        animate={animate ? { pathLength: [0.2, 1, 0.2], opacity: [0.2, 0.55, 0.2] } : undefined}
        transition={animate ? { duration: 5, repeat: Infinity, ease: 'easeInOut' } : undefined}
      />
    </svg>
  )
}

function NetworkMotif({ animate }: { animate: boolean }) {
  const nodes = [
    { x: 48, y: 88 },
    { x: 108, y: 42 },
    { x: 168, y: 78 },
    { x: 228, y: 36 },
    { x: 246, y: 98 },
    { x: 132, y: 108 },
  ]
  const edges: [number, number][] = [
    [0, 1],
    [1, 2],
    [2, 3],
    [2, 4],
    [0, 5],
    [5, 2],
    [1, 5],
  ]

  return (
    <svg viewBox="0 0 280 140" className="absolute inset-0 h-full w-full" fill="none">
      <defs>
        <linearGradient id="contact-net-stroke" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="rgb(20 184 166)" stopOpacity="0.45" />
          <stop offset="100%" stopColor="rgb(34 211 238)" stopOpacity="0.3" />
        </linearGradient>
      </defs>
      {edges.map(([a, b], i) => (
        <motion.line
          key={`${a}-${b}`}
          x1={nodes[a].x}
          y1={nodes[a].y}
          x2={nodes[b].x}
          y2={nodes[b].y}
          stroke="url(#contact-net-stroke)"
          strokeWidth="1.25"
          animate={animate ? { opacity: [0.2, 0.55, 0.2] } : { opacity: 0.35 }}
          transition={
            animate
              ? { duration: 3.6, repeat: Infinity, ease: 'easeInOut', delay: i * 0.25 }
              : undefined
          }
        />
      ))}
      {nodes.map((node, i) => (
        <motion.circle
          key={`${node.x}-${node.y}`}
          cx={node.x}
          cy={node.y}
          r={i === 2 ? 5.5 : 3.5}
          fill={i === 2 ? 'rgb(13 148 136)' : 'rgb(34 211 238)'}
          fillOpacity={i === 2 ? 0.9 : 0.65}
          animate={animate ? { scale: [1, 1.25, 1] } : undefined}
          transition={
            animate
              ? { duration: 2.6 + i * 0.2, repeat: Infinity, ease: 'easeInOut', delay: i * 0.18 }
              : undefined
          }
          style={{ transformOrigin: `${node.x}px ${node.y}px` }}
        />
      ))}
    </svg>
  )
}

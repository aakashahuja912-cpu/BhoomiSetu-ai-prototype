'use client'

import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type Variants,
} from 'framer-motion'
import { ArrowRight, Sprout } from 'lucide-react'
import Link from 'next/link'
import { Fragment, type CSSProperties, type PointerEvent as ReactPointerEvent } from 'react'

import { EASE } from '@/components/motion'

import { ContourField } from './contour-field'
import { type BridgeData, SetuBridge } from './setu-bridge'

const headline: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.055, delayChildren: 0.08 } },
}

const word: Variants = {
  hidden: { opacity: 0, y: 26 },
  show: { opacity: 1, y: 0, transition: { duration: 0.62, ease: EASE } },
}

// Fixed seed list so server and client markup match.
const PARTICLES = [
  { left: '4%', top: '58%', size: 4, delay: '0s', duration: '13s', drift: '14px', opacity: 0.45 },
  { left: '12%', top: '32%', size: 3, delay: '2.4s', duration: '16s', drift: '-12px', opacity: 0.35 },
  { left: '23%', top: '72%', size: 5, delay: '4.1s', duration: '15s', drift: '18px', opacity: 0.4 },
  { left: '38%', top: '18%', size: 3, delay: '1.2s', duration: '18s', drift: '8px', opacity: 0.3 },
  { left: '47%', top: '62%', size: 4, delay: '5.6s', duration: '12s', drift: '-16px', opacity: 0.4 },
  { left: '58%', top: '26%', size: 5, delay: '3.3s', duration: '17s', drift: '10px', opacity: 0.3 },
  { left: '71%', top: '70%', size: 3, delay: '0.9s', duration: '19s', drift: '-10px', opacity: 0.38 },
  { left: '82%', top: '34%', size: 4, delay: '4.8s', duration: '14s', drift: '12px', opacity: 0.32 },
  { left: '91%', top: '60%', size: 5, delay: '2s', duration: '16s', drift: '-14px', opacity: 0.4 },
  { left: '67%', top: '48%', size: 2, delay: '6.2s', duration: '13s', drift: '9px', opacity: 0.35 },
]

export function Hero({
  bridge,
  stats,
}: {
  bridge: BridgeData
  stats: { label: string; value: number }[]
}) {
  const reduceMotion = useReducedMotion()

  // Pointer-following parallax: motion values stay on the compositor.
  const pointerX = useMotionValue(0)
  const pointerY = useMotionValue(0)
  const spring = { stiffness: 60, damping: 18, mass: 0.6 }
  const smoothX = useSpring(pointerX, spring)
  const smoothY = useSpring(pointerY, spring)
  const visualX = useTransform(smoothX, [-0.5, 0.5], [-14, 14])
  const visualY = useTransform(smoothY, [-0.5, 0.5], [-10, 10])
  const fieldX = useTransform(smoothX, [-0.5, 0.5], [10, -10])
  const fieldY = useTransform(smoothY, [-0.5, 0.5], [6, -6])

  const handlePointerMove = (event: ReactPointerEvent<HTMLElement>) => {
    if (reduceMotion || event.pointerType !== 'mouse') return
    const bounds = event.currentTarget.getBoundingClientRect()
    pointerX.set((event.clientX - bounds.left) / bounds.width - 0.5)
    pointerY.set((event.clientY - bounds.top) / bounds.height - 0.5)
  }

  const resetPointer = () => {
    pointerX.set(0)
    pointerY.set(0)
  }

  return (
    <section
      onPointerMove={handlePointerMove}
      onPointerLeave={resetPointer}
      className="relative overflow-hidden"
    >
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
        <motion.div
          style={{ x: fieldX, y: fieldY }}
          className="absolute inset-x-0 top-0 h-[840px]"
        >
          <ContourField className="h-full w-full text-primary/[0.16] dark:text-primary/[0.13]" />
        </motion.div>
        <div className="absolute inset-x-0 top-0 h-[840px] bg-gradient-to-b from-background/10 via-background/50 to-background" />
        <div className="dot-grid absolute top-0 right-0 h-[420px] w-[420px] opacity-30 [mask-image:radial-gradient(circle_at_top_right,black,transparent_70%)]" />
        <div className="absolute inset-0 overflow-hidden">
          {PARTICLES.map((particle, index) => (
            <span
              key={index}
              className="hero-particle"
              style={
                {
                  left: particle.left,
                  top: particle.top,
                  width: particle.size,
                  height: particle.size,
                  '--p-delay': particle.delay,
                  '--p-duration': particle.duration,
                  '--p-drift': particle.drift,
                  '--p-opacity': particle.opacity,
                } as CSSProperties
              }
            />
          ))}
        </div>
      </div>

      <div className="shell grid gap-12 pt-10 pb-16 lg:grid-cols-[1.02fr_0.98fr] lg:items-center lg:gap-10 lg:pt-20 lg:pb-24">
        <div>
          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: EASE }}
            className="inline-flex items-center gap-2 rounded-full bg-primary-container px-3.5 py-1.5 text-xs font-semibold text-on-primary-container"
          >
            <Sprout className="size-3.5" aria-hidden="true" />
            Agricultural intelligence · Uttar Pradesh
          </motion.p>

          <motion.h1
            variants={headline}
            initial="hidden"
            animate="show"
            className="mt-5 font-display text-[2.75rem] leading-[1.04] font-bold tracking-[-0.035em] sm:text-[3.5rem] lg:text-[4.1rem]"
          >
            <span className="block">
              {['Every', 'harvest'].map((text) => (
                <Fragment key={text}>
                  <motion.span variants={word} className="inline-block">
                    {text}
                  </motion.span>{' '}
                </Fragment>
              ))}
            </span>
            <span className="block">
              {['deserves', 'a'].map((text) => (
                <Fragment key={text}>
                  <motion.span variants={word} className="inline-block">
                    {text}
                  </motion.span>{' '}
                </Fragment>
              ))}
              <motion.span variants={word} className="relative inline-block">
                <span className="bg-gradient-to-r from-primary via-teal to-chart-4 bg-clip-text text-transparent">
                  bridge
                </span>
                <svg
                  viewBox="0 0 200 14"
                  preserveAspectRatio="none"
                  className="absolute -bottom-1 left-0 h-3 w-full text-gold"
                  fill="none"
                  aria-hidden="true"
                >
                  <motion.path
                    d="M3 10 C50 2, 150 2, 197 9"
                    stroke="currentColor"
                    strokeWidth="4"
                    strokeLinecap="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.9, delay: 0.95, ease: EASE }}
                  />
                </svg>
              </motion.span>
              <motion.span variants={word} className="inline-block">
                .
              </motion.span>
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.42, ease: EASE }}
            className="mt-6 max-w-xl text-base leading-relaxed text-muted-foreground md:text-lg"
          >
            <span className="font-semibold text-foreground">Bhoomi Setu</span> turns soil, weather,
            leaf health, cold storage and mandi prices into one connected decision — so a farmer in
            Uttar Pradesh knows when to lift, where to store, and where to sell.
          </motion.p>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.5, ease: EASE }}
            className="mt-3 text-sm text-muted-foreground"
          >
            मिट्टी से मंडी तक — हर कदम पर एक साफ़ सलाह।
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: 'spring', stiffness: 260, damping: 22, delay: 0.56 }}
            className="mt-8 flex flex-wrap items-center gap-3"
          >
            <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }}>
              <Link
                href="/dashboard"
                className="inline-flex h-12 items-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-card transition-colors hover:bg-primary/90"
              >
                Open the decision deck
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </motion.div>
            <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }}>
              <Link
                href="#platform"
                className="inline-flex h-12 items-center gap-2 rounded-full border border-border bg-card px-6 text-sm font-semibold text-foreground transition-colors hover:bg-muted"
              >
                See how it thinks
              </Link>
            </motion.div>
          </motion.div>

          <motion.dl
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.68, ease: EASE }}
            className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-3 border-t border-border pt-5"
          >
            {stats.map((stat) => (
              <div key={stat.label} className="flex items-baseline gap-2">
                <dt className="sr-only">{stat.label}</dt>
                <dd className="num text-2xl font-bold text-primary">{stat.value}</dd>
                <span className="text-xs text-muted-foreground">{stat.label}</span>
              </div>
            ))}
          </motion.dl>
        </div>

        <div className="relative" style={{ perspective: 1200 }}>
          <motion.div
            initial={{ opacity: 0, y: 40, rotateX: 8, rotateY: -6 }}
            animate={{ opacity: 1, y: 0, rotateX: 0, rotateY: 0 }}
            transition={{ duration: 0.95, delay: 0.3, ease: EASE }}
            style={{ transformStyle: 'preserve-3d' }}
          >
            <motion.div style={{ x: visualX, y: visualY }}>
              <SetuBridge data={bridge} />
            </motion.div>
          </motion.div>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.9 }}
            className="mt-2 text-center text-[11px] text-muted-foreground"
          >
            Live engine output for a 1.15 ha potato holding in Uttar Pradesh — illustrative seed
            data.
          </motion.p>
        </div>
      </div>
    </section>
  )
}

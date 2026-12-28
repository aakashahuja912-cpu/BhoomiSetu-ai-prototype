'use client'

import { motion, type Variants } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import Link from 'next/link'

import { EASE } from '@/components/motion'

import { ContourField } from './contour-field'
import { type BridgeData, SetuBridge } from './setu-bridge'

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08, delayChildren: 0.08 } },
}

const item: Variants = {
  hidden: { opacity: 0, y: 26 },
  show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE } },
}

export function Hero({
  bridge,
  stats,
}: {
  bridge: BridgeData
  stats: { label: string; value: number }[]
}) {
  return (
    <section className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
        <ContourField className="absolute inset-x-0 top-0 h-[840px] w-full text-primary/[0.16] dark:text-primary/[0.13]" />
        <div className="absolute inset-x-0 top-0 h-[840px] bg-gradient-to-b from-background/10 via-background/50 to-background" />
        <div className="dot-grid absolute top-0 right-0 h-[420px] w-[420px] opacity-30 [mask-image:radial-gradient(circle_at_top_right,black,transparent_70%)]" />
      </div>

      <div className="shell grid gap-12 pt-10 pb-16 lg:grid-cols-[1.02fr_0.98fr] lg:items-center lg:gap-10 lg:pt-20 lg:pb-24">
        <motion.div variants={container} initial="hidden" animate="show">
          <motion.p variants={item} className="eyebrow flex items-center gap-2">
            <span className="h-px w-8 bg-gold" aria-hidden="true" />
            Agricultural intelligence · Uttar Pradesh
          </motion.p>

          <motion.h1
            variants={item}
            className="mt-5 font-display text-[2.85rem] leading-[0.98] font-semibold tracking-[-0.04em] sm:text-[3.6rem] lg:text-[4.2rem]"
          >
            Every harvest
            <br />
            deserves a{' '}
            <span className="relative inline-block">
              bridge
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
            </span>
            .
          </motion.h1>

          <motion.p
            variants={item}
            className="mt-6 max-w-xl text-base leading-relaxed text-muted-foreground md:text-lg"
          >
            <span className="font-semibold text-foreground">Bhoomi Setu</span> turns soil, weather,
            leaf health, cold storage and mandi prices into one connected decision — so a farmer in
            Agra knows when to lift, where to store, and where to sell.
          </motion.p>

          <motion.p variants={item} className="mt-3 text-sm text-muted-foreground">
            मिट्टी से मंडी तक — हर कदम पर एक साफ़ सलाह।
          </motion.p>

          <motion.div variants={item} className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href="/dashboard"
              className="inline-flex h-12 items-center gap-2 rounded-2xl bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
            >
              Open the decision deck
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <Link
              href="#platform"
              className="inline-flex h-12 items-center gap-2 rounded-2xl border border-border bg-card/70 px-5 text-sm font-semibold backdrop-blur transition-colors hover:bg-muted"
            >
              See how it thinks
            </Link>
          </motion.div>

          <motion.dl
            variants={item}
            className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-3 border-t border-border pt-5"
          >
            {stats.map((stat) => (
              <div key={stat.label} className="flex items-baseline gap-2">
                <dt className="sr-only">{stat.label}</dt>
                <dd className="num text-2xl font-semibold">{stat.value}</dd>
                <span className="text-xs text-muted-foreground">{stat.label}</span>
              </div>
            ))}
          </motion.dl>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.3, ease: EASE }}
          className="relative"
        >
          <SetuBridge data={bridge} />
          <p className="mt-2 text-center text-[11px] text-muted-foreground">
            Live engine output for a 1.15 ha potato holding in Agra — illustrative seed data.
          </p>
        </motion.div>
      </div>
    </section>
  )
}

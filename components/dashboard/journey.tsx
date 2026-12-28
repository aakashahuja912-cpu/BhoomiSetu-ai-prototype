'use client'

import { motion, type Variants } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import Link from 'next/link'

import { EASE } from '@/components/motion'
import type { TwinStage } from '@/lib/engines/twin'
import { cn } from '@/lib/utils'

const STATUS_META: Record<TwinStage['status'], { dot: string; ring: string; label: string }> = {
  ok: { dot: 'bg-risk-low', ring: 'border-risk-low/30', label: 'On track' },
  watch: { dot: 'bg-risk-mid', ring: 'border-risk-mid/40', label: 'Watch' },
  alert: { dot: 'bg-risk-high', ring: 'border-risk-high/40', label: 'Act now' },
}

const list: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07, delayChildren: 0.05 } },
}

const row: Variants = {
  hidden: { opacity: 0, x: -10 },
  show: { opacity: 1, x: 0, transition: { duration: 0.45, ease: EASE } },
}

export function TwinJourney({ stages }: { stages: TwinStage[] }) {
  return (
    <motion.ol
      variants={list}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.2 }}
      className="relative space-y-0.5"
    >
      <motion.span
        aria-hidden="true"
        initial={{ scaleY: 0 }}
        whileInView={{ scaleY: 1 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.9, ease: EASE }}
        className="absolute top-5 bottom-5 left-[17px] w-px origin-top bg-border"
      />
      {stages.map((stage, index) => {
        const meta = STATUS_META[stage.status]
        return (
          <motion.li key={stage.id} variants={row}>
            <Link
              href={stage.href}
              className="group relative flex gap-3 rounded-xl px-1 py-2.5 transition-colors hover:bg-muted/60"
            >
              <span
                className={cn(
                  'relative z-10 mt-0.5 grid size-9 shrink-0 place-items-center rounded-full border bg-card',
                  meta.ring,
                )}
              >
                {stage.status === 'alert' ? (
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 animate-ping rounded-full border border-risk-high/50 [animation-duration:2.4s] motion-reduce:hidden"
                  />
                ) : null}
                <span className={cn('size-2 rounded-full', meta.dot)} />
                <span className="sr-only">{meta.label}</span>
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center justify-between gap-3">
                  <span className="text-[10px] font-bold tracking-[0.14em] text-muted-foreground uppercase">
                    <span className="num">{String(index + 1).padStart(2, '0')}</span> · {stage.label}
                  </span>
                  <ArrowUpRight
                    className="size-3.5 shrink-0 text-muted-foreground/50 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary"
                    aria-hidden="true"
                  />
                </span>
                <span className="mt-0.5 block text-sm leading-snug font-semibold">
                  {stage.metric}
                </span>
                <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">
                  {stage.sub}
                </span>
              </span>
            </Link>
          </motion.li>
        )
      })}
    </motion.ol>
  )
}

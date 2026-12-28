'use client'

import { motion } from 'framer-motion'
import { ArrowDownRight, ArrowUpRight } from 'lucide-react'

import { CountUp, EASE } from '@/components/motion'
import { Badge } from '@/components/ui/kit'
import type { TwinMoney } from '@/lib/engines/twin'
import { inr, signedInr, signedPct } from '@/lib/format'
import { cn } from '@/lib/utils'

function MoneyRow({
  eyebrow,
  money,
  ratio,
  highlight,
  gain,
  gainPct,
  delay,
}: {
  eyebrow: string
  money: TwinMoney
  ratio: number
  highlight?: boolean
  gain?: number
  gainPct?: number
  delay: number
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, delay, ease: EASE }}
    >
      <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
        <div className="min-w-0">
          <p className="eyebrow">{eyebrow}</p>
          <p className="mt-1 text-sm font-medium text-muted-foreground">{money.label}</p>
        </div>
        <div className="text-right">
          <CountUp value={money.net} format={inr} className="text-2xl font-semibold md:text-[1.7rem]" />
          <p className="num text-[11px] text-muted-foreground">
            {Math.round(money.qtyQtl)} qtl · {inr(money.price)}/qtl
          </p>
        </div>
      </div>

      <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-muted">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${Math.max(4, ratio * 100)}%` }}
          transition={{ duration: 0.9, delay: delay + 0.1, ease: EASE }}
          className={cn(
            'h-full rounded-full',
            highlight ? 'bg-primary' : 'bg-muted-foreground/45',
          )}
        />
      </div>

      {highlight && typeof gain === 'number' && typeof gainPct === 'number' ? (
        <div className="mt-3">
          <Badge tone={gain >= 0 ? 'leaf' : 'clay'}>
            {gain >= 0 ? (
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
            ) : (
              <ArrowDownRight className="size-3.5" aria-hidden="true" />
            )}
            {signedInr(gain)} · {signedPct(gainPct)} estimated gain
          </Badge>
        </div>
      ) : null}

      <dl className="mt-4 space-y-1.5">
        {money.rows.map((row) => (
          <div
            key={row.label}
            className="flex items-baseline justify-between gap-4 text-xs"
          >
            <dt className="min-w-0 text-muted-foreground">
              <span className="font-medium text-foreground/80">{row.label}</span>
              <span className="hidden sm:inline"> · {row.note}</span>
            </dt>
            <dd
              className={cn(
                'num shrink-0 font-semibold',
                row.value >= 0 ? 'text-foreground' : 'text-risk-high',
              )}
            >
              {signedInr(row.value)}
            </dd>
          </div>
        ))}
      </dl>
    </motion.div>
  )
}

export function MoneyCompare({
  baseline,
  optimised,
  gain,
  gainPct,
}: {
  baseline: TwinMoney
  optimised: TwinMoney
  gain: number
  gainPct: number
}) {
  const max = Math.max(baseline.net, optimised.net, 1)
  return (
    <div className="space-y-6">
      <MoneyRow
        eyebrow="Without intelligence"
        money={baseline}
        ratio={baseline.net / max}
        delay={0.05}
      />
      <div className="hairline" />
      <MoneyRow
        eyebrow="With Bhoomi Setu"
        money={optimised}
        ratio={optimised.net / max}
        highlight
        gain={gain}
        gainPct={gainPct}
        delay={0.2}
      />
    </div>
  )
}

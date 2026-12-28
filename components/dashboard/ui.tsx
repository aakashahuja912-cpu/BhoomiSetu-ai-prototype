'use client'

import { motion } from 'framer-motion'
import { AlertTriangle, CheckCircle2, CircleAlert, Info } from 'lucide-react'
import type { ReactNode } from 'react'

import { CountUp, EASE } from '@/components/motion'
import { Badge, Meter, type Tone, healthTone, riskTone } from '@/components/ui/kit'
import type { AlertSeverity, RiskFactor } from '@/lib/engines/shared'
import type { ResilienceDimension } from '@/lib/engines/resilience'
import { clamp } from '@/lib/format'
import { cn } from '@/lib/utils'

export function PageHeader({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string
  title: string
  description?: string
  children?: ReactNode
}) {
  return (
    <header className="flex flex-col gap-5 border-b border-border pb-6 lg:flex-row lg:items-end lg:justify-between">
      <div className="max-w-2xl">
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="mt-2 text-[1.9rem] leading-[1.05] font-semibold md:text-[2.4rem]">
          {title}
        </h1>
        {description ? (
          <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-muted-foreground md:text-[15px]">
            {description}
          </p>
        ) : null}
      </div>
      {children ? <div className="flex flex-wrap items-end gap-3">{children}</div> : null}
    </header>
  )
}

const TONE_STROKE: Record<Tone, string> = {
  leaf: 'stroke-risk-low',
  gold: 'stroke-risk-mid',
  clay: 'stroke-risk-high',
  teal: 'stroke-teal',
  muted: 'stroke-muted-foreground',
}

export function ScoreRing({
  value,
  tone = 'leaf',
  size = 168,
  stroke = 11,
  children,
  label,
}: {
  /** 0–100 */
  value: number
  tone?: Tone
  size?: number
  stroke?: number
  children?: ReactNode
  label?: string
}) {
  const radius = (size - stroke) / 2 - 2
  const circumference = 2 * Math.PI * radius

  return (
    <div
      className="relative shrink-0"
      style={{ width: size, height: size }}
      role="img"
      aria-label={`${label ?? 'Score'}: ${Math.round(value)} out of 100`}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={stroke}
          className="stroke-muted"
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          className={TONE_STROKE[tone]}
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: circumference * (1 - clamp(value, 0, 100) / 100) }}
          transition={{ duration: 1.1, ease: EASE }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">{children}</div>
    </div>
  )
}

export function BigScore({
  value,
  size = 'md',
}: {
  value: number
  size?: 'sm' | 'md' | 'lg'
}) {
  const classes = {
    sm: 'text-2xl',
    md: 'text-4xl',
    lg: 'text-[2.75rem] leading-none',
  }[size]
  return (
    <div>
      <CountUp value={value} className={cn('font-semibold tracking-tight', classes)} />
      <span className="num text-xs text-muted-foreground">/100</span>
    </div>
  )
}

export function FactorBreakdown({
  factors,
  mode = 'risk',
}: {
  factors: RiskFactor[]
  /** risk: value is a risk driver; health: value is a 0–1 health score */
  mode?: 'risk' | 'health'
}) {
  return (
    <ul className="space-y-4">
      {factors.map((factor, index) => {
        const tone =
          mode === 'risk' ? riskTone(factor.value * 100) : healthTone(factor.value * 100)
        return (
          <li key={factor.key}>
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-sm font-semibold">{factor.label}</span>
              <span className="num text-sm font-semibold">
                {mode === 'risk'
                  ? `${factor.points.toFixed(0)} pts`
                  : `${Math.round(factor.value * 100)}/100`}
              </span>
            </div>
            <Meter value={factor.value * 100} tone={tone} delay={index * 0.07} className="mt-2" />
            <div className="mt-1.5 flex items-start justify-between gap-4">
              <p className="text-xs leading-relaxed text-muted-foreground">{factor.detail}</p>
              <span className="num shrink-0 text-[11px] text-muted-foreground/80">
                {Math.round(factor.weight * 100)}% weight
              </span>
            </div>
          </li>
        )
      })}
    </ul>
  )
}

export function DimensionBreakdown({ dimensions }: { dimensions: ResilienceDimension[] }) {
  return (
    <ul className="space-y-4">
      {dimensions.map((dimension, index) => (
        <li key={dimension.key}>
          <div className="flex items-baseline justify-between gap-3">
            <span className="text-sm font-semibold">{dimension.label}</span>
            <span className="num text-sm font-semibold">{dimension.score}/100</span>
          </div>
          <Meter
            value={dimension.score}
            tone={healthTone(dimension.score)}
            delay={index * 0.07}
            className="mt-2"
          />
          <div className="mt-1.5 flex items-start justify-between gap-4">
            <p className="text-xs leading-relaxed text-muted-foreground">{dimension.detail}</p>
            <span className="num shrink-0 text-[11px] text-muted-foreground/80">
              {Math.round(dimension.weight * 100)}% weight
            </span>
          </div>
        </li>
      ))}
    </ul>
  )
}

const SEVERITY_META: Record<
  AlertSeverity,
  { tone: Tone; icon: React.ComponentType<{ className?: string }>; label: string }
> = {
  warning: { tone: 'clay', icon: AlertTriangle, label: 'Warning' },
  watch: { tone: 'gold', icon: CircleAlert, label: 'Watch' },
  advisory: { tone: 'teal', icon: Info, label: 'Advisory' },
}

export function AlertList({
  alerts,
  emptyLabel = 'No active alerts for this profile.',
}: {
  alerts: { id: string; severity: AlertSeverity; title: string; detail: string }[]
  emptyLabel?: string
}) {
  if (alerts.length === 0) {
    return (
      <div className="flex items-center gap-2.5 rounded-xl border border-dashed border-border px-3.5 py-4 text-sm text-muted-foreground">
        <CheckCircle2 className="size-4 text-risk-low" aria-hidden="true" />
        {emptyLabel}
      </div>
    )
  }

  return (
    <ul className="space-y-3">
      {alerts.map((alert, index) => {
        const meta = SEVERITY_META[alert.severity]
        const Icon = meta.icon
        return (
          <motion.li
            key={alert.id}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.45, delay: index * 0.06, ease: EASE }}
            className="flex gap-3 rounded-xl border border-border bg-background/60 p-3.5"
          >
            <span
              className={cn(
                'mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg border',
                meta.tone === 'clay' && 'border-risk-high/25 bg-risk-high/10 text-risk-high',
                meta.tone === 'gold' && 'border-risk-mid/30 bg-risk-mid/12 text-risk-mid',
                meta.tone === 'teal' && 'border-teal/25 bg-teal/10 text-teal',
              )}
            >
              <Icon className="size-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-sm font-semibold">{alert.title}</p>
                <Badge tone={meta.tone}>{meta.label}</Badge>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{alert.detail}</p>
            </div>
          </motion.li>
        )
      })}
    </ul>
  )
}

export function StatTile({
  label,
  value,
  hint,
  tone = 'muted',
  icon: Icon,
  className,
}: {
  label: string
  value: ReactNode
  hint?: ReactNode
  tone?: Tone
  icon?: React.ComponentType<{ className?: string }>
  className?: string
}) {
  return (
    <div className={cn('rounded-2xl border border-border bg-card p-4 md:p-5', className)}>
      <div className="flex items-center justify-between gap-2">
        <p className="text-[11px] font-semibold tracking-[0.1em] text-muted-foreground uppercase">
          {label}
        </p>
        {Icon ? (
          <Icon
            className={cn(
              'size-4',
              tone === 'leaf' && 'text-risk-low',
              tone === 'gold' && 'text-risk-mid',
              tone === 'clay' && 'text-risk-high',
              tone === 'teal' && 'text-teal',
              tone === 'muted' && 'text-muted-foreground',
            )}
            aria-hidden="true"
          />
        ) : null}
      </div>
      <div className="num mt-2 text-2xl font-semibold tracking-tight md:text-[1.75rem]">
        {value}
      </div>
      {hint ? <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">{hint}</p> : null}
    </div>
  )
}

export function SeedBadge({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-2 rounded-full border border-border bg-card/70 px-3 py-1.5 text-[11px] font-semibold text-muted-foreground',
        className,
      )}
    >
      <span className="size-1.5 rounded-full bg-gold" aria-hidden="true" />
      Illustrative seed data
    </span>
  )
}

'use client'

import { motion } from 'framer-motion'
import { ChevronDown, Info } from 'lucide-react'
import type { ReactNode } from 'react'

import { clamp } from '@/lib/format'
import { cn } from '@/lib/utils'

export type Tone = 'leaf' | 'gold' | 'clay' | 'teal' | 'muted'

export const TONE_TEXT: Record<Tone, string> = {
  leaf: 'text-risk-low',
  gold: 'text-risk-mid',
  clay: 'text-risk-high',
  teal: 'text-teal',
  muted: 'text-muted-foreground',
}

export const TONE_BAR: Record<Tone, string> = {
  leaf: 'bg-risk-low',
  gold: 'bg-risk-mid',
  clay: 'bg-risk-high',
  teal: 'bg-teal',
  muted: 'bg-muted-foreground',
}

export const TONE_BADGE: Record<Tone, string> = {
  leaf: 'border-risk-low/25 bg-risk-low/10 text-risk-low',
  gold: 'border-risk-mid/30 bg-risk-mid/12 text-risk-mid',
  clay: 'border-risk-high/25 bg-risk-high/10 text-risk-high',
  teal: 'border-teal/25 bg-teal/10 text-teal',
  muted: 'border-border bg-muted text-muted-foreground',
}

/** tone for a 0–100 score where higher is better */
export function healthTone(score: number): Tone {
  if (score >= 70) return 'leaf'
  if (score >= 50) return 'gold'
  return 'clay'
}

/** tone for a 0–100 risk score where higher is worse */
export function riskTone(score: number): Tone {
  if (score < 45) return 'leaf'
  if (score < 65) return 'gold'
  return 'clay'
}

/** map an engine risk tone ("low" | "mid" | "high") onto a UI tone */
export function toneFromRisk(risk: 'low' | 'mid' | 'high'): Tone {
  if (risk === 'high') return 'clay'
  if (risk === 'mid') return 'gold'
  return 'leaf'
}

export function Card({
  className,
  children,
  ...rest
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'rounded-2xl border border-border bg-card text-card-foreground',
        'shadow-card transition-shadow duration-200 hover:shadow-raised',
        className,
      )}
      {...rest}
    >
      {children}
    </div>
  )
}

export function Badge({
  tone = 'muted',
  className,
  children,
}: {
  tone?: Tone
  className?: string
  children: ReactNode
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] leading-none font-semibold whitespace-nowrap',
        TONE_BADGE[tone],
        className,
      )}
    >
      {children}
    </span>
  )
}

export function Note({
  tone = 'muted',
  icon: Icon = Info,
  className,
  children,
}: {
  tone?: Tone
  icon?: React.ComponentType<{ className?: string }>
  className?: string
  children: ReactNode
}) {
  return (
    <div
      className={cn(
        'flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-xs leading-relaxed',
        TONE_BADGE[tone],
        className,
      )}
    >
      <Icon className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <div className="min-w-0">{children}</div>
    </div>
  )
}

interface SelectFieldProps {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  options: { value: string; label: string }[]
  className?: string
  hideLabel?: boolean
}

export function SelectField({
  id,
  label,
  value,
  onChange,
  options,
  className,
  hideLabel = false,
}: SelectFieldProps) {
  return (
    <div className={cn('min-w-0', className)}>
      <label
        htmlFor={id}
        className={cn(
          'mb-1.5 block text-[11px] font-semibold tracking-[0.12em] text-muted-foreground uppercase',
          hideLabel && 'sr-only',
        )}
      >
        {label}
      </label>
      <div className="relative">
        <select
          id={id}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="h-10 w-full appearance-none truncate rounded-xl border border-border bg-card pr-9 pl-3 text-sm font-medium text-foreground transition-colors hover:border-primary/40 focus:border-primary"
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDown
          className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
      </div>
    </div>
  )
}

interface RangeFieldProps {
  id: string
  label: string
  value: number
  min: number
  max: number
  step?: number
  onChange: (value: number) => void
  valueLabel?: string
  hint?: string
  disabled?: boolean
  className?: string
}

export function RangeField({
  id,
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
  valueLabel,
  hint,
  disabled,
  className,
}: RangeFieldProps) {
  const fill = ((value - min) / (max - min)) * 100
  return (
    <div className={cn('min-w-0', className)}>
      <div className="mb-2 flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-sm font-medium text-foreground">
          {label}
        </label>
        <span className="num text-sm font-semibold text-primary">{valueLabel ?? value}</span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(Number(event.target.value))}
        className="h-1.5 w-full cursor-pointer appearance-none rounded-full outline-none disabled:cursor-not-allowed disabled:opacity-50 [&::-webkit-slider-thumb]:size-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-card [&::-webkit-slider-thumb]:bg-primary [&::-webkit-slider-thumb]:shadow-sm [&::-moz-range-thumb]:size-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-card [&::-moz-range-thumb]:bg-primary"
        style={{
          background: `linear-gradient(to right, var(--primary) 0%, var(--primary) ${fill}%, var(--muted) ${fill}%, var(--muted) 100%)`,
        }}
      />
      {hint ? <p className="mt-1.5 text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  )
}

export function Switch({
  id,
  checked,
  onChange,
  label,
}: {
  id: string
  checked: boolean
  onChange: (checked: boolean) => void
  label: string
}) {
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cn(
        'relative h-6 w-10 shrink-0 rounded-full border transition-colors',
        checked ? 'border-primary bg-primary' : 'border-border bg-muted',
      )}
    >
      <motion.span
        layout
        transition={{ type: 'spring', stiffness: 520, damping: 36 }}
        className={cn(
          'absolute top-1/2 size-[18px] -translate-y-1/2 rounded-full bg-card shadow-sm',
          checked ? 'left-[calc(100%-20px)]' : 'left-[3px]',
        )}
      />
    </button>
  )
}

interface SegmentedProps<T extends string> {
  id: string
  value: T
  onChange: (value: T) => void
  options: { value: T; label: string }[]
  className?: string
  ariaLabel?: string
}

export function Segmented<T extends string>({
  id,
  value,
  onChange,
  options,
  className,
  ariaLabel,
}: SegmentedProps<T>) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={cn(
        'inline-flex max-w-full flex-wrap rounded-xl border border-border bg-muted/70 p-1',
        className,
      )}
    >
      {options.map((option) => {
        const active = option.value === value
        return (
          <button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(option.value)}
            className={cn(
              'relative rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors',
              active ? 'text-foreground' : 'text-muted-foreground hover:text-foreground',
            )}
          >
            {active && (
              <motion.span
                layoutId={`segmented-${id}`}
                className="absolute inset-0 rounded-lg border border-border bg-card shadow-sm"
                transition={{ type: 'spring', stiffness: 420, damping: 36 }}
              />
            )}
            <span className="relative z-10">{option.label}</span>
          </button>
        )
      })}
    </div>
  )
}

export function Meter({
  value,
  tone = 'leaf',
  className,
  delay = 0,
}: {
  /** 0–100 */
  value: number
  tone?: Tone
  className?: string
  delay?: number
}) {
  return (
    <div className={cn('h-1.5 w-full overflow-hidden rounded-full bg-muted', className)}>
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${clamp(value, 0, 100)}%` }}
        transition={{ duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] }}
        className={cn('h-full rounded-full', TONE_BAR[tone])}
      />
    </div>
  )
}

export function PanelHeader({
  title,
  description,
  action,
  className,
}: {
  title: ReactNode
  description?: ReactNode
  action?: ReactNode
  className?: string
}) {
  return (
    <div className={cn('flex items-start justify-between gap-4', className)}>
      <div className="min-w-0">
        <h3 className="text-base font-semibold tracking-tight md:text-[17px]">{title}</h3>
        {description ? (
          <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">{description}</p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  )
}

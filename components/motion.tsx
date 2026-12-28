'use client'

import { animate, motion, useInView } from 'framer-motion'
import { type ReactNode, useEffect, useRef, useState } from 'react'

import { inr, inrCompact } from '@/lib/format'
import { cn } from '@/lib/utils'

export const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1]

export function Reveal({
  children,
  className,
  delay = 0,
  y = 20,
}: {
  children: ReactNode
  className?: string
  delay?: number
  y?: number
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.7, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  )
}

export function Stagger({
  children,
  className,
  gap = 0.07,
  delay = 0,
}: {
  children: ReactNode
  className?: string
  gap?: number
  delay?: number
}) {
  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.12 }}
      variants={{
        hidden: {},
        show: { transition: { staggerChildren: gap, delayChildren: delay } },
      }}
    >
      {children}
    </motion.div>
  )
}

export function StaggerItem({
  children,
  className,
  y = 18,
}: {
  children: ReactNode
  className?: string
  y?: number
}) {
  return (
    <motion.div
      className={className}
      variants={{
        hidden: { opacity: 0, y },
        show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } },
      }}
    >
      {children}
    </motion.div>
  )
}

export function CountUp({
  value,
  format,
  decimals = 0,
  duration = 1.1,
  className,
  prefix,
  suffix,
}: {
  value: number
  format?: (value: number) => string
  decimals?: number
  duration?: number
  className?: string
  prefix?: string
  suffix?: string
}) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true, amount: 0.5 })
  const current = useRef(0)
  const [display, setDisplay] = useState(0)

  useEffect(() => {
    if (!inView) return
    const controls = animate(current.current, value, {
      duration,
      ease: EASE,
      onUpdate: (latest) => {
        current.current = latest
        setDisplay(latest)
      },
    })
    return () => controls.stop()
  }, [inView, value, duration])

  const formatted = format
    ? format(display)
    : display.toLocaleString('en-IN', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      })

  return (
    <span ref={ref} className={cn('num', className)}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  )
}

/** Server-safe shortcut: formats as compact Indian rupees (₹1.42 L). */
export function CountUpCompact({
  value,
  duration = 1.4,
  className,
}: {
  value: number
  duration?: number
  className?: string
}) {
  return <CountUp value={value} format={inrCompact} duration={duration} className={className} />
}

/** Server-safe shortcut: formats as full rupees (₹3,44,346). */
export function CountUpInr({
  value,
  duration = 1.4,
  className,
}: {
  value: number
  duration?: number
  className?: string
}) {
  return <CountUp value={value} format={inr} duration={duration} className={className} />
}

export function DrawLine({ className }: { className?: string }) {
  return (
    <motion.span
      aria-hidden="true"
      className={cn('block h-[3px] origin-left rounded-full bg-gold', className)}
      initial={{ scaleX: 0 }}
      whileInView={{ scaleX: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.9, delay: 0.5, ease: EASE }}
    />
  )
}

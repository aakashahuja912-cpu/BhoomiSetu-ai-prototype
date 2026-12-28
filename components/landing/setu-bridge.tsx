'use client'

import { motion } from 'framer-motion'

import { CountUp, EASE } from '@/components/motion'
import { TONE_BAR, type Tone } from '@/components/ui/kit'
import { inr, signedInr, signedPct } from '@/lib/format'
import { cn } from '@/lib/utils'

export interface BridgeNode {
  label: string
  value: string
  tone: Tone
}

export interface BridgeData {
  nodes: BridgeNode[]
  net: number
  gain: number
  gainPct: number
  route: string
}

const PATH = 'M60 358 C170 358 200 178 310 178 C420 178 450 358 560 358'

const POINTS = [
  { x: 60, y: 358 },
  { x: 185, y: 268 },
  { x: 310, y: 178 },
  { x: 435, y: 268 },
  { x: 560, y: 358 },
]

/**
 * The signature visual: a bridge (setu) between field and mandi with five
 * decision nodes on the span and value pulses travelling along it.
 */
export function SetuBridge({ data }: { data: BridgeData }) {
  return (
    <div className="relative mx-auto aspect-[62/44] w-full max-w-[600px]">
      <svg
        viewBox="0 0 620 440"
        className="absolute inset-0 h-full w-full overflow-visible"
        fill="none"
        aria-hidden="true"
      >
        <line
          x1="44"
          y1="404"
          x2="576"
          y2="404"
          stroke="var(--border)"
          strokeWidth="1"
          strokeDasharray="2 7"
        />

        <motion.path
          d={PATH}
          stroke="var(--muted)"
          strokeWidth="16"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.7, ease: EASE, delay: 0.25 }}
        />
        <path
          d={PATH}
          stroke="var(--primary)"
          strokeWidth="2"
          strokeLinecap="round"
          strokeDasharray="2 12"
          className="dash-flow"
          opacity="0.9"
        />

        {[0, 1.6, 3.2].map((delay) => (
          <circle key={delay} r="4.5" fill="var(--gold)">
            <animateMotion
              dur="4.8s"
              begin={`${delay}s`}
              repeatCount="indefinite"
              path={PATH}
            />
          </circle>
        ))}

        {[1.6, 3.2, 0].map((delay) => (
          <circle key={`halo-${delay}`} r="9" fill="var(--gold)" opacity="0.18">
            <animateMotion
              dur="4.8s"
              begin={`${delay}s`}
              repeatCount="indefinite"
              path={PATH}
            />
          </circle>
        ))}
      </svg>

      {POINTS.map((point, index) => {
        const node = data.nodes[index]
        if (!node) return null
        const align = index === 0 ? 'left' : index === POINTS.length - 1 ? 'right' : 'center'
        return (
          <div
            key={node.label}
            className="absolute"
            style={{
              left: `${(point.x / 620) * 100}%`,
              top: `${(point.y / 440) * 100}%`,
            }}
          >
            <span className="absolute -translate-x-1/2 -translate-y-1/2">
              <motion.span
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.5 + index * 0.15, type: 'spring', stiffness: 260, damping: 18 }}
                className="relative grid size-9 place-items-center rounded-full border border-border bg-card shadow-[0_10px_24px_-14px_oklch(0_0_0/0.55)] sm:size-10"
              >
                <span className={cn('size-2.5 rounded-full', TONE_BAR[node.tone])} aria-hidden="true" />
                {index === 2 ? (
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 rounded-full border border-gold/70"
                    style={{ animation: 'pulse-ring 2.8s ease-out infinite' }}
                  />
                ) : null}
              </motion.span>
            </span>

            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.85 + index * 0.12, duration: 0.5, ease: EASE }}
              className={cn(
                'absolute top-[24px] w-[86px] sm:w-[112px]',
                align === 'left' && 'left-[-10px] text-left',
                align === 'center' && 'left-1/2 -translate-x-1/2 text-center',
                align === 'right' && 'right-[-10px] text-right',
              )}
            >
              <p className="text-[9px] leading-tight font-bold tracking-[0.13em] text-muted-foreground uppercase sm:text-[10px]">
                {node.label}
              </p>
              <p className="mt-0.5 text-[11px] leading-tight font-semibold sm:text-xs">
                {node.value}
              </p>
            </motion.div>
          </div>
        )
      })}

      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.35, duration: 0.6, ease: EASE }}
        className="glass absolute top-0 left-0 rounded-2xl p-2.5 shadow-[0_24px_50px_-32px_oklch(0_0_0/0.5)] sm:p-3.5"
      >
        <p className="text-[9px] font-bold tracking-[0.13em] text-muted-foreground uppercase sm:text-[10px]">
          Estimated net realisation
        </p>
        <div className="mt-1 flex items-baseline gap-2">
          <CountUp
            value={data.net}
            format={inr}
            duration={1.6}
            className="text-base font-semibold sm:text-xl"
          />
          <span className="rounded-full border border-risk-low/25 bg-risk-low/10 px-1.5 py-0.5 text-[10px] font-bold text-risk-low">
            {signedPct(data.gainPct)}
          </span>
        </div>
        <p className="mt-0.5 text-[10px] text-muted-foreground">
          {signedInr(data.gain)} above selling on harvest day
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.55, duration: 0.6, ease: EASE }}
        className="glass absolute top-1 right-0 hidden rounded-2xl px-3 py-1.5 text-[11px] font-medium whitespace-nowrap sm:block"
      >
        {data.route}
      </motion.div>
    </div>
  )
}

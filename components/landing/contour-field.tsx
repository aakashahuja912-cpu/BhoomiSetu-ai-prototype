'use client'

import { motion } from 'framer-motion'

const LINES = Array.from({ length: 11 }, (_, index) => {
  const baseY = 30 + index * 82
  const amplitude = 24 + (index % 4) * 9
  const phase = index * 0.85
  const points: string[] = []
  for (let x = -40; x <= 1480; x += 40) {
    const y =
      baseY +
      Math.sin(x / 200 + phase) * amplitude +
      Math.sin(x / 68 + phase * 1.7) * (amplitude * 0.24)
    points.push(`${x},${y.toFixed(1)}`)
  }
  return { d: `M ${points.join(' L ')}`, delay: index * 0.08, strong: index % 3 === 0 }
})

/**
 * Topographic contours of a field — the "bhoomi" in the name. Drawn once on
 * load, then left alone so it never competes with the content in front of it.
 */
export function ContourField({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 1440 900"
      preserveAspectRatio="xMidYMid slice"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {LINES.map((line) => (
        <motion.path
          key={line.d}
          d={line.d}
          stroke="currentColor"
          strokeWidth={line.strong ? 1.3 : 0.9}
          vectorEffect="non-scaling-stroke"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 2.6, delay: 0.1 + line.delay, ease: 'easeInOut' }}
        />
      ))}
    </svg>
  )
}

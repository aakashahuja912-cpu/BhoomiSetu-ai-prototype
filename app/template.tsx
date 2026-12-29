'use client'

import { motion } from 'framer-motion'
import { usePathname } from 'next/navigation'

import { EASE } from '@/components/motion'

// Route-level entrance: fade with a small rise, short enough to never delay a click.
export default function Template({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()

  // Decision-deck pages animate their own content and are switched between all
  // day; fading the whole route to opacity 0 here just delays every navigation.
  if (pathname.startsWith('/dashboard')) return <>{children}</>

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.32, ease: EASE }}
    >
      {children}
    </motion.div>
  )
}

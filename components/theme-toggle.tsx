'use client'

import { AnimatePresence, motion } from 'framer-motion'
import { Moon, Sun } from 'lucide-react'

import { useTheme } from '@/components/theme-provider'
import { cn } from '@/lib/utils'

interface ThemeToggleProps {
  className?: string
  /** "icon" for a circular button, "pill" for the labelled switch on the landing nav */
  variant?: 'icon' | 'pill'
}

export function ThemeToggle({ className, variant = 'icon' }: ThemeToggleProps) {
  const { theme, toggleTheme } = useTheme()
  const isDark = theme === 'dark'
  const label = isDark ? 'Switch to bright mode' : 'Switch to dark mode'

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    toggleTheme({ x: event.clientX, y: event.clientY })
  }

  if (variant === 'pill') {
    return (
      <button
        type="button"
        onClick={handleClick}
        aria-label={label}
        title={label}
        className={cn(
          'relative flex h-10 w-[5.25rem] items-center rounded-full border border-border bg-card/70 p-1 text-muted-foreground transition-colors hover:text-foreground',
          className,
        )}
      >
        <motion.span
          layout
          transition={{ type: 'spring', stiffness: 420, damping: 34 }}
          className={cn(
            'absolute top-1 size-8 rounded-full bg-primary shadow-sm',
            isDark ? 'left-[calc(100%-2.25rem)]' : 'left-1',
          )}
        />
        <span className="relative z-10 flex w-full items-center justify-around">
          <Sun className={cn('size-4 transition-colors', !isDark && 'text-primary-foreground')} />
          <Moon className={cn('size-4 transition-colors', isDark && 'text-primary-foreground')} />
        </span>
      </button>
    )
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={label}
      title={label}
      className={cn(
        'relative grid size-10 shrink-0 place-items-center overflow-hidden rounded-full border border-border bg-card/80 text-foreground transition-colors hover:border-primary/50 hover:bg-muted',
        className,
      )}
    >
      <AnimatePresence initial={false} mode="wait">
        <motion.span
          key={theme}
          initial={{ y: -14, opacity: 0, rotate: -35 }}
          animate={{ y: 0, opacity: 1, rotate: 0 }}
          exit={{ y: 14, opacity: 0, rotate: 35 }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          className="grid place-items-center"
        >
          {isDark ? <Moon className="size-[18px]" /> : <Sun className="size-[18px]" />}
        </motion.span>
      </AnimatePresence>
    </button>
  )
}

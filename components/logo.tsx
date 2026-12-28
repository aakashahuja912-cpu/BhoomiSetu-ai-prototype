import { cn } from '@/lib/utils'

export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'inline-grid size-9 shrink-0 place-items-center overflow-hidden rounded-full bg-primary text-primary-foreground',
        className,
      )}
    >
      <svg viewBox="0 0 32 32" className="size-[58%]" aria-hidden="true">
        <path
          d="M26 6C15.2 6 7.5 12.2 7.5 20.4c0 2.1.8 3.9 2.1 5.3C17.4 24.6 25 17 26 6Z"
          fill="currentColor"
        />
        <path
          d="M9 26.5c3.8-6.5 8.4-11.5 14-15.5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          opacity="0.35"
        />
      </svg>
      <span className="sr-only">Bhoomi Setu</span>
    </span>
  )
}

export function Wordmark({
  className,
  inverted = false,
}: {
  className?: string
  inverted?: boolean
}) {
  return (
    <span className={cn('flex items-baseline leading-none', className)}>
      <span
        className={cn(
          'font-display text-[1.05rem] font-bold tracking-[-0.03em]',
          inverted ? 'text-white' : 'text-foreground',
        )}
      >
        Bhoomi
      </span>
      <span
        className={cn(
          'font-display text-[1.05rem] font-bold tracking-[-0.03em]',
          inverted ? 'text-gold' : 'text-primary',
        )}
      >
        Setu
      </span>
    </span>
  )
}

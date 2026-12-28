import { cn } from '@/lib/utils'

export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'inline-grid size-9 shrink-0 place-items-center overflow-hidden rounded-[11px] bg-primary',
        className,
      )}
    >
      <svg viewBox="0 0 32 32" className="size-full" aria-hidden="true">
        <path
          d="M4.5 21.5c4.4-11 18.6-11 23 0"
          fill="none"
          stroke="var(--gold)"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <circle cx="16" cy="13.6" r="2.3" fill="var(--primary-foreground)" />
        <path
          d="M9.5 25.2h13M12 28.2h8"
          stroke="var(--primary-foreground)"
          strokeWidth="1.6"
          strokeLinecap="round"
          opacity="0.55"
        />
      </svg>
      <span className="sr-only">Bhoomi Setu</span>
    </span>
  )
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn('flex items-baseline gap-1.5 leading-none', className)}>
      <span className="font-display text-[1.05rem] font-semibold tracking-[-0.03em]">
        Bhoomi
      </span>
      <span className="font-display text-[1.05rem] font-semibold tracking-[-0.03em] text-primary">
        Setu
      </span>
    </span>
  )
}

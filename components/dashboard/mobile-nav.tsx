'use client'

import { Home, Layers, Menu, ScanLine, Store } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

import { cn } from '@/lib/utils'

// Stitch mobile dashboard tab bar: Home, Crop Doctor, Markets, a second module, and More.
const TABS = [
  { href: '/dashboard', label: 'Home', icon: Home, exact: true },
  { href: '/dashboard/cropvision', label: 'Crop Doctor', icon: ScanLine, exact: false },
  { href: '/dashboard/mandi', label: 'Markets', icon: Store, exact: false },
  { href: '/dashboard/twin', label: 'Twin', icon: Layers, exact: false },
] as const

export function MobileNav({ onOpenNav }: { onOpenNav: () => void }) {
  const pathname = usePathname()

  return (
    <nav
      aria-label="Primary mobile"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-white/10 bg-brand pb-[env(safe-area-inset-bottom)] text-brand-foreground lg:hidden"
    >
      <div className="mx-auto grid max-w-[520px] grid-cols-5 px-1">
        {TABS.map((tab) => {
          const active = tab.exact ? pathname === tab.href : pathname.startsWith(tab.href)
          const Icon = tab.icon
          return (
            <Link
              key={tab.href}
              href={tab.href}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'flex min-h-12 flex-col items-center justify-center gap-1 py-2 text-[11px] leading-none transition-colors',
                active ? 'font-semibold text-gold' : 'text-white/75 hover:text-white',
              )}
            >
              <Icon className="size-5" aria-hidden="true" />
              {tab.label}
            </Link>
          )
        })}
        <button
          type="button"
          onClick={onOpenNav}
          className="flex min-h-12 flex-col items-center justify-center gap-1 py-2 text-[11px] leading-none text-white/75 transition-colors hover:text-white"
        >
          <Menu className="size-5" aria-hidden="true" />
          More
        </button>
      </div>
    </nav>
  )
}

'use client'

import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, Check, CloudOff, LoaderCircle, LogOut, Menu, X } from 'lucide-react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

import type { SavedScan } from '@/app/actions/workspace'
import { LogoMark, Wordmark } from '@/components/logo'
import { ThemeToggle } from '@/components/theme-toggle'
import { SelectField } from '@/components/ui/kit'
import { signOut } from '@/lib/auth-client'
import { CROPS, DISTRICT_BY_ID, FARMERS } from '@/lib/data/up'
import type { ScenarioState } from '@/lib/engines/twin'
import { NAV_GROUPS, type NavItem } from '@/lib/modules'
import { cn } from '@/lib/utils'

import { DashboardProvider, useDashboard } from './context'
import { MobileNav } from './mobile-nav'

function NavLink({ item, onNavigate }: { item: NavItem; onNavigate?: () => void }) {
  const pathname = usePathname()
  const active = item.exact
    ? pathname === item.href
    : pathname === item.href || pathname.startsWith(`${item.href}/`)
  const Icon = item.icon

  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      aria-current={active ? 'page' : undefined}
      className={cn(
        'relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors',
        active ? 'font-semibold text-white' : 'text-white/70 hover:bg-white/10 hover:text-white',
      )}
    >
      {active && (
        <motion.span
          layoutId="sidebar-active"
          className="absolute inset-0 rounded-xl border border-white/15 bg-white/12"
          transition={{ type: 'spring', stiffness: 420, damping: 36 }}
        />
      )}
      <Icon
        className={cn('relative z-10 size-[18px] shrink-0', active && 'text-gold')}
        aria-hidden="true"
      />
      <span className="relative z-10 truncate">{item.label}</span>
      {active && <span className="relative z-10 ml-auto size-1.5 rounded-full bg-gold" />}
    </Link>
  )
}

export interface ShellUser {
  name: string
  email: string
}

function SignOutButton({ onNavigate }: { onNavigate?: () => void }) {
  const router = useRouter()
  const [pending, setPending] = useState(false)

  const handleSignOut = async () => {
    if (pending) return
    setPending(true)
    try {
      const result = await signOut()
      if (result.error) console.error('[v0] sign out failed', result.error)
    } catch (caught) {
      console.error('[v0] sign out failed', caught)
    }
    onNavigate?.()
    router.push('/sign-in')
    router.refresh()
  }

  return (
    <button
      type="button"
      onClick={handleSignOut}
      disabled={pending}
      className="inline-flex h-9 w-full items-center justify-center gap-2 rounded-lg border border-white/20 bg-white/10 text-xs font-semibold text-white transition-colors hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-70"
    >
      <LogOut className="size-3.5" aria-hidden="true" />
      {pending ? 'Signing out…' : 'Sign out'}
    </button>
  )
}

function AccountBlock({ user, onNavigate }: { user: ShellUser; onNavigate?: () => void }) {
  const initials =
    user.name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('') || 'BS'

  return (
    <div className="rounded-xl border border-white/15 bg-white/10 p-3">
      <div className="flex items-center gap-2.5">
        <span
          aria-hidden="true"
          className="grid size-8 shrink-0 place-items-center rounded-full bg-white/15 text-[11px] font-bold text-white"
        >
          {initials}
        </span>
        <div className="min-w-0">
          <p className="truncate text-xs font-semibold text-white">{user.name}</p>
          <p className="truncate text-[11px] text-white/60">{user.email}</p>
        </div>
      </div>
      <div className="mt-3">
        <SignOutButton onNavigate={onNavigate} />
      </div>
    </div>
  )
}

function SaveStatus() {
  const { saveState } = useDashboard()
  if (saveState === 'idle') return null
  const failed = saveState === 'error'
  return (
    <span
      role="status"
      aria-live="polite"
      className={cn(
        'hidden items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium sm:inline-flex',
        failed
          ? 'border-risk-high/25 bg-risk-high/10 text-risk-high'
          : 'border-border bg-card text-muted-foreground',
      )}
    >
      {saveState === 'saving' ? (
        <LoaderCircle className="size-3.5 animate-spin" aria-hidden="true" />
      ) : failed ? (
        <CloudOff className="size-3.5" aria-hidden="true" />
      ) : (
        <Check className="size-3.5 text-primary" aria-hidden="true" />
      )}
      {saveState === 'saving' ? 'Saving…' : failed ? 'Could not save' : 'Saved'}
    </span>
  )
}

function SidebarContent({
  user,
  onNavigate,
}: {
  user: ShellUser
  onNavigate?: () => void
}) {
  return (
    <div className="flex h-full min-h-0 flex-col gap-6 px-4 py-5">
      <Link href="/" onClick={onNavigate} className="flex items-center gap-3 px-1">
        <LogoMark className="bg-white text-brand" />
        <span className="flex flex-col">
          <Wordmark inverted />
          <span className="mt-0.5 text-[10px] font-bold tracking-[0.16em] text-white/55 uppercase">
            Decision deck
          </span>
        </span>
      </Link>

      <nav aria-label="Dashboard" className="scroll-slim min-h-0 flex-1 space-y-5 overflow-y-auto pr-1">
        {NAV_GROUPS.map((group) => (
          <div key={group.label}>
            <p className="px-3 pb-1.5 text-[10px] font-bold tracking-[0.16em] text-white/50 uppercase">
              {group.label}
            </p>
            <div className="space-y-1">
              {group.items.map((item) => (
                <NavLink key={item.href} item={item} onNavigate={onNavigate} />
              ))}
            </div>
          </div>
        ))}
      </nav>

      <div className="space-y-3">
        <AccountBlock user={user} onNavigate={onNavigate} />
        <div className="rounded-xl border border-white/15 bg-white/10 p-3.5">
          <p className="flex items-center gap-2 text-xs font-semibold text-white">
            <span className="size-1.5 rounded-full bg-gold" aria-hidden="true" />
            Prototype data
          </p>
          <p className="mt-1.5 text-[11px] leading-relaxed text-white/65">
            Engines run on labelled seed data. Swap the adapters for Agmarknet, IMD and IoT feeds
            without touching the interface.
          </p>
        </div>
        <Link
          href="/"
          onClick={onNavigate}
          className="flex items-center gap-2 px-1 text-xs font-medium text-white/70 transition-colors hover:text-white"
        >
          <ArrowLeft className="size-3.5" aria-hidden="true" />
          Story &amp; architecture
        </Link>
      </div>
    </div>
  )
}

function Topbar({ onOpen }: { onOpen: () => void }) {
  const { farmerId, selectFarmer } = useDashboard()

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/85 backdrop-blur-md">
      <div className="flex h-16 items-center gap-3 px-4 md:px-8">
        <button
          type="button"
          onClick={onOpen}
          aria-label="Open navigation"
          className="grid size-10 shrink-0 place-items-center rounded-xl border border-border bg-card text-foreground lg:hidden"
        >
          <Menu className="size-[18px]" aria-hidden="true" />
        </button>

        <Link href="/" className="flex items-center gap-2 lg:hidden">
          <LogoMark className="size-8 rounded-[9px]" />
          <span className="sr-only">Bhoomi Setu home</span>
        </Link>

        <div className="hidden min-w-0 lg:block">
          <p className="text-[10px] font-bold tracking-[0.16em] text-muted-foreground uppercase">
            Live profile
          </p>
          <p className="truncate text-sm font-semibold">
            Every reading below is recomputed for this holding.
          </p>
        </div>

        <div className="ml-auto flex items-center gap-2">
          <SaveStatus />
          <SelectField
            id="farmer-profile"
            label="Farmer profile"
            hideLabel
            value={farmerId}
            onChange={selectFarmer}
            options={FARMERS.map((farmer) => ({
              value: farmer.id,
              label: `${farmer.name} · ${CROPS[farmer.crop].name}, ${DISTRICT_BY_ID[farmer.districtId].name}`,
            }))}
            className="w-[180px] sm:w-[290px]"
          />
          <ThemeToggle />
        </div>
      </div>
    </header>
  )
}

function ShellInner({ children, user }: { children: React.ReactNode; user: ShellUser }) {
  const pathname = usePathname()
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    setMobileOpen(false)
  }, [pathname])

  useEffect(() => {
    if (!mobileOpen) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileOpen(false)
    }
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKey)
    }
  }, [mobileOpen])

  return (
    <div className="min-h-svh bg-background lg:grid lg:grid-cols-[264px_minmax(0,1fr)]">
      <aside className="sticky top-0 hidden h-svh bg-sidebar text-sidebar-foreground lg:block">
        <SidebarContent user={user} />
      </aside>

      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.button
              type="button"
              aria-label="Close navigation"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 z-40 cursor-default bg-foreground/50 lg:hidden"
            />
            <motion.aside
              role="dialog"
              aria-modal="true"
              aria-label="Navigation"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 380, damping: 40 }}
              className="fixed inset-y-0 left-0 z-50 w-[282px] bg-sidebar text-sidebar-foreground shadow-2xl lg:hidden"
            >
              <button
                type="button"
                autoFocus
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation"
                className="absolute top-5 right-4 z-10 grid size-9 place-items-center rounded-xl border border-white/20 bg-white/10 text-white"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
              <SidebarContent user={user} onNavigate={() => setMobileOpen(false)} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <div className="flex min-w-0 flex-col">
        <Topbar onOpen={() => setMobileOpen(true)} />
        <main className="mx-auto w-full max-w-[1240px] flex-1 px-4 pt-6 pb-24 md:px-8 md:pt-8 lg:pb-8">
          {children}
        </main>
        <footer className="mx-auto w-full max-w-[1240px] px-4 pb-24 md:px-8 lg:pb-8">
          <div className="hairline mb-4" />
          <p className="text-[11px] leading-relaxed text-muted-foreground">
            Bhoomi Setu prototype · prices, weather, yields and cold-store readings are illustrative
            seed data for Uttar Pradesh, not live Agmarknet, IMD or IoT feeds. Estimates are
            decision support, never a guarantee or a confirmed diagnosis.
          </p>
        </footer>
      </div>

      <MobileNav onOpenNav={() => setMobileOpen(true)} />
    </div>
  )
}

export function DashboardShell({
  children,
  user,
  initialFarmerId,
  initialHoldDays,
  initialScenarios,
  initialScans,
}: {
  children: React.ReactNode
  user: ShellUser
  initialFarmerId: string | null
  initialHoldDays: number | null
  initialScenarios: ScenarioState | null
  initialScans: SavedScan[]
}) {
  return (
    <DashboardProvider
      initialFarmerId={initialFarmerId}
      initialHoldDays={initialHoldDays}
      initialScenarios={initialScenarios}
      initialScans={initialScans}
    >
      <ShellInner user={user}>{children}</ShellInner>
    </DashboardProvider>
  )
}

'use client'

import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Check, ChevronDown } from 'lucide-react'
import Link from 'next/link'
import { useRef, useState } from 'react'

import { EASE } from '@/components/motion'
import { Badge, Card } from '@/components/ui/kit'
import { MODULES, type ModuleMeta } from '@/lib/modules'
import { cn } from '@/lib/utils'

const POINTS: Record<string, string[]> = {
  cropvision: [
    'Likely condition with a demo confidence score',
    'What to look for on the leaf and how it spreads',
    'A spray window and next steps you can act on',
  ],
  climate: [
    'A 0–100 risk score with four named drivers',
    'Seven-day district outlook for temperature and rain',
    'Irrigation advisory and the next dry harvest window',
  ],
  coldchain: [
    'Chamber temperature and humidity trace with safe band',
    'Excursion alerts judged against the crop’s own limits',
    'A corrective action before the lot is written off',
  ],
  mandi: [
    'Net realisation, not the headline price',
    'Tracked mandis ranked side by side on freight and loss',
    'Twelve-week trend and the price spread across markets',
  ],
  routes: [
    'Direct haul versus a cold-store hold, priced end to end',
    'Freight, storage and transit loss in one sum',
    'A map of the winning route, farm to mandi',
  ],
  twin: [
    'Seven stages of the chain on one live screen',
    'Scenario toggles that re-price every stage instantly',
    'Interventions ranked by the rupees they protect',
  ],
}

function ModuleDetailBody({ module }: { module: ModuleMeta }) {
  const Icon = module.icon
  return (
    <>
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="eyebrow">{module.hindi}</p>
          <h3 className="mt-2 font-display text-[1.75rem] leading-tight font-semibold">
            {module.name}
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">{module.tagline}</p>
        </div>
        <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-primary text-primary-foreground">
          <Icon className="size-6" aria-hidden="true" />
        </span>
      </div>

      <p className="mt-5 text-[15px] leading-relaxed text-muted-foreground">{module.description}</p>

      <ul className="mt-6 space-y-3">
        {(POINTS[module.id] ?? []).map((point) => (
          <li key={point} className="flex items-start gap-2.5 text-sm">
            <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-risk-low/12 text-risk-low">
              <Check className="size-3" aria-hidden="true" />
            </span>
            <span>{point}</span>
          </li>
        ))}
      </ul>

      <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
        <Badge tone="muted">{module.chip}</Badge>
        <Link
          href={module.href}
          className="group inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
        >
          Open {module.name}
          <ArrowRight
            className="size-4 transition-transform group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </Link>
      </div>
    </>
  )
}

export function Capabilities() {
  const [activeId, setActiveId] = useState(MODULES[0].id)
  const active = MODULES.find((module) => module.id === activeId) ?? MODULES[0]
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([])

  const focusTab = (index: number) => {
    const count = MODULES.length
    const nextIndex = ((index % count) + count) % count
    setActiveId(MODULES[nextIndex].id)
    tabRefs.current[nextIndex]?.focus()
  }

  const handleTabKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
      event.preventDefault()
      focusTab(index + 1)
    } else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
      event.preventDefault()
      focusTab(index - 1)
    } else if (event.key === 'Home') {
      event.preventDefault()
      focusTab(0)
    } else if (event.key === 'End') {
      event.preventDefault()
      focusTab(MODULES.length - 1)
    }
  }

  return (
    <section id="platform" className="shell scroll-mt-24 py-16 md:py-24">
      <div className="max-w-3xl">
        <p className="eyebrow">The platform</p>
        <h2 className="mt-3 text-balance font-display text-3xl font-semibold tracking-[-0.03em] md:text-[2.75rem] md:leading-[1.02]">
          Six engines that argue with each other, and settle on one number.
        </h2>
        <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-muted-foreground">
          Each module answers one question in the chain from field to mandi. They share the same
          district, crop and market data, so a change in one is immediately visible in the others.
        </p>
      </div>

      {/* Desktop: vertical tabs beside the active module */}
      <div className="mt-10 hidden gap-4 lg:grid lg:grid-cols-12">
        <div
          role="tablist"
          aria-label="Intelligence modules"
          aria-orientation="vertical"
          className="flex flex-col gap-1.5 lg:col-span-5"
        >
          {MODULES.map((module, index) => {
            const isActive = module.id === activeId
            const Icon = module.icon
            return (
              <button
                key={module.id}
                ref={(element) => {
                  tabRefs.current[index] = element
                }}
                id={`module-tab-${module.id}`}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-controls="module-detail"
                tabIndex={isActive ? 0 : -1}
                onClick={() => setActiveId(module.id)}
                onKeyDown={(event) => handleTabKeyDown(event, index)}
                className={cn(
                  'relative flex items-center gap-3 rounded-2xl px-3.5 py-3.5 text-left transition-colors',
                  isActive ? 'text-foreground' : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {isActive ? (
                  <motion.span
                    layoutId="module-active"
                    className="absolute inset-0 rounded-2xl border border-border bg-card shadow-[0_16px_40px_-32px_oklch(0_0_0/0.5)]"
                    transition={{ type: 'spring', stiffness: 420, damping: 38 }}
                  />
                ) : null}
                <span
                  className={cn(
                    'relative z-10 grid size-10 shrink-0 place-items-center rounded-xl border transition-colors',
                    isActive
                      ? 'border-primary/30 bg-primary text-primary-foreground'
                      : 'border-border bg-card text-primary',
                  )}
                >
                  <Icon className="size-[18px]" aria-hidden="true" />
                </span>
                <span className="relative z-10 min-w-0 flex-1">
                  <span className="flex items-baseline justify-between gap-2">
                    <span className="block text-sm font-semibold">{module.name}</span>
                    <span className="hidden text-[11px] text-muted-foreground sm:block">
                      {module.hindi}
                    </span>
                  </span>
                  <span className="mt-0.5 block text-xs text-muted-foreground">
                    {module.tagline}
                  </span>
                </span>
                <ArrowRight
                  className={cn(
                    'relative z-10 size-4 shrink-0 transition-all',
                    isActive
                      ? 'translate-x-0 text-primary opacity-100'
                      : '-translate-x-1 opacity-0',
                  )}
                  aria-hidden="true"
                />
              </button>
            )
          })}
        </div>

        <div
          id="module-detail"
          role="tabpanel"
          aria-labelledby={`module-tab-${active.id}`}
          className="lg:col-span-7"
        >
          <Card className="relative h-full overflow-hidden p-6 md:p-8">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={active.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.32, ease: EASE }}
              >
                <ModuleDetailBody module={active} />
              </motion.div>
            </AnimatePresence>
          </Card>
        </div>
      </div>

      {/* Below lg: each module expands in place so its detail stays beside the control */}
      <div className="mt-10 flex flex-col gap-2.5 lg:hidden">
        {MODULES.map((module) => {
          const isActive = module.id === activeId
          const Icon = module.icon
          return (
            <div
              key={module.id}
              className={cn(
                'overflow-hidden rounded-2xl border transition-colors',
                isActive
                  ? 'border-border bg-card shadow-[0_16px_40px_-32px_oklch(0_0_0/0.5)]'
                  : 'border-border bg-card/60',
              )}
            >
              <button
                id={`module-accordion-${module.id}`}
                type="button"
                aria-expanded={isActive}
                aria-controls={`module-accordion-panel-${module.id}`}
                onClick={() => setActiveId(module.id)}
                className="flex w-full items-center gap-3 px-3.5 py-3.5 text-left"
              >
                <span
                  className={cn(
                    'grid size-10 shrink-0 place-items-center rounded-xl border transition-colors',
                    isActive
                      ? 'border-primary/30 bg-primary text-primary-foreground'
                      : 'border-border bg-background text-primary',
                  )}
                >
                  <Icon className="size-[18px]" aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-baseline justify-between gap-2">
                    <span className="block text-sm font-semibold">{module.name}</span>
                    <span className="text-[11px] text-muted-foreground">{module.hindi}</span>
                  </span>
                  <span className="mt-0.5 block text-xs text-muted-foreground">
                    {module.tagline}
                  </span>
                </span>
                <ChevronDown
                  className={cn(
                    'size-4 shrink-0 transition-transform',
                    isActive ? 'rotate-180 text-primary' : 'text-muted-foreground',
                  )}
                  aria-hidden="true"
                />
              </button>
              <AnimatePresence initial={false}>
                {isActive ? (
                  <motion.div
                    key={module.id}
                    id={`module-accordion-panel-${module.id}`}
                    role="region"
                    aria-labelledby={`module-accordion-${module.id}`}
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.28, ease: EASE }}
                    className="overflow-hidden"
                  >
                    <div className="border-t border-border px-5 pt-5 pb-5">
                      <ModuleDetailBody module={module} />
                    </div>
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </div>
          )
        })}
      </div>
    </section>
  )
}

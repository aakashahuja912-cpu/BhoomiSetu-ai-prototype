'use client'

import { motion } from 'framer-motion'
import { ArrowRight, ArrowUpRight, Check } from 'lucide-react'
import Link from 'next/link'
import { useMemo, useState } from 'react'

import { CountUp, EASE } from '@/components/motion'
import { Card } from '@/components/ui/kit'
import { FARMERS } from '@/lib/data/up'
import {
  DEFAULT_SCENARIOS,
  SCENARIO_META,
  type ScenarioKey,
  type ScenarioState,
  runTwin,
} from '@/lib/engines/twin'
import { inr, signedInr, signedPct } from '@/lib/format'
import { cn } from '@/lib/utils'

const SCENARIO_KEYS: ScenarioKey[] = ['rainDelay', 'disease', 'storageAnomaly', 'priceDip']
const SHORT_LABEL: Record<string, string> = {
  farm: 'Farm',
  crop: 'Crop health',
  climate: 'Climate',
  harvest: 'Harvest',
  storage: 'Storage',
  mandi: 'Mandi',
  revenue: 'Revenue',
}
const STATUS_DOT: Record<string, string> = {
  ok: 'bg-risk-low',
  watch: 'bg-risk-mid',
  alert: 'bg-risk-high',
}

export function TwinPreview() {
  const farmer = FARMERS[0]
  const [scenarios, setScenarios] = useState<ScenarioState>(DEFAULT_SCENARIOS)
  const [hold, setHold] = useState(30)

  const twin = useMemo(() => runTwin({ farmer, scenarios, holdDays: hold }), [farmer, scenarios, hold])

  const maxNet = Math.max(twin.baseline.net, twin.optimised.net, 1)

  return (
    <section id="twin" className="scroll-mt-24 bg-muted/50 py-16 md:py-24">
      <div className="shell">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="eyebrow">The Digital Twin · try it here</p>
            <h2 className="mt-3 text-balance font-display text-3xl font-semibold tracking-[-0.03em] md:text-[2.75rem] md:leading-[1.02]">
              Break something. Watch the crop’s value re-route.
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-muted-foreground">
              This is the same engine that runs in the dashboard, working on a real seeded profile:
              Ramesh Yadav’s 1.15 ha potato holding in Agra. Switch a disruption, drag the storage
              window, and the whole chain recalculates.
            </p>
          </div>
          <p className="text-xs leading-relaxed text-muted-foreground md:max-w-[220px] md:text-right">
            Runs in your browser.
            <br />
            Illustrative seed data, not live prices.
          </p>
        </div>

        <Card className="mt-8 grid overflow-hidden lg:grid-cols-[1.08fr_0.92fr]">
          <div className="p-5 md:p-7">
            <p className="eyebrow">Scenario board</p>
            <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
              {SCENARIO_KEYS.map((key) => {
                const active = scenarios[key]
                return (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={active}
                    onClick={() =>
                      setScenarios((previous) => ({ ...previous, [key]: !previous[key] }))
                    }
                    className={cn(
                      'flex items-start gap-2.5 rounded-xl border p-3 text-left transition-colors',
                      active
                        ? 'border-risk-mid/50 bg-risk-mid/10 text-foreground'
                        : 'border-border bg-background/60 text-muted-foreground hover:border-primary/30 hover:text-foreground',
                    )}
                  >
                    <span
                      className={cn(
                        'mt-0.5 grid size-4 shrink-0 place-items-center rounded-[5px] border transition-colors',
                        active
                          ? 'border-risk-mid bg-risk-mid text-accent-foreground'
                          : 'border-border',
                      )}
                    >
                      {active ? <Check className="size-3" aria-hidden="true" /> : null}
                    </span>
                    <span className="min-w-0">
                      <span className="block text-xs leading-snug font-semibold">
                        {SCENARIO_META[key].label}
                      </span>
                      <span className="mt-0.5 block text-[11px] leading-relaxed opacity-80">
                        {SCENARIO_META[key].description}
                      </span>
                    </span>
                  </button>
                )
              })}
            </div>

            <div className="mt-5">
              <div className="mb-2 flex items-baseline justify-between gap-3">
                <label htmlFor="preview-hold" className="text-xs font-semibold">
                  Cold-store holding window
                </label>
                <span className="num text-xs font-semibold text-primary">
                  {hold === 0 ? 'Sell now' : `${hold} days`}
                </span>
              </div>
              <input
                id="preview-hold"
                type="range"
                min={0}
                max={60}
                step={5}
                value={hold}
                onChange={(event) => setHold(Number(event.target.value))}
                className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-border"
                style={{
                  background: `linear-gradient(to right, var(--primary) 0%, var(--primary) ${(hold / 60) * 100}%, var(--border) ${(hold / 60) * 100}%, var(--border) 100%)`,
                  accentColor: 'var(--primary)',
                }}
              />
              <p className="mt-1.5 text-[11px] text-muted-foreground">
                Prices firm for roughly six weeks after harvest; beyond that, storage only adds cost.
              </p>
            </div>

            <div className="mt-6 border-t border-border pt-4">
              <p className="text-[10px] font-bold tracking-[0.14em] text-muted-foreground uppercase">
                Live chain
              </p>
              <ol className="mt-3 flex flex-wrap gap-1.5">
                {twin.stages.map((stage) => (
                  <li
                    key={stage.id}
                    className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background/60 px-2.5 py-1 text-[11px] font-medium"
                  >
                    <span
                      className={cn('size-1.5 rounded-full', STATUS_DOT[stage.status])}
                      aria-hidden="true"
                    />
                    {SHORT_LABEL[stage.id] ?? stage.label}
                  </li>
                ))}
              </ol>
              <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
                {twin.narrative[0]}
              </p>
            </div>
          </div>

          <div className="relative flex flex-col bg-primary p-5 text-primary-foreground md:p-7">
            <p className="text-[10px] font-bold tracking-[0.14em] text-primary-foreground/60 uppercase">
              Estimated net realisation · {farmer.name}
            </p>

            <div className="mt-5 space-y-5">
              <div>
                <div className="flex items-baseline justify-between gap-3">
                  <span className="text-xs text-primary-foreground/70">
                    Sell at {twin.baseline.mandiName} on harvest day
                  </span>
                  <CountUp
                    value={twin.baseline.net}
                    format={inr}
                    className="text-lg font-semibold"
                  />
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-primary-foreground/15">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${(twin.baseline.net / maxNet) * 100}%` }}
                    transition={{ duration: 0.7, ease: EASE }}
                    className="h-full rounded-full bg-primary-foreground/45"
                  />
                </div>
              </div>

              <div>
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                  <span className="text-xs text-primary-foreground/70">With Bhoomi Setu</span>
                  <CountUp
                    value={twin.optimised.net}
                    format={inr}
                    className="text-[1.9rem] leading-none font-semibold tracking-tight"
                  />
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-primary-foreground/15">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${(twin.optimised.net / maxNet) * 100}%` }}
                    transition={{ duration: 0.7, ease: EASE }}
                    className="h-full rounded-full bg-gold"
                  />
                </div>
              </div>
            </div>

            <div className="mt-5 inline-flex w-fit items-center gap-1.5 rounded-full bg-gold px-3 py-1.5 text-xs font-bold text-accent-foreground">
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
              {signedInr(twin.gain)} · {signedPct(twin.gainPct)} estimated uplift
            </div>

            <p className="mt-4 text-sm leading-relaxed text-primary-foreground/80">
              {twin.optimised.label}
              {twin.plan.best.kind === 'cold-chain' && twin.plan.best.storage
                ? ` · ${twin.plan.best.storage.name}, ${twin.plan.best.holdDays} days in store`
                : ` · ${twin.plan.best.distanceKm} km direct haul`}
              .
            </p>

            <div className="mt-6 lg:mt-auto lg:pt-6">
              <Link
                href="/dashboard/twin"
                className="inline-flex h-11 items-center gap-2 rounded-xl bg-background px-4 text-sm font-semibold text-foreground transition-transform hover:-translate-y-0.5"
              >
                Open the full Digital Twin
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              <p className="mt-3 text-[11px] leading-relaxed text-primary-foreground/60">
                Baseline is selling the whole lot at the nearest mandi on harvest day. Optimised uses
                the best route, holding window and scenario-specific interventions.
              </p>
            </div>
          </div>
        </Card>
      </div>
    </section>
  )
}

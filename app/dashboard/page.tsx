'use client'

import { ArrowRight, ArrowUpRight, Sparkles } from 'lucide-react'
import Link from 'next/link'
import { useMemo } from 'react'

import { useDashboard } from '@/components/dashboard/context'
import { TwinJourney } from '@/components/dashboard/journey'
import {
  AlertList,
  BigScore,
  DimensionBreakdown,
  PageHeader,
  ScoreRing,
  SeedBadge,
} from '@/components/dashboard/ui'
import { CountUp } from '@/components/motion'
import { Badge, Card, Meter, toneFromRisk } from '@/components/ui/kit'
import { runTwin } from '@/lib/engines/twin'
import { inr, shortDate, signedInr, signedPct } from '@/lib/format'
import { MODULES } from '@/lib/modules'

export default function OverviewPage() {
  const { farmer, crop, district, qtyQtl, scenarios, holdDays, scan } = useDashboard()

  const twin = useMemo(
    () => runTwin({ farmer, scenarios, holdDays, scan }),
    [farmer, scenarios, holdDays, scan],
  )

  const metrics: Record<string, string> = {
    cropvision: scan ? `${scan.conditionName} · ${scan.confidence}%` : 'No scan yet',
    climate: `${twin.climate.score}/100 · ${twin.climate.level}`,
    coldchain: `${twin.spoilage.risk}/100 spoilage risk`,
    mandi: `${twin.plan.bestDirect.mandi.name} leads`,
    routes: `${twin.plan.options.length} options priced`,
    twin: `${signedInr(twin.gain)} at stake`,
  }

  const nextAction = twin.interventions[0]

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={`Rabi 2026–27 · ${district.name} · harvest ${shortDate(farmer.harvestDate)}`}
        title="Today’s decision brief"
        description={`${farmer.name} — ${farmer.story}`}
      >
        <SeedBadge />
        <Link
          href="/dashboard/twin"
          className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 sm:h-10 sm:w-auto"
        >
          Run the Digital Twin
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </PageHeader>

      <div className="grid items-start gap-4 lg:grid-cols-12">
        <Card className="p-5 md:p-6 lg:col-span-7">
          <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
            <ScoreRing
              value={twin.resilience.score}
              tone={toneFromRisk(twin.resilience.tone)}
              label="KisanScore"
            >
              <BigScore value={twin.resilience.score} />
            </ScoreRing>
            <div className="min-w-0">
              <p className="eyebrow">KisanScore · Agricultural resilience</p>
              <h2 className="mt-1.5 text-2xl font-semibold">{twin.resilience.band}</h2>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
                {twin.resilience.summary} Five systems — climate, crop health, storage, price and
                logistics — weighted into one number you can argue with.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Badge tone={toneFromRisk(twin.resilience.tone)}>
                  {twin.crop.name} · {qtyQtl} qtl
                </Badge>
                <Badge tone="muted">{farmer.areaHa} ha · {farmer.village}</Badge>
              </div>
            </div>
          </div>

          <div className="mt-6 border-t border-border pt-5">
            <DimensionBreakdown dimensions={twin.resilience.dimensions} />
          </div>
        </Card>

        <div className="grid gap-4 lg:col-span-5">
          <Card className="p-5 md:p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="eyebrow">Estimated net realisation</p>
                <div className="mt-3 flex flex-wrap items-end gap-3">
                  <CountUp
                    value={twin.optimised.net}
                    format={inr}
                    className="text-3xl font-semibold tracking-tight md:text-[2.1rem]"
                  />
                  <Badge tone={twin.gain >= 0 ? 'leaf' : 'clay'}>
                    <ArrowUpRight className="size-3.5" aria-hidden="true" />
                    {signedInr(twin.gain)} · {signedPct(twin.gainPct)}
                  </Badge>
                </div>
              </div>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              Against {inr(twin.baseline.net)} from selling at {twin.baseline.mandiName} on harvest
              day with no storage, no routing and no weather plan.
            </p>

            <div className="mt-4 space-y-3">
              <div>
                <div className="mb-1.5 flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">Sell on harvest day</span>
                  <span className="num font-semibold">{inr(twin.baseline.net)}</span>
                </div>
                <Meter value={(twin.baseline.net / twin.optimised.net) * 100} tone="muted" />
              </div>
              <div>
                <div className="mb-1.5 flex items-center justify-between text-xs">
                  <span className="font-medium text-foreground">With Bhoomi Setu</span>
                  <span className="num font-semibold">{inr(twin.optimised.net)}</span>
                </div>
                <Meter value={100} tone="leaf" delay={0.1} />
              </div>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3 rounded-xl border border-border bg-background/60 p-3.5">
              <div>
                <p className="text-[10px] font-bold tracking-[0.12em] text-muted-foreground uppercase">
                  Recommended route
                </p>
                <p className="mt-1 text-[13px] leading-snug font-semibold">
                  {twin.plan.best.label}
                </p>
              </div>
              <div>
                <p className="text-[10px] font-bold tracking-[0.12em] text-muted-foreground uppercase">
                  Price achieved
                </p>
                <p className="num mt-1 text-[13px] leading-snug font-semibold">
                  {inr(twin.plan.best.priceApplied)}/qtl
                </p>
                <p className="text-[11px] text-muted-foreground">
                  vs {inr(twin.baseline.price)}/qtl nearest
                </p>
              </div>
            </div>

            <Link
              href="/dashboard/twin"
              className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
            >
              See the full chain
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </Card>

          {nextAction ? (
            <Card className="p-5 md:p-6">
              <div className="flex items-start gap-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-xl border border-risk-mid/30 bg-risk-mid/12 text-risk-mid">
                  <Sparkles className="size-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="eyebrow">Next best action</p>
                  <h3 className="mt-1 text-[15px] font-semibold">{nextAction.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                    {nextAction.detail}
                  </p>
                  <Badge tone={nextAction.tone} className="mt-3">
                    {nextAction.value}
                  </Badge>
                </div>
              </div>
            </Card>
          ) : null}

          <Card className="p-5 md:p-6">
            <p className="eyebrow">Signals to watch</p>
            <div className="mt-3">
              <AlertList alerts={twin.climate.alerts} emptyLabel="Weather is inside normal bounds for this crop and stage." />
            </div>
          </Card>
        </div>
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-12">
        <Card className="p-5 md:p-6 lg:col-span-5">
          <p className="eyebrow">Farm-to-market chain</p>
          <h3 className="mt-1.5 text-lg font-semibold">Seven stages, one rupee outcome</h3>
          <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">
            Every stage is a live engine call on this profile. Open one to inspect or change its
            inputs.
          </p>
          <div className="mt-4">
            <TwinJourney stages={twin.stages} />
          </div>
        </Card>

        <div className="lg:col-span-7">
          <div className="mb-3 flex items-baseline justify-between gap-3">
            <div>
              <p className="eyebrow">Intelligence modules</p>
              <h3 className="mt-1.5 text-lg font-semibold">Six engines, one chain</h3>
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {MODULES.map((module) => {
              const Icon = module.icon
              return (
                <Link
                  key={module.id}
                  href={module.href}
                  className="group rounded-2xl border border-border bg-card p-4 transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-[0_20px_40px_-30px_oklch(0_0_0/0.45)]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="grid size-9 place-items-center rounded-xl border border-border bg-background text-primary">
                      <Icon className="size-[18px]" aria-hidden="true" />
                    </span>
                    <ArrowUpRight
                      className="size-4 text-muted-foreground/50 transition-colors group-hover:text-primary"
                      aria-hidden="true"
                    />
                  </div>
                  <p className="mt-3 text-sm font-semibold">{module.name}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">{module.tagline}</p>
                  <p className="num mt-2.5 text-[12px] font-semibold text-primary">
                    {metrics[module.id]}
                  </p>
                </Link>
              )
            })}
          </div>
        </div>
      </div>

      <p className="text-[11px] leading-relaxed text-muted-foreground">
        {twin.assumptions.join(' ')}
      </p>
    </div>
  )
}

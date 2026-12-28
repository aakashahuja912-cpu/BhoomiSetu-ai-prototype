'use client'

import { ArrowRight, Snowflake, Truck } from 'lucide-react'
import dynamic from 'next/dynamic'
import Link from 'next/link'
import { useMemo, useState } from 'react'

import { useDashboard } from '@/components/dashboard/context'
import { PageHeader, SeedBadge } from '@/components/dashboard/ui'
import { Badge, Card, Note, RangeField } from '@/components/ui/kit'
import { runTwin } from '@/lib/engines/twin'
import { inr, num, signedInr } from '@/lib/format'
import { cn } from '@/lib/utils'

const RouteMap = dynamic(() => import('@/components/maps/route-map'), {
  ssr: false,
  loading: () => (
    <div className="grid h-full w-full place-items-center bg-muted text-xs text-muted-foreground">
      Loading route map…
    </div>
  ),
})

export default function RoutesPage() {
  const { farmer, crop, scenarios, holdDays, scan, setHoldDays } = useDashboard()
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const twin = useMemo(
    () => runTwin({ farmer, scenarios, holdDays, scan }),
    [farmer, scenarios, holdDays, scan],
  )
  const plan = twin.plan

  const selected = plan.options.find((option) => option.id === selectedId) ?? plan.best
  const best = plan.best

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="RuralRoute · ग्रामीण मार्ग"
        title="The shortest route is rarely the richest one."
        description="Direct hauls and cold-store holds are priced side by side — freight, storage, transit loss and price lift — and ranked by what reaches the farmer."
      >
        <SeedBadge />
      </PageHeader>

      <div className="grid gap-4 lg:grid-cols-12">
        <div className="lg:sticky lg:top-20 lg:col-span-7 lg:self-start">
          <Card className="overflow-hidden">
            <div className="flex flex-wrap items-start justify-between gap-3 p-5 md:p-6">
              <div className="min-w-0">
                <p className="eyebrow">Net-profit route map</p>
                <h2 className="mt-1.5 text-xl leading-snug font-semibold">{selected.label}</h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  {selected.subtitle} · {Math.round(selected.distanceKm)} km ·{' '}
                  {selected.travelH.toFixed(1)} h transit
                </p>
              </div>
              <Badge tone={selected.kind === 'cold-chain' ? 'teal' : 'leaf'}>
                {selected.kind === 'cold-chain' ? 'Cold-chain route' : 'Direct haul'}
              </Badge>
            </div>

            <div className="h-[330px] w-full md:h-[420px]">
              <RouteMap plan={plan} selected={selected} />
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-border px-5 py-3.5 text-[11px] text-muted-foreground md:px-6">
              <span className="inline-flex items-center gap-1.5">
                <span className="size-2 rounded-full bg-foreground" aria-hidden="true" /> Farm
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="size-2 rounded-full bg-teal" aria-hidden="true" /> Cold storage
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="size-2 rounded-full bg-gold" aria-hidden="true" /> Destination mandi
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="size-2 rounded-full bg-muted-foreground/50" aria-hidden="true" /> Other
                mandis priced
              </span>
              <span className="ml-auto">© OpenStreetMap contributors</span>
            </div>
          </Card>
        </div>

        <div className="space-y-4 lg:col-span-5">
          <Card className="p-5 md:p-6">
            <p className="eyebrow">Planner inputs</p>
            <h3 className="mt-1.5 text-lg font-semibold">Lot and holding window</h3>

            <dl className="mt-4 grid grid-cols-2 gap-3">
              <div>
                <dt className="text-[11px] text-muted-foreground">Origin</dt>
                <dd className="mt-0.5 text-sm font-semibold">{farmer.village.split(',')[0]}</dd>
              </div>
              <div>
                <dt className="text-[11px] text-muted-foreground">Lot</dt>
                <dd className="num mt-0.5 text-sm font-semibold">
                  {num(Math.round(plan.qtyQtl))} qtl {crop.name}
                </dd>
              </div>
            </dl>

            <div className="mt-5">
              <RangeField
                id="rr-hold"
                label="Cold-store holding window"
                value={holdDays}
                min={0}
                max={60}
                step={5}
                onChange={setHoldDays}
                valueLabel={holdDays === 0 ? 'Sell now' : `${holdDays} days`}
                disabled={!plan.coldHoldAvailable}
                hint={
                  plan.coldHoldAvailable
                    ? 'Prices firm for about six weeks after harvest; after that, storage only adds cost.'
                    : `${crop.name} stores dry at ambient — cold-hold routing applies to perishable crops such as potato.`
                }
              />
            </div>
          </Card>

          <Card className="p-5 md:p-6">
            <div className="flex items-baseline justify-between gap-3">
              <div>
                <p className="eyebrow">Ranked by rupees, not kilometres</p>
                <h3 className="mt-1.5 text-lg font-semibold">Route options</h3>
              </div>
              <Badge tone="muted">{plan.options.length} priced</Badge>
            </div>

            <div className="mt-4 space-y-2">
              {plan.options.map((option, index) => {
                const active = option.id === selected.id
                const Icon = option.kind === 'cold-chain' ? Snowflake : Truck
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setSelectedId(option.id)}
                    aria-pressed={active}
                    className={cn(
                      'w-full rounded-xl border p-3.5 text-left transition-colors',
                      active
                        ? 'border-primary bg-primary/[0.06]'
                        : 'border-border hover:bg-muted/50',
                    )}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="flex items-start gap-2 text-sm leading-snug font-semibold">
                          <Icon
                            className={cn(
                              'mt-0.5 size-4 shrink-0',
                              option.kind === 'cold-chain' ? 'text-teal' : 'text-primary',
                            )}
                            aria-hidden="true"
                          />
                          <span className="min-w-0">{option.label}</span>
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground">{option.subtitle}</p>
                      </div>
                      <div className="shrink-0 text-right">
                        <p className="num text-sm font-semibold">{inr(option.net)}</p>
                        <p className="num text-[11px] text-muted-foreground">
                          {inr(option.netPerQtl)}/qtl
                        </p>
                      </div>
                    </div>
                    <div className="mt-2.5 flex flex-wrap items-center gap-2">
                      {index === 0 ? (
                        <Badge tone="leaf">Recommended</Badge>
                      ) : (
                        <span className="num text-[11px] font-medium text-muted-foreground">
                          {signedInr(option.net - best.net)} vs best
                        </span>
                      )}
                      {option.kind === 'cold-chain' ? (
                        <span className="text-[11px] text-muted-foreground">
                          {option.holdDays} days in store
                        </span>
                      ) : null}
                    </div>
                  </button>
                )
              })}
            </div>

            {plan.excludedStorageNames.length > 0 ? (
              <div className="mt-3">
                <Note tone="clay" icon={Snowflake}>
                  Skipping {plan.excludedStorageNames.join(', ')} — the chamber excursion is active on
                  this scenario.
                </Note>
              </div>
            ) : null}
          </Card>

          <Card className="p-5 md:p-6">
            <p className="eyebrow">Selected route</p>
            <h3 className="mt-1.5 text-lg leading-snug font-semibold">{selected.label}</h3>

            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-muted-foreground">
                  Gross · {num(Math.round(selected.qtyQtl))} qtl × {inr(selected.priceApplied)}
                </dt>
                <dd className="num font-semibold">{inr(selected.gross)}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-muted-foreground">
                  Transport · {Math.round(selected.distanceKm)} km
                </dt>
                <dd className="num font-semibold text-risk-high">−{inr(selected.transportCost)}</dd>
              </div>
              {selected.storageCost > 0 ? (
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="text-muted-foreground">
                    Cold storage · {selected.holdDays} days
                  </dt>
                  <dd className="num font-semibold text-risk-high">−{inr(selected.storageCost)}</dd>
                </div>
              ) : null}
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-muted-foreground">
                  Transit + holding loss · {selected.lossPct.toFixed(1)}%
                </dt>
                <dd className="num font-semibold text-risk-high">−{inr(selected.lossCost)}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-3 border-t border-border pt-2.5">
                <dt className="font-semibold">Net realisation</dt>
                <dd className="num text-base font-semibold">{inr(selected.net)}</dd>
              </div>
            </dl>

            <div className="mt-5 rounded-xl border border-border bg-background/60 p-4">
              <p className="text-[11px] font-bold tracking-[0.12em] text-muted-foreground uppercase">
                How this number is built
              </p>
              <ul className="mt-3 space-y-2">
                {selected.reasons.map((reason) => (
                  <li
                    key={reason}
                    className="flex gap-2.5 text-xs leading-relaxed text-muted-foreground"
                  >
                    <span className="mt-1.5 size-1 shrink-0 rounded-full bg-gold" aria-hidden="true" />
                    <span>{reason}</span>
                  </li>
                ))}
              </ul>
            </div>

            <Link
              href="/dashboard/twin"
              className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
            >
              See the whole chain in the Digital Twin
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </Card>
        </div>
      </div>

      <Note tone="muted">
        Route economics: freight ₹800 per truck plus ₹30 per km; trucks carry 90 qtl; transit runs at
        an average 34 km/h plus two hours of loading; transit loss scales with the crop’s
        perishability. Holding applies a seasonal price drift for up to 45 days. Illustrative model,
        not a freight quote.
      </Note>
    </div>
  )
}

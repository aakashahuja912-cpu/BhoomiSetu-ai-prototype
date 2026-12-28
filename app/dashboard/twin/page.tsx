'use client'

import { AlertTriangle, ArrowRight, CloudRain, RotateCcw, Snowflake, Store } from 'lucide-react'
import Link from 'next/link'
import { useMemo } from 'react'

import { useDashboard } from '@/components/dashboard/context'
import { TwinJourney } from '@/components/dashboard/journey'
import { MoneyCompare } from '@/components/dashboard/money-compare'
import { PageHeader, ScoreRing, SeedBadge } from '@/components/dashboard/ui'
import { Badge, Card, Note, RangeField, Switch, type Tone, toneFromRisk } from '@/components/ui/kit'
import {
  SCENARIO_META,
  type ScenarioKey,
  runTwin,
} from '@/lib/engines/twin'
import { cn } from '@/lib/utils'

const SCENARIO_KEYS: ScenarioKey[] = ['rainDelay', 'disease', 'storageAnomaly', 'priceDip']

const TONE_ICON: Record<Tone, React.ComponentType<{ className?: string }>> = {
  leaf: Store,
  gold: Snowflake,
  clay: AlertTriangle,
  teal: CloudRain,
  muted: AlertTriangle,
}

const TONE_BOX: Record<Tone, string> = {
  leaf: 'border-risk-low/25 bg-risk-low/10 text-risk-low',
  gold: 'border-risk-mid/30 bg-risk-mid/12 text-risk-mid',
  clay: 'border-risk-high/25 bg-risk-high/10 text-risk-high',
  teal: 'border-teal/25 bg-teal/10 text-teal',
  muted: 'border-border bg-muted text-muted-foreground',
}

export default function TwinPage() {
  const {
    farmer,
    crop,
    scenarios,
    setScenario,
    resetScenarios,
    holdDays,
    setHoldDays,
    scan,
  } = useDashboard()

  const twin = useMemo(
    () => runTwin({ farmer, scenarios, holdDays, scan }),
    [farmer, scenarios, holdDays, scan],
  )

  const loadJuryWalkthrough = () => {
    setScenario('rainDelay', true)
    setScenario('disease', false)
    setScenario('storageAnomaly', true)
    setScenario('priceDip', false)
    setHoldDays(crop.perishability >= 0.7 ? 30 : 0)
  }

  const signature = SCENARIO_KEYS.map((key) => `${key}:${scenarios[key] ? 1 : 0}`).join('|')

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Digital Twin · डिजिटल ट्विन"
        title="Flip a scenario. Watch the whole chain re-route."
        description="One farm profile, seven connected engines. Break something — rain, disease, a storage fault, a local glut — and the same chain re-prices every stage down to the final rupee."
      >
        <SeedBadge />
      </PageHeader>

      <Card className="p-5 md:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="eyebrow">Scenario board</p>
            <h2 className="mt-1.5 text-lg font-semibold">Shock the chain</h2>
            <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">
              {farmer.name} · {farmer.areaHa} ha {crop.name.toLowerCase()} · {farmer.village}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={loadJuryWalkthrough}
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
            >
              Load jury walkthrough
            </button>
            <button
              type="button"
              onClick={() => {
                resetScenarios()
                setHoldDays(crop.perishability >= 0.7 ? 30 : 0)
              }}
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-border bg-card px-4 text-sm font-medium transition-colors hover:bg-muted"
            >
              <RotateCcw className="size-4" aria-hidden="true" />
              Reset
            </button>
          </div>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {SCENARIO_KEYS.map((key) => {
            const active = scenarios[key]
            return (
              <div
                key={key}
                className={cn(
                  'rounded-xl border p-3.5 transition-colors',
                  active
                    ? 'border-risk-mid/45 bg-risk-mid/[0.08]'
                    : 'border-border bg-background/50',
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm leading-snug font-semibold">{SCENARIO_META[key].label}</p>
                  <Switch
                    id={`scenario-${key}`}
                    checked={active}
                    onChange={(value) => setScenario(key, value)}
                    label={`Toggle scenario: ${SCENARIO_META[key].label}`}
                  />
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                  {SCENARIO_META[key].description}
                </p>
              </div>
            )
          })}
        </div>

        <div className="mt-5 border-t border-border pt-5">
          <RangeField
            id="twin-hold"
            label="Cold-store holding window"
            value={holdDays}
            min={0}
            max={60}
            step={5}
            onChange={setHoldDays}
            valueLabel={holdDays === 0 ? 'Sell on harvest day' : `${holdDays} days`}
            disabled={crop.perishability < 0.7}
            hint={
              crop.perishability >= 0.7
                ? 'The optimiser re-prices both routes as you drag. Beyond 45 days, storage cost outruns the seasonal price lift.'
                : `${crop.name} stores dry at ambient; cold-hold routing only applies to perishable crops such as potato.`
            }
          />
        </div>
      </Card>

      <div className="grid items-start gap-4 lg:grid-cols-12">
        <Card className="p-5 md:p-6 lg:col-span-5">
          <div className="flex items-baseline justify-between gap-3">
            <div>
              <p className="eyebrow">Farm-to-market chain</p>
              <h2 className="mt-1.5 text-lg font-semibold">Seven stages, one live chain</h2>
            </div>
            <Badge tone="muted">
              {farmer.areaHa} ha · {twin.baseQty} qtl
            </Badge>
          </div>

          <div className="mt-4">
            <TwinJourney stages={twin.stages} />
          </div>

          <div className="mt-5 flex items-center gap-4 border-t border-border pt-5">
            <ScoreRing
              value={twin.resilience.score}
              tone={toneFromRisk(twin.resilience.tone)}
              size={96}
              stroke={8}
              label="KisanScore"
            >
              <span className="num text-2xl font-semibold">{twin.resilience.score}</span>
            </ScoreRing>
            <div className="min-w-0">
              <p className="eyebrow">KisanScore · {twin.resilience.band}</p>
              <p className="mt-1 text-sm leading-snug font-semibold">
                {twin.resilience.weakest.label} is the binding constraint at{' '}
                {twin.resilience.weakest.score}/100.
              </p>
              <Link
                href="/dashboard"
                className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
              >
                Open the full brief
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </Card>

        <div className="space-y-4 lg:col-span-7">
          <Card className="p-5 md:p-6">
            <p className="eyebrow">Scenario narrative</p>
            <h2 className="mt-1.5 text-lg font-semibold">What changed in the last run</h2>
            <div key={signature} className="mt-4 space-y-2.5">
              {twin.narrative.map((line) => (
                <p
                  key={line}
                  className="flex gap-2.5 text-sm leading-relaxed text-muted-foreground"
                >
                  <span className="mt-2 size-1.5 shrink-0 rounded-full bg-gold" aria-hidden="true" />
                  <span>{line}</span>
                </p>
              ))}
            </div>
          </Card>

          <Card className="p-5 md:p-6">
            <p className="eyebrow">Rupee outcome</p>
            <h2 className="mt-1.5 text-lg font-semibold">What the chain is worth</h2>
            <div className="mt-5">
              <MoneyCompare
                baseline={twin.baseline}
                optimised={twin.optimised}
                gain={twin.gain}
                gainPct={twin.gainPct}
              />
            </div>
          </Card>

          <Card className="p-5 md:p-6">
            <div className="flex items-baseline justify-between gap-3">
              <div>
                <p className="eyebrow">Recommended interventions</p>
                <h2 className="mt-1.5 text-lg font-semibold">
                  {twin.interventions.length} moves, each with a price tag
                </h2>
              </div>
            </div>

            <ul className="mt-4 space-y-3">
              {twin.interventions.map((item) => {
                const Icon = TONE_ICON[item.tone]
                return (
                  <li
                    key={item.id}
                    className="flex gap-3 rounded-xl border border-border bg-background/60 p-3.5"
                  >
                    <span
                      className={cn(
                        'grid size-9 shrink-0 place-items-center rounded-xl border',
                        TONE_BOX[item.tone],
                      )}
                    >
                      <Icon className="size-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <p className="text-sm leading-snug font-semibold">{item.title}</p>
                        <Badge tone={item.tone}>{item.value}</Badge>
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                        {item.detail}
                      </p>
                    </div>
                  </li>
                )
              })}
            </ul>

            <div className="mt-4">
              <Note tone="muted">
                Interventions overlap: the {twin.optimised.label.toLowerCase()} figure is the net of
                all of them, not the sum of the chips.
              </Note>
            </div>
          </Card>
        </div>
      </div>

      <p className="text-[11px] leading-relaxed text-muted-foreground">
        {twin.assumptions.join(' ')}
      </p>
    </div>
  )
}

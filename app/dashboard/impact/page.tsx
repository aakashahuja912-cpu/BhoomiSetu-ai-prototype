'use client'

import { ArrowRight, CheckCircle2, ClipboardList } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useMemo } from 'react'

import { useDashboard } from '@/components/dashboard/context'
import { PageHeader, SeedBadge, StatTile } from '@/components/dashboard/ui'
import { CountUp } from '@/components/motion'
import { Badge, Card, Note } from '@/components/ui/kit'
import {
  COLD_STORAGES,
  CROPS,
  DISTRICTS,
  FARMERS,
  MANDIS,
  estimatedQty,
} from '@/lib/data/up'
import { DISEASES } from '@/lib/engines/cropvision'
import { defaultHoldDays } from '@/lib/engines/routes'
import { runTwin } from '@/lib/engines/twin'
import { inrCompact, num, signedInr, signedPct } from '@/lib/format'
import { cn } from '@/lib/utils'

const PILOT_METRICS = [
  {
    title: 'Revenue realised per holding',
    method: 'FPO payment records before and after the pilot, matched by plot.',
  },
  {
    title: 'Post-harvest loss avoided',
    method: 'Weighbridge slips at dispatch and receipt, audited on a sample of lots.',
  },
  {
    title: 'Cold-store anomalies actioned',
    method: 'Sensor logs with time-to-response and spoilage outcomes per chamber.',
  },
  {
    title: 'Diagnosis agreement',
    method: 'KVK or agronomist-confirmed diagnosis compared with the model output.',
  },
  {
    title: 'Time from harvest to sale',
    method: 'Dispatch and payment timestamps for each lot in the pilot.',
  },
]

export default function ImpactPage() {
  const router = useRouter()
  const { farmer, scenarios, scan, selectFarmer } = useDashboard()

  const rows = useMemo(
    () =>
      FARMERS.map((profile) => {
        const twin = runTwin({
          farmer: profile,
          scenarios,
          holdDays: defaultHoldDays(profile.crop),
          scan: profile.id === farmer.id ? scan : null,
        })
        return { profile, twin }
      }),
    [scenarios, farmer.id, scan],
  )

  const totals = useMemo(() => {
    const baseline = rows.reduce((sum, row) => sum + row.twin.baseline.net, 0)
    const optimised = rows.reduce((sum, row) => sum + row.twin.optimised.net, 0)
    const gain = optimised - baseline
    const gainPct = (gain / baseline) * 100
    const alerts = rows.reduce((sum, row) => sum + row.twin.climate.alerts.length, 0)
    const anomalies = rows.reduce((sum, row) => sum + row.twin.spoilage.anomalies.length, 0)
    return { baseline, optimised, gain, gainPct, alerts, anomalies }
  }, [rows])

  const activeScenarios = Object.values(scenarios).filter(Boolean).length
  const diseaseCount = Object.values(DISEASES)
    .flat()
    .filter((entry) => entry.kind === 'disease').length

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Impact ledger · प्रभाव"
        title="What the model claims — and what it cannot."
        description="Every figure on this page is a simulated output on six illustrative farm profiles. It shows the size of the prize and the shape of the evidence a real pilot would have to collect."
      >
        <SeedBadge />
      </PageHeader>

      <Note tone="gold">
        <strong className="font-semibold">No invented field results.</strong> There are no registered
        users, no analysed field photos and no live mandi feeds behind these numbers. Uplift figures
        are model estimates under the scenario board ({activeScenarios} of 4 disruptions active), not
        measured outcomes.
      </Note>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile
          label="Farmers modelled"
          value={<CountUp value={FARMERS.length} />}
          hint={`Across ${DISTRICTS.length} districts and ${Object.keys(CROPS).length} crops`}
          tone="teal"
        />
        <StatTile
          label="Est. net uplift · 1 season"
          value={<CountUp value={totals.gain} format={inrCompact} />}
          hint={`On ${inrCompact(totals.optimised)} of estimated net realisation`}
          tone="leaf"
        />
        <StatTile
          label="Average uplift per holding"
          value={<CountUp value={totals.gain / FARMERS.length} format={inrCompact} />}
          hint={`${signedPct(totals.gainPct)} across the six sample lots`}
          tone="gold"
        />
        <StatTile
          label="Signals raised"
          value={`${totals.alerts} + ${totals.anomalies}`}
          hint={`${totals.alerts} climate alerts · ${totals.anomalies} cold-store anomalies`}
          tone="clay"
        />
      </div>

      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-start justify-between gap-3 p-5 md:p-6 md:pb-4">
          <div>
            <p className="eyebrow">Sample profiles · rabi 2026–27</p>
            <h2 className="mt-1.5 text-lg font-semibold">Profile-by-profile ledger</h2>
            <p className="mt-1 text-[13px] text-muted-foreground">
              Same engines that power the dashboard, run across every seeded farmer.
            </p>
          </div>
          <Badge tone="muted">Simulated · not field data</Badge>
        </div>

        <div className="scroll-slim relative overflow-x-auto px-2 pb-4 md:px-4">
          <table className="w-full min-w-[860px] border-collapse text-sm">
            <caption className="sr-only">
              Estimated baseline and optimised net realisation for each seeded farmer profile
            </caption>
            <thead>
              <tr className="text-left text-[10px] tracking-[0.12em] text-muted-foreground uppercase">
                <th scope="col" className="px-3 py-2 font-semibold">Farmer</th>
                <th scope="col" className="px-3 py-2 font-semibold">Crop</th>
                <th scope="col" className="px-3 py-2 text-right font-semibold">Lot</th>
                <th scope="col" className="px-3 py-2 text-right font-semibold">Baseline</th>
                <th scope="col" className="px-3 py-2 text-right font-semibold">With Setu</th>
                <th scope="col" className="px-3 py-2 text-right font-semibold">Uplift</th>
                <th scope="col" className="px-3 py-2 font-semibold">Recommended route</th>
                <th scope="col" className="px-3 py-2">
                  <span className="sr-only">Open profile</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ profile, twin }) => {
                const current = profile.id === farmer.id
                return (
                  <tr
                    key={profile.id}
                    className={cn(
                      'border-t border-border',
                      current ? 'bg-primary/[0.06]' : 'hover:bg-muted/50',
                    )}
                  >
                    <td className="px-3 py-3">
                      <span className="block font-semibold">{profile.name}</span>
                      <span className="block text-[11px] text-muted-foreground">
                        {profile.village}
                      </span>
                    </td>
                    <td className="px-3 py-3 text-muted-foreground">
                      {CROPS[profile.crop].name}
                    </td>
                    <td className="num px-3 py-3 text-right text-muted-foreground">
                      {num(estimatedQty(profile))} qtl
                    </td>
                    <td className="num px-3 py-3 text-right text-muted-foreground">
                      {inrCompact(twin.baseline.net)}
                    </td>
                    <td className="num px-3 py-3 text-right font-semibold">
                      {inrCompact(twin.optimised.net)}
                    </td>
                    <td className="px-3 py-3 text-right">
                      <span className="num block font-semibold text-risk-low">
                        {signedInr(twin.gain)}
                      </span>
                      <span className="num block text-[11px] text-muted-foreground">
                        {signedPct(twin.gainPct)}
                      </span>
                    </td>
                    <td className="px-3 py-3">
                      <span className="block text-[13px] leading-snug font-medium">
                        {twin.plan.best.label}
                      </span>
                      <span className="text-[11px] text-muted-foreground">
                        {twin.plan.best.kind === 'cold-chain' ? 'Cold-chain' : 'Direct'} ·{' '}
                        {Math.round(twin.plan.best.distanceKm)} km
                      </span>
                    </td>
                    <td className="px-3 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          selectFarmer(profile.id)
                          router.push('/dashboard')
                        }}
                        className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-card px-3 text-xs font-semibold transition-colors hover:border-primary/40 hover:bg-muted"
                        aria-label={`Open the brief for ${profile.name}`}
                      >
                        Open
                        <ArrowRight className="size-3.5" aria-hidden="true" />
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        <div className="border-t border-border px-5 py-4 md:px-6">
          <Note tone="muted">
            Each row runs the same seven-stage twin with the current scenario board and a crop-appropriate
            holding window. The {farmer.name} row also uses the latest CropVision scan on file. Change
            the scenario board in the Digital Twin to stress-test every profile at once.
          </Note>
        </div>
      </Card>

      <div className="grid items-start gap-4 lg:grid-cols-12">
        <Card className="p-5 md:p-6 lg:col-span-7">
          <p className="eyebrow">Pilot evidence plan</p>
          <h2 className="mt-1.5 text-lg font-semibold">What a real pilot would measure</h2>
          <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">
            The honest version of this page is a measurement plan. Each claim gets a source, a
            comparison and an owner before a single rupee is claimed.
          </p>
          <ul className="mt-4 space-y-2.5">
            {PILOT_METRICS.map((metric) => (
              <li
                key={metric.title}
                className="flex gap-3 rounded-xl border border-border bg-background/60 p-3.5"
              >
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-risk-low" aria-hidden="true" />
                <div>
                  <p className="text-sm font-semibold">{metric.title}</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                    {metric.method}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </Card>

        <div className="space-y-4 lg:col-span-5">
          <Card className="p-5 md:p-6">
            <p className="eyebrow">Coverage in this prototype</p>
            <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-4">
              {[
                { label: 'Districts', value: DISTRICTS.length },
                { label: 'Mandi markets', value: MANDIS.length },
                { label: 'Cold storages', value: COLD_STORAGES.length },
                { label: 'Crops modelled', value: Object.keys(CROPS).length },
                { label: 'Disease signatures', value: diseaseCount },
                { label: 'Seeded farmers', value: FARMERS.length },
              ].map((item) => (
                <div key={item.label}>
                  <dt className="text-[11px] text-muted-foreground">{item.label}</dt>
                  <dd className="num mt-0.5 text-2xl font-semibold">{item.value}</dd>
                </div>
              ))}
            </dl>
          </Card>

          <Card className="p-5 md:p-6">
            <p className="eyebrow">Scale-up path</p>
            <h3 className="mt-1.5 text-lg font-semibold">Built to add districts, not rebuild</h3>
            <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-muted-foreground">
              <li className="flex gap-2.5">
                <span className="mt-2 size-1.5 shrink-0 rounded-full bg-gold" aria-hidden="true" />
                <span>
                  Districts, crops, mandis and facilities are typed records — adding a new district
                  is a data entry, not a code change.
                </span>
              </li>
              <li className="flex gap-2.5">
                <span className="mt-2 size-1.5 shrink-0 rounded-full bg-gold" aria-hidden="true" />
                <span>
                  Engines are pure functions over inputs, so swapping seed data for Agmarknet, IMD
                  or IoT feeds leaves every screen untouched.
                </span>
              </li>
              <li className="flex gap-2.5">
                <span className="mt-2 size-1.5 shrink-0 rounded-full bg-gold" aria-hidden="true" />
                <span>
                  Hindi labels, large touch targets and low-bandwidth pages are treated as
                  requirements, not a later translation pass.
                </span>
              </li>
            </ul>
          </Card>
        </div>
      </div>
    </div>
  )
}

'use client'

import { ArrowRight, Eye, Leaf, ShieldCheck, Stethoscope } from 'lucide-react'
import Link from 'next/link'

import { ScoreRing } from '@/components/dashboard/ui'
import { Badge, Card, Meter, Note, type Tone } from '@/components/ui/kit'
import type { ClassificationResult } from '@/lib/engines/cropvision'
import { pct } from '@/lib/format'

const RISK_TONE: Record<'High' | 'Moderate' | 'Low', Tone> = {
  High: 'clay',
  Moderate: 'gold',
  Low: 'leaf',
}

function BulletList({
  title,
  items,
  icon: Icon,
  tone = 'muted',
}: {
  title: string
  items: string[]
  icon: React.ComponentType<{ className?: string }>
  tone?: Tone
}) {
  const color =
    tone === 'clay'
      ? 'text-risk-high'
      : tone === 'gold'
        ? 'text-risk-mid'
        : tone === 'leaf'
          ? 'text-risk-low'
          : 'text-primary'
  return (
    <div className="rounded-xl border border-border bg-background/60 p-4">
      <p className="flex items-center gap-2 text-xs font-semibold tracking-wide uppercase">
        <Icon className={`size-4 ${color}`} aria-hidden="true" />
        {title}
      </p>
      <ul className="mt-3 space-y-2.5">
        {items.map((item) => (
          <li key={item} className="flex gap-2.5 text-xs leading-relaxed text-muted-foreground">
            <span className="mt-1.5 size-1 shrink-0 rounded-full bg-muted-foreground/70" aria-hidden="true" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

function FeatureBars({ result }: { result: ClassificationResult }) {
  const rows: { label: string; value: number; tone: Tone }[] = [
    { label: 'Green tissue', value: result.features.green, tone: 'leaf' },
    { label: 'Yellowing', value: result.features.yellow, tone: 'gold' },
    { label: 'Brown necrosis', value: result.features.brown, tone: 'clay' },
    { label: 'Very dark pixels', value: result.features.dark, tone: 'teal' },
  ]
  return (
    <div className="rounded-xl border border-border bg-background/60 p-4">
      <p className="text-xs font-semibold tracking-wide uppercase">What the engine measured</p>
      <p className="mt-1 text-xs text-muted-foreground">
        Share of leaf pixels in each colour class — the evidence behind “{result.evidenceLabel}”.
      </p>
      <div className="mt-4 grid gap-x-6 gap-y-3 sm:grid-cols-2">
        {rows.map((row) => (
          <div key={row.label}>
            <div className="mb-1.5 flex items-baseline justify-between text-xs">
              <span className="text-muted-foreground">{row.label}</span>
              <span className="num font-semibold">{pct(row.value * 100, 1)}</span>
            </div>
            <Meter value={row.value * 100} tone={row.tone} />
          </div>
        ))}
      </div>
    </div>
  )
}

export function ScanResultCard({
  result,
  cropName,
  sentToTwin,
}: {
  result: ClassificationResult
  cropName: string
  sentToTwin: boolean
}) {
  const tone = RISK_TONE[result.condition.risk]
  const riskScore = 100 - result.condition.healthScore

  return (
    <Card className="overflow-hidden">
      <div className="p-5 md:p-6">
        <div className="flex flex-wrap items-start justify-between gap-5">
          <div className="min-w-0">
            <p className="eyebrow">Likely condition · {cropName}</p>
            <h2 className="mt-1.5 text-[1.75rem] leading-tight font-semibold">
              {result.condition.name}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              <span className="italic">{result.condition.pathogen}</span> · {result.condition.spread}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Badge tone={tone}>{result.condition.risk} risk</Badge>
              <Badge tone="muted">Risk score {riskScore}/100</Badge>
            </div>
          </div>
          <ScoreRing
            value={riskScore}
            tone={tone === 'clay' ? 'clay' : tone}
            size={132}
            stroke={10}
            label="Estimated disease risk score"
          >
            <div className="text-center">
              <span className="num block text-[1.6rem] leading-none font-semibold">
                {riskScore}
              </span>
              <span className="mt-1 block text-[8px] font-bold tracking-[0.1em] text-muted-foreground uppercase">
                risk / 100
              </span>
            </div>
          </ScoreRing>
        </div>

        <div className="mt-5 grid gap-3 md:grid-cols-3">
          <BulletList title="Look for" items={result.condition.symptoms} icon={Eye} tone="muted" />
          <BulletList
            title="Prevent next time"
            items={result.condition.prevention}
            icon={ShieldCheck}
            tone="leaf"
          />
          <BulletList
            title="Suggested care"
            items={result.condition.nextSteps}
            icon={Stethoscope}
            tone={tone === 'muted' ? 'muted' : tone}
          />
        </div>

        <div className="mt-4">
          <FeatureBars result={result} />
        </div>

        <div className="mt-4 rounded-xl border border-border bg-background/60 p-4">
          <p className="text-sm font-semibold">Treatment and soil fertility</p>
          <ul className="mt-2 flex flex-col gap-2 text-xs leading-relaxed text-muted-foreground">
            <li><strong className="text-foreground">Crop medicine:</strong> This image estimate cannot set a safe dose. Confirm the disease locally, then use only a product registered for this crop and disease; follow its current label for dose, mixing, protective equipment, re-entry and harvest waiting periods. Never increase the label rate or mix products on guesswork.</li>
            <li><strong className="text-foreground">Compost:</strong> There is no reliable one-size-fits-all amount. Base application on a soil test, crop stage and local extension recommendation; use well-decomposed compost and account for its nutrient content alongside other fertilizer.</li>
          </ul>
        </div>

        <div className="mt-4">
          <Note tone="gold" icon={Leaf}>
            <strong className="font-semibold">Demonstration engine, not a diagnosis.</strong> This
            prototype reads colour signatures from the photo and maps them to a hand-curated
            catalogue. A field diagnosis needs a trained model validated on local crops — confirm
            any treatment with your KVK or agronomist before spraying.
          </Note>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          {sentToTwin ? (
            <span className="inline-flex items-center gap-2 rounded-xl border border-risk-low/25 bg-risk-low/10 px-3.5 py-2 text-xs font-semibold text-risk-low">
              Crop health sent to the Digital Twin
            </span>
          ) : null}
          <Link
            href="/dashboard/twin"
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            See it in the Digital Twin
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </Card>
  )
}

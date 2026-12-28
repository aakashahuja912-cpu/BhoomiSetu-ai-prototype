import { type AlertSeverity, type RiskTone, sortBySeverity, toneForHealth } from './shared'

export type ResilienceBand = 'Fragile' | 'Strained' | 'Steady' | 'Resilient'

export interface ResilienceDimension {
  key: 'climate' | 'crop' | 'storage' | 'price' | 'logistics'
  label: string
  /** 0–100, higher is healthier */
  score: number
  weight: number
  detail: string
}

export interface Vulnerability {
  title: string
  detail: string
  severity: AlertSeverity
}

export interface ResilienceAssessment {
  score: number
  band: ResilienceBand
  tone: RiskTone
  dimensions: ResilienceDimension[]
  vulnerabilities: Vulnerability[]
  strongest: ResilienceDimension
  weakest: ResilienceDimension
  summary: string
}

export interface ResilienceInput {
  climateRisk: number
  cropHealth: number
  spoilageRisk: number
  priceStability: number
  logisticsAccess: number
  details: {
    climate: string
    crop: string
    storage: string
    price: string
    logistics: string
  }
}

export const RESILIENCE_WEIGHTS = {
  climate: 0.25,
  crop: 0.2,
  storage: 0.2,
  price: 0.2,
  logistics: 0.15,
} as const

export function bandFor(score: number): ResilienceBand {
  if (score < 40) return 'Fragile'
  if (score < 58) return 'Strained'
  if (score < 74) return 'Steady'
  return 'Resilient'
}

const clampScore = (value: number) => Math.max(0, Math.min(100, Math.round(value)))

/**
 * KisanScore — unified Agricultural Resilience Score (0–100, higher = healthier).
 * Five risk systems folded into one number, with each dimension kept visible
 * so the score can always be challenged.
 */
export function buildResilience(input: ResilienceInput): ResilienceAssessment {
  const dimensions: ResilienceDimension[] = [
    {
      key: 'climate',
      label: 'Climate resilience',
      score: clampScore(100 - input.climateRisk),
      weight: RESILIENCE_WEIGHTS.climate,
      detail: input.details.climate,
    },
    {
      key: 'crop',
      label: 'Crop health',
      score: clampScore(input.cropHealth),
      weight: RESILIENCE_WEIGHTS.crop,
      detail: input.details.crop,
    },
    {
      key: 'storage',
      label: 'Storage readiness',
      score: clampScore(100 - input.spoilageRisk),
      weight: RESILIENCE_WEIGHTS.storage,
      detail: input.details.storage,
    },
    {
      key: 'price',
      label: 'Price stability',
      score: clampScore(input.priceStability),
      weight: RESILIENCE_WEIGHTS.price,
      detail: input.details.price,
    },
    {
      key: 'logistics',
      label: 'Logistics access',
      score: clampScore(input.logisticsAccess),
      weight: RESILIENCE_WEIGHTS.logistics,
      detail: input.details.logistics,
    },
  ]

  const score = clampScore(dimensions.reduce((sum, d) => sum + d.score * d.weight, 0))

  const sortedByScore = [...dimensions].sort((a, b) => a.score - b.score)
  const weakest = sortedByScore[0]
  const strongest = sortedByScore[sortedByScore.length - 1]

  const vulnerabilities: Vulnerability[] = sortBySeverity(
    sortedByScore
      .filter((d) => d.score < 58)
      .map<Vulnerability>((d) => ({
        title: `${d.label} is the binding constraint`,
        detail: d.detail,
        severity: d.score < 42 ? 'warning' : 'watch',
      })),
  )

  return {
    score,
    band: bandFor(score),
    tone: toneForHealth(score),
    dimensions,
    vulnerabilities,
    strongest,
    weakest,
    summary: `Weakest link: ${weakest.label} at ${weakest.score}/100. Strongest: ${strongest.label} at ${strongest.score}/100.`,
  }
}

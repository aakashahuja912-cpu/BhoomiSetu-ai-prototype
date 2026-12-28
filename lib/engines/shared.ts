import { clamp01 } from '@/lib/format'

export type RiskLevel = 'Low' | 'Moderate' | 'High' | 'Severe'
export type RiskTone = 'low' | 'mid' | 'high'

export interface RiskFactor {
  key: string
  label: string
  detail: string
  /** normalised driver, 0–1 */
  value: number
  /** share of the final score, 0–1 */
  weight: number
  /** points contributed to the 0–100 score */
  points: number
}

export function riskLevel(score: number): RiskLevel {
  if (score < 25) return 'Low'
  if (score < 45) return 'Moderate'
  if (score < 65) return 'High'
  return 'Severe'
}

export function toneForRisk(score: number): RiskTone {
  if (score < 45) return 'low'
  if (score < 65) return 'mid'
  return 'high'
}

/** tone for a 0–100 "higher is better" score */
export function toneForHealth(score: number): RiskTone {
  if (score >= 70) return 'low'
  if (score >= 50) return 'mid'
  return 'high'
}

export function makeFactor(
  key: string,
  label: string,
  detail: string,
  value: number,
  weight: number,
): RiskFactor {
  const normalised = clamp01(value)
  return {
    key,
    label,
    detail,
    value: normalised,
    weight,
    points: Math.round(normalised * weight * 1000) / 10,
  }
}

export type AlertSeverity = 'advisory' | 'watch' | 'warning'

const SEVERITY_RANK: Record<AlertSeverity, number> = { warning: 0, watch: 1, advisory: 2 }

export function sortBySeverity<T extends { severity: AlertSeverity }>(items: T[]) {
  return [...items].sort((a, b) => SEVERITY_RANK[a.severity] - SEVERITY_RANK[b.severity])
}

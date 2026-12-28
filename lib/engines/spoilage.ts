import { ColdStorage, Crop } from '@/lib/data/up'
import { clamp01 } from '@/lib/format'

import {
  type AlertSeverity,
  type RiskFactor,
  type RiskLevel,
  makeFactor,
  riskLevel,
  sortBySeverity,
} from './shared'

export interface StorageAnomaly {
  id: string
  severity: AlertSeverity
  title: string
  detail: string
}

export interface SpoilageAssessment {
  risk: number
  level: RiskLevel
  status: 'Stable' | 'Watch' | 'Action needed'
  factors: RiskFactor[]
  anomalies: StorageAnomaly[]
  action: string
  shelfDays: number
  remainingSafeDays: number
  tempC: number
  humidity: number
  storedDays: number
  utilization: number
  headroomTonnes: number
  humidityBand: [number, number]
}

export interface SpoilageInput {
  storage: ColdStorage
  crop: Crop
  tempC?: number
  humidity?: number
  storedDays?: number
}

const WEIGHTS = { temperature: 0.48, humidity: 0.2, duration: 0.32 }

/**
 * Predictive Spoilage Risk Engine (0–100, higher = riskier).
 * Temperature excursions dominate, then duration, then a humidity mismatch
 * against the crop's curing band.
 */
export function assessSpoilage({
  storage,
  crop,
  tempC,
  humidity,
  storedDays,
}: SpoilageInput): SpoilageAssessment {
  const t = tempC ?? storage.tempC
  const h = humidity ?? storage.humidity
  const days = storedDays ?? storage.storedDays

  const [tLow, tHigh] = crop.storageTemp
  const humidityBand: [number, number] = crop.perishability >= 0.4 ? [85, 95] : [55, 70]

  const over = Math.max(0, t - tHigh)
  const tempScore = clamp01(over / Math.max(1, crop.criticalStorageTemp - tHigh))

  const humDist = h < humidityBand[0] ? humidityBand[0] - h : h > humidityBand[1] ? h - humidityBand[1] : 0
  const humScore = clamp01(humDist / 20)

  const durationScore = clamp01((days / Math.max(30, crop.coldShelfDays)) * 1.15)

  const factors: RiskFactor[] = [
    makeFactor(
      'temperature',
      'Chamber temperature',
      over > 0
        ? `${t.toFixed(1)}°C is ${over.toFixed(1)}°C above the ${tLow}–${tHigh}°C band for ${crop.name.toLowerCase()}`
        : `${t.toFixed(1)}°C is inside the ${tLow}–${tHigh}°C band for ${crop.name.toLowerCase()}`,
      tempScore,
      WEIGHTS.temperature,
    ),
    makeFactor(
      'humidity',
      'Relative humidity',
      `${Math.round(h)}% against a ${humidityBand[0]}–${humidityBand[1]}% band`,
      humScore,
      WEIGHTS.humidity,
    ),
    makeFactor(
      'duration',
      'Storage duration',
      `${days} days in store against a ${crop.coldShelfDays}-day cold shelf life`,
      durationScore,
      WEIGHTS.duration,
    ),
  ]

  const risk = Math.round(factors.reduce((sum, f) => sum + f.points, 0))
  const level = riskLevel(risk)
  const status: SpoilageAssessment['status'] = risk < 25 ? 'Stable' : risk < 50 ? 'Watch' : 'Action needed'

  const utilization = storage.capacityT > 0 ? storage.usedT / storage.capacityT : 0
  const headroomTonnes = Math.max(0, storage.capacityT - storage.usedT)

  const anomalies: StorageAnomaly[] = []

  if (over >= 2) {
    anomalies.push({
      id: 'temp-excursion',
      severity: 'warning',
      title: `Temperature excursion +${over.toFixed(1)}°C`,
      detail: `${storage.name} is holding ${t.toFixed(1)}°C against a safe band of ${tLow}–${tHigh}°C. Check the compressor, evaporator fan and door seal for this chamber.`,
    })
  } else if (over > 0.5) {
    anomalies.push({
      id: 'temp-drift',
      severity: 'watch',
      title: 'Temperature drifting above set-point',
      detail: `${t.toFixed(1)}°C is ${over.toFixed(1)}°C above the top of the safe band. Log it and confirm the next sensor reading.`,
    })
  }

  if (humDist > 8) {
    anomalies.push({
      id: 'humidity-drift',
      severity: 'watch',
      title: h < humidityBand[0] ? 'Humidity below curing band' : 'Humidity above curing band',
      detail: `${Math.round(h)}% is outside the ${humidityBand[0]}–${humidityBand[1]}% band. ${
        h < humidityBand[0]
          ? 'Dry air pulls moisture from the produce and shaves saleable weight.'
          : 'Condensation on cold produce invites surface rots and mould.'
      }`,
    })
  }

  if (utilization >= 0.9) {
    anomalies.push({
      id: 'capacity',
      severity: 'advisory',
      title: `Facility at ${Math.round(utilization * 100)}% utilisation`,
      detail: `Only ${Math.round(headroomTonnes)} t of headroom remains. Book a slot before dispatch or pick a facility with slack.`,
    })
  }

  if (storage.power === 'Grid only') {
    anomalies.push({
      id: 'power',
      severity: 'advisory',
      title: 'No captive power backup',
      detail: 'A grid outage is the single largest spoilage trigger for this facility. Confirm outage cover before storing a full lot.',
    })
  }

  if (durationScore >= 0.7) {
    anomalies.push({
      id: 'long-duration',
      severity: 'watch',
      title: 'Approaching the end of safe storage',
      detail: `${days} days in store is ${Math.round((days / crop.coldShelfDays) * 100)}% of the cold shelf life. Plan dispatch or inspection this week.`,
    })
  }

  const shelfDays = Math.round(crop.coldShelfDays * (1 - 0.55 * tempScore) * (1 - 0.25 * humScore))
  const remainingSafeDays = Math.max(0, shelfDays - days)

  const action =
    risk >= 65
      ? `Move the lot to a chamber held at ${tLow}–${tHigh}°C, run an emergency pull-down and re-inspect within 2 hours.`
      : risk >= 45
        ? 'Re-check compressor load and door seals, then re-inspect the lot in 12 hours.'
        : risk >= 25
          ? 'Log the drift, confirm the next sensor reading and keep the set-point unchanged.'
          : 'Hold set-point. Continue routine six-hourly sensor logs.'

  return {
    risk,
    level,
    status,
    factors,
    anomalies: sortBySeverity(anomalies),
    action,
    shelfDays,
    remainingSafeDays,
    tempC: t,
    humidity: h,
    storedDays: days,
    utilization,
    headroomTonnes,
    humidityBand,
  }
}

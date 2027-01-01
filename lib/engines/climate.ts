import { Crop, District, ForecastDay, getForecast } from '@/lib/data/up'
import { clamp01 } from '@/lib/format'

import {
  type AlertSeverity,
  type RiskFactor,
  type RiskLevel,
  makeFactor,
  riskLevel,
  sortBySeverity,
} from './shared'

export interface ClimateAlert {
  id: string
  severity: AlertSeverity
  title: string
  detail: string
}

export interface ClimateAssessment {
  score: number
  level: RiskLevel
  factors: RiskFactor[]
  alerts: ClimateAlert[]
  irrigation: { headline: string; detail: string }
  harvest: { headline: string; detail: string; window: string | null }
  summary: string
  stageLabel: string
}

const WEIGHTS = { temperature: 0.3, rainfall: 0.3, humidity: 0.16, stage: 0.24 }

/**
 * Agricultural Climate Risk Score (0–100, higher = riskier).
 * Explainable by construction: every point comes from a named factor.
 */
export function assessClimate(
  district: District,
  crop: Crop,
  stageId?: string,
  forecastOverride?: ForecastDay[],
): ClimateAssessment {
  const stage =
    crop.stages.find((s) => s.id === stageId) ??
    crop.stages.find((s) => s.id === crop.defaultStage) ??
    crop.stages[crop.stages.length - 1]

  const w = district.weather
  const forecast = forecastOverride ?? getForecast(district.id)
  const rain = forecast.reduce((total, day) => total + day.rain, 0)
  const avg = (w.tmax + w.tmin) / 2

  const bandDist =
    avg < crop.temp[0] ? crop.temp[0] - avg : avg > crop.temp[1] ? avg - crop.temp[1] : 0
  const frost = crop.id === 'rice' ? 0 : clamp01((5 - w.tmin) / 5)
  const tempValue = clamp01(bandDist / 8 + frost * 0.75)

  const rainValue = clamp01(Math.abs(rain - w.rainNormal) / Math.max(w.rainNormal * 1.8, 9))

  const humDist =
    w.humidity < crop.humidity[0]
      ? crop.humidity[0] - w.humidity
      : w.humidity > crop.humidity[1]
        ? w.humidity - crop.humidity[1]
        : 0
  const humValue = clamp01(humDist / 28)

  const factors: RiskFactor[] = [
    makeFactor(
      'temperature',
      'Temperature',
      `Mean ${avg.toFixed(1)}°C ${
        bandDist > 0
          ? `sits ${bandDist.toFixed(1)}°C ${avg < crop.temp[0] ? 'below' : 'above'}`
          : 'is inside'
      } ${crop.name}'s ${crop.temp[0]}–${crop.temp[1]}°C band${w.tmin <= 6 ? ` · nights near ${w.tmin}°C` : ''}`,
      tempValue,
      WEIGHTS.temperature,
    ),
    makeFactor(
      'rainfall',
      'Rainfall',
      `${rain} mm forecast over 7 days against a ${w.rainNormal} mm normal (${(rain / w.rainNormal).toFixed(1)}×)`,
      rainValue,
      WEIGHTS.rainfall,
    ),
    makeFactor(
      'humidity',
      'Humidity',
      `${w.humidity}% against a ${crop.humidity[0]}–${crop.humidity[1]}% comfort band for ${crop.name.toLowerCase()}`,
      humValue,
      WEIGHTS.humidity,
    ),
    makeFactor(
      'stage',
      'Growth stage',
      `${stage.label} is ${
        stage.sensitivity >= 0.75
          ? 'the most exposed'
          : stage.sensitivity >= 0.55
            ? 'a moderately exposed'
            : 'a tolerant'
      } stage for ${crop.name.toLowerCase()}`,
      stage.sensitivity,
      WEIGHTS.stage,
    ),
  ]

  const score = Math.round(factors.reduce((sum, f) => sum + f.points, 0))
  const level = riskLevel(score)

  const alerts: ClimateAlert[] = []

  if (rain >= w.rainNormal * 2 && stage.sensitivity >= 0.6) {
    alerts.push({
      id: 'rain-harvest',
      severity: 'warning',
      title: 'Rain inside the harvest window',
      detail: `${rain} mm is forecast against a ${w.rainNormal} mm normal. Field access, curing and dispatch can slip by 3–5 days, and wet ${crop.name.toLowerCase()} stores badly.`,
    })
  } else if (rain >= w.rainNormal * 1.4) {
    alerts.push({
      id: 'wet-spell',
      severity: 'watch',
      title: 'Wet spell ahead',
      detail: `${rain} mm is expected over seven days (${w.rainNormal} mm normal). Keep harvested produce under cover and check field drainage.`,
    })
  }

  if (w.tmin <= 6 && crop.id !== 'rice') {
    alerts.push({
      id: 'cold-wave',
      severity: w.tmin <= 4 ? 'warning' : 'watch',
      title: w.tmin <= 4 ? 'Ground frost risk' : 'Cold wave nights',
      detail: `Night minimum of ${w.tmin}°C in ${district.name}. ${w.tmin <= 4 ? 'Frost can nip exposed foliage and damage lifting tubers.' : `Cool nights slow ${crop.name.toLowerCase()} growth and keep fog trapped near the canopy.`}`,
    })
  }

  if (w.humidity >= 85 && (crop.id === 'potato' || crop.id === 'mustard')) {
    alerts.push({
      id: 'blight-weather',
      severity: 'watch',
      title: crop.id === 'potato' ? 'Late blight favourable weather' : 'Alternaria favourable weather',
      detail: `${w.humidity}% humidity at ${w.tmin}–${w.tmax}°C for several days. ${crop.id === 'potato' ? 'Late blight spreads fast in foggy, humid weather — scout leaf undersides.' : 'Long leaf wetness invites Alternaria blight — scout lower leaves.'}`,
    })
  }

  if (rain < w.rainNormal * 0.4 && (crop.id === 'wheat' || crop.id === 'mustard' || crop.id === 'rice')) {
    alerts.push({
      id: 'moisture-deficit',
      severity: 'advisory',
      title: 'Soil moisture deficit building',
      detail: `Only ${rain} mm expected against a ${w.rainNormal} mm normal. Plan the next irrigation rather than waiting for rain.`,
    })
  }

  if (rain >= w.rainNormal * 1.8 && crop.id === 'wheat') {
    alerts.push({
      id: 'waterlogging',
      severity: 'advisory',
      title: 'Waterlogging in low fields',
      detail: `${rain} mm over seven days can pool in low-lying patches. Open a shallow drain before the spell arrives.`,
    })
  }

  let dry: { date: string; day: string } | null = null
  for (let i = 0; i < forecast.length - 1; i++) {
    if (forecast[i].rain < 1 && forecast[i + 1].rain < 1) {
      dry = { date: forecast[i].date, day: forecast[i].day }
      break
    }
  }
  const wetHarvest = rainValue >= 0.55 && stage.sensitivity >= 0.6
  const frostRisk = w.tmin <= 4 && (crop.id === 'potato' || crop.id === 'mustard')

  const harvest =
    wetHarvest || frostRisk
      ? {
          headline: dry ? `Lift from ${dry.date} (${dry.day})` : 'No two-day dry window in the forecast',
          detail: wetHarvest
            ? `${rain} mm of rain overlaps the ${stage.label.toLowerCase()} window. Two dry days let skin set and cut curing loss before storage.`
            : `Nights near ${w.tmin}°C can nip exposed ${crop.name.toLowerCase()}. Lift after the cold spell and cure under cover.`,
          window: dry?.date ?? null,
        }
      : {
          headline: 'Harvest window is open',
          detail: `Rain is within normal bounds for ${district.name}. Keep lifted produce under cover and move it within 24 hours.`,
          window: forecast[0]?.date ?? null,
        }

  const irrigation =
    rain >= w.rainNormal * 0.9
      ? {
          headline: 'Hold irrigation this week',
          detail: `${rain} mm is expected over the next seven days (${w.rainNormal} mm normal)${rain > w.rainNormal ? `, ${rain - w.rainNormal} mm above normal` : ''}. Check the top 15 cm before the next turn.`,
        }
      : crop.id === 'wheat'
        ? {
            headline: 'Keep the next irrigation on schedule',
            detail: `${rain} mm forecast against a ${w.rainNormal} mm normal. At ${stage.label.toLowerCase()}, one 50–60 mm irrigation is worth more than waiting for rain that is not coming.`,
          }
        : {
            headline: 'Irrigate lightly if the soil cracks',
            detail: `${rain} mm forecast against a ${w.rainNormal} mm normal. ${crop.name} can ride a short dry spell, but do not let the root zone dry past the wilting point.`,
          }

  const top = [...factors].sort((a, b) => b.points - a.points)[0]

  return {
    score,
    level,
    factors,
    alerts: sortBySeverity(alerts),
    irrigation,
    harvest,
    summary: `${district.name} is ${level.toLowerCase()} climate risk for ${crop.name.toLowerCase()} at ${stage.label.toLowerCase()}. ${top.label} is the largest driver at ${top.points.toFixed(0)} of ${score} points.`,
    stageLabel: stage.label,
  }
}

import {
  COLD_STORAGES,
  CROPS,
  type ColdStorage,
  type Crop,
  type CropId,
  DISTRICT_BY_ID,
  type District,
  type FarmerProfile,
  MANDIS,
  estimatedQty,
  farmerOrigin,
  rain7d,
} from '@/lib/data/up'
import { clamp, inr, signedInr } from '@/lib/format'
import { roadKm } from '@/lib/geo'

import { type ClimateAssessment, assessClimate } from './climate'
import { directOption, nearestMandi, priceBand } from './market'
import { buildResilience, type ResilienceAssessment } from './resilience'
import { type RoutePlan, canColdHold, defaultHoldDays, optimizeRoutes } from './routes'
import { type SpoilageAssessment, assessSpoilage } from './spoilage'

export type ScenarioKey = 'rainDelay' | 'disease' | 'storageAnomaly' | 'priceDip'
export type ScenarioState = Record<ScenarioKey, boolean>

export const DEFAULT_SCENARIOS: ScenarioState = {
  rainDelay: true,
  disease: false,
  storageAnomaly: false,
  priceDip: false,
}

export const SCENARIO_META: Record<ScenarioKey, { label: string; description: string }> = {
  rainDelay: {
    label: 'Rain in harvest window',
    description: 'A wet spell delays lifting by five days and adds field loss.',
  },
  disease: {
    label: 'Late blight outbreak',
    description: 'An untreated foliar disease trims yield and quality.',
  },
  storageAnomaly: {
    label: 'Cold-store excursion',
    description: 'The nearest chamber drifts 5.5°C above its set-point.',
  },
  priceDip: {
    label: 'Local mandi glut',
    description: 'The nearest mandi trades 12% below its weekly average.',
  },
}

export interface ScanContext {
  cropId: CropId
  conditionName: string
  confidence: number
  healthScore: number
}

export interface TwinOrigin {
  lat: number
  lng: number
  label: string
}

export interface TwinBreakdownRow {
  label: string
  note: string
  /** positive = income, negative = cost */
  value: number
}

export interface TwinMoney {
  label: string
  net: number
  qtyQtl: number
  price: number
  mandiName: string
  rows: TwinBreakdownRow[]
}

export interface TwinStage {
  id: string
  label: string
  metric: string
  sub: string
  status: 'ok' | 'watch' | 'alert'
  href: string
}

export interface Intervention {
  id: string
  tone: 'leaf' | 'gold' | 'clay' | 'teal'
  title: string
  detail: string
  value: string
}

export interface TwinResult {
  farmer: FarmerProfile
  crop: Crop
  district: District
  origin: TwinOrigin
  baseQty: number
  climate: ClimateAssessment
  spoilage: SpoilageAssessment
  storage: ColdStorage
  plan: RoutePlan
  nearestMandiName: string
  nearestDistanceKm: number
  resilience: ResilienceAssessment
  baseline: TwinMoney
  optimised: TwinMoney
  gain: number
  gainPct: number
  stages: TwinStage[]
  interventions: Intervention[]
  narrative: string[]
  assumptions: string[]
}

export interface TwinInput {
  farmer: FarmerProfile
  scenarios: ScenarioState
  holdDays?: number
  scan?: ScanContext | null
}

function nearestStorage(origin: TwinOrigin) {
  return COLD_STORAGES.map((storage) => ({ storage, distanceKm: roadKm(origin, storage) })).sort(
    (a, b) => a.distanceKm - b.distanceKm,
  )[0]
}

/**
 * The Farm-to-Market Digital Twin.
 *
 * FARM → CROP HEALTH → CLIMATE RISK → HARVEST → COLD STORAGE →
 * MANDI DISCOVERY → LOGISTICS → ESTIMATED NET REALISATION
 *
 * Each stage is a real engine call; a scenario change re-runs the whole chain
 * and moves the final rupee outcome.
 */
export function runTwin({ farmer, scenarios, holdDays, scan }: TwinInput): TwinResult {
  const district = DISTRICT_BY_ID[farmer.districtId]
  const crop = CROPS[farmer.crop]
  const origin: TwinOrigin = {
    ...farmerOrigin(district),
    label: farmer.village.split(',')[0],
  }

  const baseQty = estimatedQty(farmer)
  const climate = assessClimate(district, crop)
  const rain = rain7d(district)
  const w = district.weather

  const nearest = nearestMandi(origin)
  const nearestSto = nearestStorage(origin)

  const baselineYield = (scenarios.rainDelay ? 0.965 : 1) * (scenarios.disease ? 0.88 : 1)
  const optimisedYield = (scenarios.rainDelay ? 0.98 : 1) * (scenarios.disease ? 0.945 : 1)
  const qtyBaseline = baseQty * baselineYield
  const qtyOptimised = baseQty * optimisedYield

  const nearestPrice = nearest.mandi.prices[farmer.crop]
  const baselinePrice = Math.round(nearestPrice * (scenarios.priceDip ? 0.88 : 1))
  const yardLossPct = crop.perishability * 2.2

  const baselineOption = directOption({
    origin,
    mandi: nearest.mandi,
    cropId: farmer.crop,
    qtyQtl: qtyBaseline,
    price: baselinePrice,
    extraLossPct: yardLossPct,
  })

  const storageNormal = nearestSto.storage
  const storage: ColdStorage = scenarios.storageAnomaly
    ? { ...storageNormal, tempC: Number((storageNormal.tempC + 5.5).toFixed(1)) }
    : storageNormal
  const spoilage = assessSpoilage({ storage, crop })

  const hold = canColdHold(crop) ? (holdDays ?? defaultHoldDays(crop.id)) : 0
  const plan = optimizeRoutes({
    origin,
    cropId: farmer.crop,
    qtyQtl: qtyOptimised,
    holdDays: hold,
    excludeStorageIds: scenarios.storageAnomaly ? [storageNormal.id] : [],
  })
  const best = plan.best

  // ---- crop health -------------------------------------------------------
  const usableScan = scan && scan.cropId === farmer.crop ? scan : null
  const healthScore = usableScan?.healthScore ?? (scenarios.disease ? 48 : 86)
  const cropCondition = usableScan
    ? usableScan.conditionName
    : scenarios.disease
      ? 'Late blight suspected'
      : 'No visible stress'
  const cropConfidence = usableScan
    ? `${usableScan.confidence}% demo confidence`
    : scenarios.disease
      ? 'Scenario stress applied'
      : 'Run CropVision to confirm'

  // ---- KisanScore --------------------------------------------------------
  const band = priceBand(farmer.crop)
  const stability = Math.round(
    clamp(100 - band.spreadPct * 2.3, 25, 94) - (scenarios.priceDip ? 8 : 0),
  )
  const logistics = Math.round(clamp(96 - nearest.distanceKm * 0.35, 40, 96))

  const resilience = buildResilience({
    climateRisk: climate.score,
    cropHealth: healthScore,
    spoilageRisk: spoilage.risk,
    priceStability: stability,
    logisticsAccess: logistics,
    details: {
      climate: `${district.name}: ${climate.level.toLowerCase()} climate risk (${climate.score}/100)`,
      crop: usableScan
        ? `${usableScan.conditionName} · ${usableScan.confidence}% demo confidence`
        : scenarios.disease
          ? 'Late blight scenario active — 12% yield at risk without action'
          : 'No scan on file — healthy crop assumed',
      storage: `${storageNormal.name}: ${spoilage.risk}/100 spoilage risk${
        scenarios.storageAnomaly ? ' during the simulated excursion' : ''
      }`,
      price: `${crop.name} spans ${inr(band.min)}–${inr(band.max)} across ${MANDIS.length} mandis (${band.spreadPct.toFixed(0)}% spread)`,
      logistics: `${nearest.distanceKm} km to ${nearest.mandi.name}; ${Math.round(best.distanceKm)} km on the selected route`,
    },
  })

  // ---- money -------------------------------------------------------------
  const baseline: TwinMoney = {
    label: `Sell at ${nearest.mandi.name} on harvest day`,
    net: baselineOption.net,
    qtyQtl: qtyBaseline,
    price: baselinePrice,
    mandiName: nearest.mandi.name,
    rows: [
      {
        label: 'Gross value',
        note: `${Math.round(qtyBaseline)} qtl × ${inr(baselinePrice)}`,
        value: baselineOption.gross,
      },
      {
        label: 'Transport to market',
        note: `${baselineOption.trips} truck${baselineOption.trips > 1 ? 's' : ''} · ${baselineOption.distanceKm} km`,
        value: -baselineOption.transportCost,
      },
      {
        label: 'Uncovered yard + transit loss',
        note: `${baselineOption.lossPct.toFixed(1)}% of gross`,
        value: -baselineOption.lossCost,
      },
    ],
  }

  const optimisedRows: TwinBreakdownRow[] = [
    {
      label: 'Gross value',
      note: `${Math.round(qtyOptimised)} qtl × ${inr(best.priceApplied)} at ${best.mandi.name}`,
      value: best.gross,
    },
    {
      label: best.kind === 'cold-chain' ? 'Transport · two legs' : 'Transport to market',
      note: `${Math.round(best.distanceKm)} km total`,
      value: -best.transportCost,
    },
  ]
  if (best.kind === 'cold-chain' && best.storage) {
    optimisedRows.push({
      label: 'Cold storage',
      note: `${best.holdDays} days at ${inr(best.storage.ratePerQtlMonth)}/qtl/month`,
      value: -best.storageCost,
    })
  }
  optimisedRows.push({
    label: best.kind === 'cold-chain' ? 'Transit + holding loss' : 'Transit loss',
    note: `${best.lossPct.toFixed(1)}% of gross`,
    value: -best.lossCost,
  })

  const optimised: TwinMoney = {
    label:
      best.kind === 'cold-chain'
        ? `Store ${best.holdDays} days, then ${best.mandi.name}`
        : `Route to ${best.mandi.name}`,
    net: best.net,
    qtyQtl: qtyOptimised,
    price: best.priceApplied,
    mandiName: best.mandi.name,
    rows: optimisedRows,
  }

  const gain = best.net - baselineOption.net
  const gainPct = baseline.net > 0 ? (gain / baseline.net) * 100 : 0

  // ---- interventions -----------------------------------------------------
  const nearestClean = directOption({
    origin,
    mandi: nearest.mandi,
    cropId: farmer.crop,
    qtyQtl: qtyOptimised,
    price: baselinePrice,
  })
  const destinationGain = plan.bestDirect.net - nearestClean.net
  const storageGain = best.net - plan.bestDirect.net

  const interventions: Intervention[] = []

  if (scenarios.storageAnomaly) {
    interventions.push({
      id: 'avoid-storage',
      tone: 'clay',
      title: `Avoid ${storageNormal.name} until it recovers`,
      detail: `${storage.name} reads ${storage.tempC.toFixed(1)}°C in this scenario against a ${crop.storageTemp[0]}–${crop.storageTemp[1]}°C band for ${crop.name.toLowerCase()}. ${
        plan.excludedStorageNames.length
          ? `Routes skip it and use ${best.storage?.name ?? 'the next facility'} instead.`
          : 'Stored grain is less exposed, but the anomaly is logged for the operator.'
      }`,
      value: 'Risk avoided',
    })
  }

  if (scenarios.disease) {
    interventions.push({
      id: 'disease',
      tone: 'clay',
      title: 'Spray within 48 hours and remove infected haulms',
      detail: `${crop.name === 'Potato' ? 'Demo advisory for late blight: Mancozeb 75% WP at 2.5 g/l, repeat in 8–10 days.' : 'Demo advisory: confirm the diagnosis with a local agronomist before spraying.'} Recovering this gets roughly half of the yield at risk back.`,
      value: `+${inr(baseQty * 0.065 * crop.referencePrice)}`,
    })
  }

  if (scenarios.rainDelay) {
    interventions.push({
      id: 'rain-window',
      tone: 'teal',
      title: climate.harvest.window
        ? `Lift in the next dry window (${climate.harvest.window})`
        : 'Wait for a two-day dry window',
      detail: `Field loss is assumed at 3.5% if the crop is lifted wet. Two dry days let the skin set and cuts curing loss before storage — about 1.5% of the crop saved.`,
      value: `+${inr(baseQty * 0.015 * crop.referencePrice)}`,
    })
  }

  if (storageGain > 500) {
    interventions.push({
      id: 'storage',
      tone: 'gold',
      title: `Hold ${best.holdDays} days at ${best.storage?.name}`,
      detail: `${inr(best.storage?.ratePerQtlMonth ?? 0)}/qtl/month, ${Math.round((best.storage?.capacityT ?? 0) - (best.storage?.usedT ?? 0))} t headroom, ${best.storage?.power ?? 'grid'} power. Adds ${inr(storageGain)} over the best direct haul.`,
      value: signedInr(storageGain),
    })
  }

  if (destinationGain > 500) {
    interventions.push({
      id: 'market',
      tone: 'leaf',
      title: `Sell at ${plan.bestDirect.mandi.name}, not ${nearest.mandi.name}`,
      detail: `${inr(plan.bestDirect.priceApplied)}/qtl there against ${inr(baselinePrice)}/qtl at the nearest mandi — ${plan.bestDirect.distanceKm} km away and ${Math.round(plan.bestDirect.distanceKm / 34 + 2)} h of driving.`,
      value: `+${inr(destinationGain)}`,
    })
  }

  interventions.push({
    id: 'climate',
    tone: 'teal',
    title: climate.irrigation.headline,
    detail: climate.irrigation.detail,
    value: 'ClimateGuard',
  })

  // ---- digital-twin stages ----------------------------------------------
  const stages: TwinStage[] = [
    {
      id: 'farm',
      label: 'Farm profile',
      metric: `${farmer.areaHa} ha ${crop.name.toLowerCase()}`,
      sub: `${farmer.village} · ${district.name}`,
      status: 'ok',
      href: '/dashboard/twin',
    },
    {
      id: 'crop',
      label: 'Crop health',
      metric: cropCondition,
      sub: cropConfidence,
      status: healthScore < 50 ? 'alert' : healthScore < 75 ? 'watch' : 'ok',
      href: '/dashboard/cropvision',
    },
    {
      id: 'climate',
      label: 'Climate risk',
      metric: `${climate.score}/100 · ${climate.level}`,
      sub: `${rain} mm rain vs ${w.rainNormal} mm normal`,
      status: climate.score < 45 ? 'ok' : climate.score < 65 ? 'watch' : 'alert',
      href: '/dashboard/climate',
    },
    {
      id: 'harvest',
      label: 'Harvest window',
      metric: scenarios.rainDelay ? 'Delay lifting to the dry window' : climate.harvest.headline,
      sub: climate.harvest.window
        ? `Dry window from ${climate.harvest.window}`
        : 'No two-day dry window in the forecast',
      status: scenarios.rainDelay || climate.harvest.headline !== 'Harvest window is open' ? 'watch' : 'ok',
      href: '/dashboard/climate',
    },
    {
      id: 'storage',
      label: 'Cold storage',
      metric: `${spoilage.risk}/100 · ${spoilage.status}`,
      sub: `${storage.name} · ${storage.tempC.toFixed(1)}°C · ${Math.round(spoilage.utilization * 100)}% full`,
      status: spoilage.risk < 25 ? 'ok' : spoilage.risk < 50 ? 'watch' : 'alert',
      href: '/dashboard/coldchain',
    },
    {
      id: 'mandi',
      label: 'Mandi discovery',
      metric: `${best.mandi.name} · ${inr(best.priceApplied)}/qtl`,
      sub: `vs ${inr(nearestPrice)}/qtl at ${nearest.mandi.name}`,
      status: 'ok',
      href: '/dashboard/mandi',
    },
    {
      id: 'revenue',
      label: 'Net realisation',
      metric: inr(best.net),
      sub: `${signedInr(gain)} against the no-intelligence baseline`,
      status: gain >= 0 ? 'ok' : 'watch',
      href: '/dashboard/routes',
    },
  ]

  // ---- narrative ---------------------------------------------------------
  const narrative: string[] = []

  if (scenarios.rainDelay) {
    const wetForecast = rain >= w.rainNormal * 1.8
    narrative.push(
      wetForecast
        ? `Rain of ${rain} mm (normal ${w.rainNormal} mm) falls inside the ${crop.name.toLowerCase()} harvest window. Lifting on schedule would cost about 3.5% of the crop to field losses; ${climate.harvest.window ? `the next dry window starts ${climate.harvest.window}` : 'no two-day dry window is in the forecast'}.`
        : `A wet spell is modelled inside the ${crop.name.toLowerCase()} harvest window, on top of the ${rain} mm already forecast. Lifting in a dry window keeps about 3.5% of the crop out of field loss.`,
    )
  }
  if (scenarios.disease) {
    narrative.push(
      `${w.humidity}% humidity at ${w.tmin}–${w.tmax}°C is ${crop.id === 'potato' ? 'late blight' : 'foliar disease'} weather. The scenario assumes a 12% yield loss if the crop is left untreated; a 48-hour spray response recovers most of it.`,
    )
  }
  if (scenarios.storageAnomaly) {
    narrative.push(
      `${storageNormal.name} is simulated at ${storage.tempC.toFixed(1)}°C — ${(storage.tempC - crop.storageTemp[1]).toFixed(1)}°C above the ${crop.storageTemp[0]}–${crop.storageTemp[1]}°C band for ${crop.name.toLowerCase()}. The optimiser skips it while the excursion lasts.`,
    )
  }
  if (scenarios.priceDip) {
    narrative.push(
      `${nearest.mandi.name} is absorbing a local glut: its ${crop.name.toLowerCase()} price is assumed 12% below the seven-day average while other mandis hold.`,
    )
  }
  if (narrative.length === 0) {
    narrative.push(
      `No disruption is active. Bhoomi Setu still adds value by moving the lot from ${nearest.mandi.name} to ${best.mandi.name}${
        best.kind === 'cold-chain' ? ` and holding it ${best.holdDays} days in cold storage` : ''
      }.`,
    )
  }

  return {
    farmer,
    crop,
    district,
    origin,
    baseQty,
    climate,
    spoilage,
    storage,
    plan,
    nearestMandiName: nearest.mandi.name,
    nearestDistanceKm: nearest.distanceKm,
    resilience,
    baseline,
    optimised,
    gain,
    gainPct,
    stages,
    interventions,
    narrative,
    assumptions: [
      'Prices, weather, yields and storage readings are illustrative prototype seeds — not live Agmarknet, IMD or IoT feeds.',
      'Net realisation = gross value − transport − storage − estimated transit and spoilage losses.',
      'CropVision uses an on-device colour-signature demo engine and never claims a confirmed diagnosis.',
    ],
  }
}

import { COLD_STORAGES, CROPS, type ColdStorage, type Crop, type CropId, MANDIS, type Mandi } from '@/lib/data/up'
import { inr } from '@/lib/format'
import { type LatLng, roadKm } from '@/lib/geo'

import { compareMandis, transitLossPct, transportFor } from './market'

export type RouteKind = 'direct' | 'cold-chain'

export interface RouteLeg {
  from: string
  to: string
  distanceKm: number
}

export interface RouteWaypoint {
  lat: number
  lng: number
  role: 'farm' | 'storage' | 'mandi'
  label: string
}

export interface RouteOption {
  id: string
  kind: RouteKind
  label: string
  subtitle: string
  mandi: Mandi
  storage?: ColdStorage
  holdDays: number
  waypoints: RouteWaypoint[]
  legs: RouteLeg[]
  distanceKm: number
  qtyQtl: number
  basePrice: number
  priceApplied: number
  priceLiftPct: number
  gross: number
  transportCost: number
  storageCost: number
  lossPct: number
  lossCost: number
  net: number
  netPerQtl: number
  travelH: number
  reasons: string[]
}

export interface RoutePlan {
  origin: RouteWaypoint
  cropId: CropId
  qtyQtl: number
  holdDays: number
  options: RouteOption[]
  best: RouteOption
  bestDirect: RouteOption
  coldHoldAvailable: boolean
  excludedStorageNames: string[]
}

export interface OptimizeInput {
  origin: { lat: number; lng: number; label: string }
  cropId: CropId
  qtyQtl: number
  holdDays?: number
  excludeStorageIds?: string[]
}

/** Only crops with a short ambient shelf life justify a cold-storage hold in this model. */
export function canColdHold(crop: Crop) {
  return crop.perishability >= 0.7
}

export function defaultHoldDays(cropId: CropId) {
  return CROPS[cropId].perishability >= 0.7 ? 30 : 0
}

function coldRoute(
  origin: { lat: number; lng: number; label: string },
  storage: ColdStorage,
  mandi: Mandi,
  crop: Crop,
  qtyQtl: number,
  holdDays: number,
): RouteOption {
  const leg1 = roadKm(origin, storage)
  const leg2 = roadKm(storage, mandi)

  const basePrice = mandi.prices[crop.id]
  // Post-harvest firmness fades after about six weeks as late-crop arrivals reach the mandi.
  const pricedDays = Math.min(holdDays, 45)
  const driftPct = (crop.priceDriftPerWeek * pricedDays) / 7
  const priceApplied = Math.max(1, Math.round((basePrice * (1 + driftPct / 100)) / 5) * 5)

  const t1 = transportFor(qtyQtl, leg1)
  const t2 = transportFor(qtyQtl, leg2)
  const transportCost = t1.cost + t2.cost

  const storageCost = Math.round(storage.ratePerQtlMonth * qtyQtl * (holdDays / 30))

  const holdLoss = crop.perishability * 1.2 * (holdDays / 30)
  const lossPct =
    transitLossPct(crop, leg1, false) + transitLossPct(crop, leg2, true) + holdLoss + 0.15

  const gross = priceApplied * qtyQtl
  const lossCost = (gross * lossPct) / 100
  const net = gross - transportCost - storageCost - lossCost

  const reasons = [
    `Holding ${holdDays} days lets ${crop.name.toLowerCase()} prices ${crop.priceDriftPerWeek >= 0 ? 'firm' : 'ease'} about ${Math.abs(crop.priceDriftPerWeek)}% a week for the first ${pricedDays} days: ${mandi.name} moves from ${inr(basePrice)} to ${inr(priceApplied)}/qtl.${holdDays > pricedDays ? ' Later weeks only add storage cost.' : ''}`,
    `${storage.name} charges ${inr(storageCost)} (${inr(storage.ratePerQtlMonth)}/qtl/month) and keeps spoilage near ${lossPct.toFixed(1)}%, far below ambient transit loss.`,
    `Two short legs — ${leg1} km to the chamber, then ${leg2} km to market — replace one long haul.`,
  ]

  return {
    id: `cold-${storage.id}-${mandi.id}`,
    kind: 'cold-chain',
    label: `Store ${holdDays} days → ${mandi.name}`,
    subtitle: `${storage.name}, ${storage.town}`,
    mandi,
    storage,
    holdDays,
    waypoints: [
      { lat: origin.lat, lng: origin.lng, role: 'farm', label: origin.label },
      { lat: storage.lat, lng: storage.lng, role: 'storage', label: storage.name },
      { lat: mandi.lat, lng: mandi.lng, role: 'mandi', label: mandi.name },
    ],
    legs: [
      { from: origin.label, to: storage.name, distanceKm: leg1 },
      { from: storage.name, to: mandi.name, distanceKm: leg2 },
    ],
    distanceKm: leg1 + leg2,
    qtyQtl,
    basePrice,
    priceApplied,
    priceLiftPct: ((priceApplied - basePrice) / basePrice) * 100,
    gross,
    transportCost,
    storageCost,
    lossPct,
    lossCost,
    net,
    netPerQtl: net / qtyQtl,
    travelH: leg1 / 34 + leg2 / 34 + 3,
    reasons,
  }
}

/**
 * Net Profit Route Optimizer.
 * Ranks direct hauls and cold-store holds by estimated net realisation,
 * not by distance.
 */
export function optimizeRoutes({ origin, cropId, qtyQtl, holdDays, excludeStorageIds = [] }: OptimizeInput): RoutePlan {
  const crop = CROPS[cropId]
  const hold = holdDays ?? defaultHoldDays(cropId)

  const directOptions = compareMandis({ origin, cropId, qtyQtl, limit: 3 }).map<RouteOption>((option) => {
    const perTrip = Math.round(option.transportCost / option.trips)
    return {
      id: `direct-${option.mandi.id}`,
      kind: 'direct',
      label: `Direct to ${option.mandi.name}`,
      subtitle: `${option.distanceKm} km · ${option.trips} truck${option.trips > 1 ? 's' : ''}`,
      mandi: option.mandi,
      holdDays: 0,
      waypoints: [
        { lat: origin.lat, lng: origin.lng, role: 'farm', label: origin.label },
        { lat: option.mandi.lat, lng: option.mandi.lng, role: 'mandi', label: option.mandi.name },
      ],
      legs: [{ from: origin.label, to: option.mandi.name, distanceKm: option.distanceKm }],
      distanceKm: option.distanceKm,
      qtyQtl,
      basePrice: option.price,
      priceApplied: option.price,
      priceLiftPct: 0,
      gross: option.gross,
      transportCost: option.transportCost,
      storageCost: 0,
      lossPct: option.lossPct,
      lossCost: option.lossCost,
      net: option.net,
      netPerQtl: option.netPerQtl,
      travelH: option.travelH,
      reasons: [
        `${inr(option.price)}/qtl at ${option.mandi.name} on ${Math.round(qtyQtl)} qtl gives ${inr(option.gross)} gross.`,
        `Transport: ${option.trips} truck${option.trips > 1 ? 's' : ''} × ${inr(perTrip)} = ${inr(option.transportCost)}.`,
        `Estimated handling and transit loss of ${option.lossPct.toFixed(1)}% costs ${inr(option.lossCost)}.`,
      ],
    }
  })

  const bestDirect = directOptions[0]
  const coldOptions: RouteOption[] = []
  const excludedStorageNames: string[] = []

  if (canColdHold(crop) && hold >= 7) {
    const candidates = [...COLD_STORAGES]
      .filter((s) => {
        if (excludeStorageIds.includes(s.id)) {
          excludedStorageNames.push(s.name)
          return false
        }
        return s.capacityT - s.usedT > qtyQtl * 0.9 // headroom for the whole lot
      })
      .map((storage) => ({ storage, distanceKm: roadKm(origin, storage) }))
      .sort((a, b) => a.distanceKm - b.distanceKm)
      .slice(0, 2)

    candidates.forEach(({ storage }) => {
      const bestDestination = MANDIS.filter((m) => roadKm(storage, m) <= 130)
        .map((mandi) => coldRoute(origin, storage, mandi, crop, qtyQtl, hold))
        .sort((a, b) => b.net - a.net)[0]
      if (bestDestination) coldOptions.push(bestDestination)
    })
  }

  const options = [...directOptions, ...coldOptions].sort((a, b) => b.net - a.net)

  return {
    origin: { lat: origin.lat, lng: origin.lng, role: 'farm', label: origin.label },
    cropId,
    qtyQtl,
    holdDays: hold,
    options,
    best: options[0],
    bestDirect,
    coldHoldAvailable: canColdHold(crop),
    excludedStorageNames,
  }
}

export type { LatLng }

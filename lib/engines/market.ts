import { CROPS, type Crop, type CropId, MANDIS, type Mandi } from '@/lib/data/up'
import { type LatLng, roadKm, travelHours } from '@/lib/geo'

export const TRUCK_CAPACITY_QTL = 90
const LOADING_FEE = 800
const FREIGHT_PER_KM = 30

export interface MarketOption {
  mandi: Mandi
  distanceKm: number
  travelH: number
  trips: number
  price: number
  gross: number
  transportCost: number
  lossPct: number
  lossCost: number
  net: number
  netPerQtl: number
}

export function transportFor(qtyQtl: number, distanceKm: number) {
  const trips = Math.max(1, Math.ceil(qtyQtl / TRUCK_CAPACITY_QTL))
  const perTrip = LOADING_FEE + FREIGHT_PER_KM * distanceKm
  return { trips, perTrip: Math.round(perTrip), cost: Math.round(trips * perTrip) }
}

/** Share of the lot lost to handling, respiration and bruising on the way to market. */
export function transitLossPct(crop: Crop, distanceKm: number, coldChain = false) {
  const hours = travelHours(distanceKm)
  const dailyLoss = crop.perishability * (coldChain ? 0.35 : 2.1)
  const handling = crop.perishability * 0.35
  return Math.min(15, handling + dailyLoss * (hours / 24))
}

export interface DirectOptionInput {
  origin: LatLng
  mandi: Mandi
  cropId: CropId
  qtyQtl: number
  /** override the mandi price (used by scenarios) */
  price?: number
  coldChain?: boolean
  /** extra loss for produce left uncovered before dispatch, % */
  extraLossPct?: number
}

export function directOption({
  origin,
  mandi,
  cropId,
  qtyQtl,
  price: priceOverride,
  coldChain = false,
  extraLossPct = 0,
}: DirectOptionInput): MarketOption {
  const crop = CROPS[cropId]
  const distanceKm = roadKm(origin, mandi)
  const price = priceOverride ?? mandi.prices[cropId]
  const gross = price * qtyQtl
  const { trips, cost: transportCost } = transportFor(qtyQtl, distanceKm)
  const lossPct = transitLossPct(crop, distanceKm, coldChain) + extraLossPct
  const lossCost = (gross * lossPct) / 100
  const net = gross - transportCost - lossCost

  return {
    mandi,
    distanceKm,
    travelH: travelHours(distanceKm),
    trips,
    price,
    gross,
    transportCost,
    lossPct,
    lossCost,
    net,
    netPerQtl: net / qtyQtl,
  }
}

export interface CompareInput {
  origin: LatLng
  cropId: CropId
  qtyQtl: number
  filter?: (mandi: Mandi) => boolean
  /** drop markets further than this road distance */
  maxKm?: number
  limit?: number
}

/** Every mandi ranked by estimated net realisation, best first. */
export function compareMandis({
  origin,
  cropId,
  qtyQtl,
  filter,
  maxKm,
  limit,
}: CompareInput): MarketOption[] {
  const options = MANDIS.filter((mandi) => (filter ? filter(mandi) : true))
    .map((mandi) => directOption({ origin, mandi, cropId, qtyQtl }))
    .filter((option) => (maxKm ? option.distanceKm <= maxKm : true))
    .sort((a, b) => b.net - a.net)

  return typeof limit === 'number' ? options.slice(0, limit) : options
}

/** Nearest mandi to a point, by road distance. */
export function nearestMandi(origin: LatLng) {
  return MANDIS.map((mandi) => ({ mandi, distanceKm: roadKm(origin, mandi) })).sort(
    (a, b) => a.distanceKm - b.distanceKm,
  )[0]
}

export interface PriceBand {
  min: number
  max: number
  median: number
  spreadPct: number
  cheap: Mandi
  rich: Mandi
}

/** Price dispersion for a crop across all tracked mandis. */
export function priceBand(cropId: CropId): PriceBand {
  const sorted = [...MANDIS].sort((a, b) => a.prices[cropId] - b.prices[cropId])
  const prices = sorted.map((m) => m.prices[cropId])
  const mid = Math.floor(prices.length / 2)
  const median = prices.length % 2 ? prices[mid] : (prices[mid - 1] + prices[mid]) / 2
  const min = prices[0]
  const max = prices[prices.length - 1]
  return {
    min,
    max,
    median,
    spreadPct: ((max - min) / median) * 100,
    cheap: sorted[0],
    rich: sorted[sorted.length - 1],
  }
}

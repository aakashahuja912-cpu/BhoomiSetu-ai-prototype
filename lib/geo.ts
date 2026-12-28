export interface LatLng {
  lat: number
  lng: number
}

const EARTH_RADIUS_KM = 6371

/** Great-circle distance between two points, km. */
export function haversineKm(a: LatLng, b: LatLng) {
  const toRad = (deg: number) => (deg * Math.PI) / 180
  const dLat = toRad(b.lat - a.lat)
  const dLng = toRad(b.lng - a.lng)
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(h)))
}

/** Road distance approximated from the great-circle distance (Indian rural network factor). */
export function roadKm(a: LatLng, b: LatLng) {
  return Math.max(1, Math.round(haversineKm(a, b) * 1.27))
}

export function travelHours(distanceKm: number) {
  // 34 km/h average for a loaded light truck on rural roads, plus loading time.
  return distanceKm / 34 + 2
}

export function distanceGap(km: number) {
  return km < 25 ? 'short' : km < 120 ? 'regional' : 'long-haul'
}

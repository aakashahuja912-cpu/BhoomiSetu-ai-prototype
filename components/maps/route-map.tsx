'use client'

import 'leaflet/dist/leaflet.css'

import L from 'leaflet'
import { useEffect, useRef } from 'react'
import { CircleMarker, MapContainer, Marker, Polyline, TileLayer, Tooltip, useMap } from 'react-leaflet'

import type { RouteOption, RoutePlan } from '@/lib/engines/routes'
import { inr } from '@/lib/format'

// Stitch palette: forest green for direct hauls, fresh green for cold-chain legs.
const COLORS = {
  direct: '#1F563B',
  cold: '#3E8E52',
  muted: '#8B9A90',
  gold: '#C9942B',
}

function pinIcon(label: string, tone: 'ink' | 'teal' | 'gold', pulse = false) {
  return L.divIcon({
    className: 'border-0 bg-transparent',
    html: `<div class="map-pin" data-tone="${tone}"${pulse ? ' data-pulse="true"' : ''}><span>${label}</span></div>`,
    iconSize: [30, 30],
    iconAnchor: [15, 28],
    tooltipAnchor: [0, -26],
  })
}

function FitBounds({ points }: { points: [number, number][] }) {
  const map = useMap()
  const key = points.map((point) => point.join(',')).join('|')
  const firstFit = useRef(true)

  useEffect(() => {
    if (points.length === 0) return
    if (points.length === 1) {
      map.setView(points[0], 10)
      return
    }
    const bounds = L.latLngBounds(points)
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (firstFit.current || reduceMotion) {
      map.fitBounds(bounds, { padding: [44, 44], maxZoom: 11 })
      firstFit.current = false
      return
    }
    // Glide to the newly selected route instead of snapping.
    map.flyToBounds(bounds, { padding: [44, 44], maxZoom: 11, duration: 0.8 })
    // Cancel the glide if the panel unmounts mid-animation; Leaflet throws on a detached map otherwise.
    return () => {
      map.stop()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, key])

  return null
}

export default function RouteMap({
  plan,
  selected,
}: {
  plan: RoutePlan
  selected: RouteOption
}) {
  const path = selected.waypoints.map(
    (waypoint) => [waypoint.lat, waypoint.lng] as [number, number],
  )
  const otherMandis = plan.options
    .filter((option) => option.kind === 'direct' && option.mandi.id !== selected.mandi.id)
    .slice(0, 4)

  return (
    <MapContainer
      center={path[0]}
      zoom={9}
      scrollWheelZoom={false}
      className="h-full w-full"
      attributionControl
    >
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      />
      <FitBounds points={path} />

      {otherMandis.map((option) => (
        <CircleMarker
          key={option.mandi.id}
          center={[option.mandi.lat, option.mandi.lng]}
          radius={6}
          pathOptions={{
            color: COLORS.muted,
            fillColor: '#DCE5DC',
            fillOpacity: 0.9,
            weight: 1.5,
          }}
        >
          <Tooltip direction="top" offset={[0, -6]}>
            <span className="font-semibold">{option.mandi.name}</span>
            <br />
            {option.distanceKm} km · net {inr(option.net)}
          </Tooltip>
        </CircleMarker>
      ))}

      <Polyline
        key={`halo-${selected.id}`}
        positions={path}
        pathOptions={{
          color: selected.kind === 'cold-chain' ? COLORS.cold : COLORS.direct,
          weight: 12,
          opacity: 0.16,
          lineCap: 'round',
        }}
      />
      <Polyline
        key={`route-${selected.id}`}
        positions={path}
        pathOptions={{
          color: selected.kind === 'cold-chain' ? COLORS.cold : COLORS.direct,
          weight: 4,
          opacity: 0.95,
          lineCap: 'round',
          className: 'route-line',
        }}
      />

      {selected.waypoints.map((waypoint, index) => (
        <Marker
          key={`${selected.id}-${waypoint.role}-${index}`}
          position={[waypoint.lat, waypoint.lng]}
          icon={pinIcon(
            waypoint.role === 'farm' ? 'F' : waypoint.role === 'storage' ? 'S' : 'M',
            waypoint.role === 'farm' ? 'ink' : waypoint.role === 'storage' ? 'teal' : 'gold',
            waypoint.role === 'mandi',
          )}
        >
          <Tooltip direction="top" offset={[0, -28]}>
            <span className="font-semibold">
              {waypoint.role === 'farm'
                ? 'Farm'
                : waypoint.role === 'storage'
                  ? 'Cold storage'
                  : 'Destination mandi'}
            </span>
            <br />
            {waypoint.label}
          </Tooltip>
        </Marker>
      ))}
    </MapContainer>
  )
}

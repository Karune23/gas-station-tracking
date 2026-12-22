import { useEffect, useMemo, useRef } from 'react'
import { AttributionControl, MapContainer, Marker, TileLayer, ZoomControl, useMap } from 'react-leaflet'
import { divIcon, latLngBounds, type Map as LeafletMap } from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { formatPrice, formatPriceShort } from '../../../utils/format'
import type { Coordinates, Station } from '../types'

const BELGIUM_CENTER: [number, number] = [50.5, 4.47]

// Tuiles OpenStreetMap standard (sans clé). Elles sont adoucies en CSS, et inversées en mode sombre (.map-tiles).
const TILE_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png'
const ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
/** Au-delà de ce rang, une station est un simple point (sinon les prix se chevauchent). */
const PRICE_PIN_COUNT = 10

/** Place occupée par les éléments posés sur la carte (barre, panneau), en px. */
export interface MapInsets {
  top: number
  right: number
  bottom: number
  left: number
}

interface Props {
  origin: Coordinates | null
  stations: Station[]
  cheapestId: string | null
  selectedId: string | null
  onSelect: (id: string) => void
  insets: MapInsets
  dark: boolean
  desktop: boolean
}

type PinVariant = 'cheapest' | 'selected' | 'default' | 'dot'

// Une même icône est réutilisée : sélectionner une station ne recrée pas les 100 marqueurs.
const pinCache = new Map<string, ReturnType<typeof divIcon>>()

function pricePin(price: number, variant: PinVariant) {
  const key = variant === 'dot' ? 'dot' : `${price}|${variant}`
  let icon = pinCache.get(key)
  if (!icon) {
    icon = divIcon({
      className: 'pin-anchor',
      html:
        variant === 'dot'
          ? '<span class="station-dot"></span>'
          : `<span class="price-pin ${variant}">${formatPriceShort(price)}</span>`,
      iconSize: [0, 0],
      iconAnchor: [0, 0],
    })
    pinCache.set(key, icon)
  }
  return icon
}

const userIcon = divIcon({
  className: 'pin-anchor',
  html: '<span class="user-dot"></span>',
  iconSize: [0, 0],
  iconAnchor: [0, 0],
})

export function StationMap({ origin, stations, cheapestId, selectedId, onSelect, insets, dark, desktop }: Props) {
  // Les insets changent souvent (mesure du panneau) : on les lit via une ref pour ne pas recadrer à chaque fois.
  const insetsRef = useRef(insets)
  useEffect(() => {
    insetsRef.current = insets
  }, [insets])

  // `stations` est trié par prix. On dessine les plus chères d'abord, pour que les moins chères soient au-dessus.
  const markers = useMemo(
    () =>
      stations
        .map((station, rank) => {
          const variant: PinVariant =
            station.id === selectedId
              ? 'selected'
              : station.id === cheapestId
                ? 'cheapest'
                : rank < PRICE_PIN_COUNT
                  ? 'default'
                  : 'dot'
          return { station, variant, rank, icon: pricePin(station.price, variant) }
        })
        .reverse(),
    [stations, cheapestId, selectedId],
  )

  return (
    <MapContainer
      center={origin ? [origin.lat, origin.lng] : BELGIUM_CENTER}
      zoom={origin ? 13 : 8}
      className="map"
      zoomSnap={0.25}
      zoomDelta={0.5}
      zoomControl={false}
      attributionControl={false}
    >
      <TileLayer key={dark ? 'dark' : 'light'} url={TILE_URL} attribution={ATTRIBUTION} className={dark ? 'map-tiles is-dark' : 'map-tiles'} />
      <AttributionControl position={desktop ? 'bottomright' : 'topright'} prefix={false} />
      {desktop && <ZoomControl position="bottomright" />}

      <FitToResults origin={origin} stations={stations} insetsRef={insetsRef} />
      <FlyToSelected station={stations.find((s) => s.id === selectedId) ?? null} insetsRef={insetsRef} />

      {markers.map(({ station, variant, rank, icon }) => (
        <Marker
          key={station.id}
          position={[station.lat, station.lng]}
          icon={icon}
          title={`${station.name} – ${formatPrice(station.price)}`}
          zIndexOffset={variant === 'selected' ? 3000 : variant === 'cheapest' ? 2000 : 1000 - rank}
          eventHandlers={{ click: () => onSelect(station.id) }}
        />
      ))}

      {origin && (
        // Au-dessus des points gris et des pastilles ordinaires, sous la moins chère et la sélectionnée.
        <Marker position={[origin.lat, origin.lng]} icon={userIcon} interactive={false} zIndexOffset={1500} />
      )}
    </MapContainer>
  )
}

type InsetsRef = { readonly current: MapInsets }

function paddingOptions(insets: MapInsets) {
  const margin = 28
  return {
    paddingTopLeft: [insets.left + margin, insets.top + margin] as [number, number],
    paddingBottomRight: [insets.right + margin, insets.bottom + margin] as [number, number],
  }
}

/** Recadre sur l'utilisateur et les stations à chaque nouveau résultat. */
function FitToResults({
  origin,
  stations,
  insetsRef,
}: {
  origin: Coordinates | null
  stations: Station[]
  insetsRef: InsetsRef
}) {
  const map = useMap()
  useEffect(() => {
    const points: [number, number][] = stations.map((s) => [s.lat, s.lng])
    if (origin) points.push([origin.lat, origin.lng])
    if (points.length === 0) return
    map.fitBounds(latLngBounds(points), { ...paddingOptions(insetsRef.current), maxZoom: 15 })
  }, [map, origin, stations, insetsRef])
  return null
}

/** Centre la station sélectionnée dans la partie visible de la carte (hors barre et panneau). */
function FlyToSelected({ station, insetsRef }: { station: Station | null; insetsRef: InsetsRef }) {
  const map = useMap()
  useEffect(() => {
    if (!station) return
    const zoom = Math.max(map.getZoom(), 14)
    map.flyTo(visibleCenter(map, [station.lat, station.lng], zoom, insetsRef.current), zoom, { duration: 0.6 })
  }, [map, station, insetsRef])
  return null
}

function visibleCenter(map: LeafletMap, target: [number, number], zoom: number, insets: MapInsets) {
  const shiftX = (insets.left - insets.right) / 2
  const shiftY = (insets.top - insets.bottom) / 2
  const point = map.project(target, zoom).subtract([shiftX, shiftY])
  return map.unproject(point, zoom)
}

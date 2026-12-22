import type { FuelType, SearchArea, StationSearchResult } from '../types'

async function getJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(url, { signal })
  const body: unknown = await response.json().catch(() => null)
  if (!response.ok) {
    const message =
      body && typeof body === 'object' && 'error' in body && typeof body.error === 'string'
        ? body.error
        : `Le serveur a répondu avec une erreur (${response.status}).`
    throw new Error(message)
  }
  return body as T
}

export function fetchFuels(signal?: AbortSignal): Promise<FuelType[]> {
  return getJson<FuelType[]>('/api/fuels', signal)
}

export function fetchStations(
  area: SearchArea,
  fuel: string,
  radiusKm: number,
  signal?: AbortSignal,
): Promise<StationSearchResult> {
  const params = new URLSearchParams({ fuel, radius: String(radiusKm) })
  if ('postalCode' in area) {
    params.set('postalCode', area.postalCode)
  } else {
    params.set('lat', String(area.coordinates.lat))
    params.set('lng', String(area.coordinates.lng))
  }
  return getJson<StationSearchResult>(`/api/stations?${params}`, signal)
}

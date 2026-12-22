// Doivent rester alignés sur backend/src/models/station.ts et backend/src/config/fuelTypes.ts.

export interface FuelType {
  code: string
  label: string
}

export interface Coordinates {
  lat: number
  lng: number
}

export interface Location {
  id: string
  name: string
  postalCode: string
  country: string
}

export interface Station {
  id: string
  name: string
  brand: string
  fuelName: string
  /** Prix en €/L. */
  price: number
  address: string
  postalCode: string
  city: string
  lat: number
  lng: number
  distanceKm: number
  /** AAAA-MM-JJ */
  updatedAt: string | null
  url: string
  logoUrl: string | null
}

export interface StationSearchResult {
  location: Location
  /** Position de l'utilisateur ; null pour une recherche par code postal. */
  origin: Coordinates | null
  fuel: string
  radiusKm: number
  stations: Station[]
  cheapest: Station | null
}

export type SearchArea = { coordinates: Coordinates } | { postalCode: string }

export const RADIUS_OPTIONS_KM = [2, 5, 10] as const

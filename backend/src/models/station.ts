export interface Coordinates {
  lat: number;
  lng: number;
}

/** Localité carbu.com (ex. id "BE_lg_826" pour Liège 4000). */
export interface Location {
  id: string;
  name: string;
  postalCode: string;
  country: string;
}

export interface Station {
  id: string;
  name: string;
  brand: string;
  fuelName: string;
  /** Prix en €/L. */
  price: number;
  address: string;
  postalCode: string;
  city: string;
  lat: number;
  lng: number;
  /** Distance en km depuis le point de recherche. */
  distanceKm: number;
  /** Date de mise à jour du prix au format ISO (AAAA-MM-JJ), si connue. */
  updatedAt: string | null;
  url: string;
  logoUrl: string | null;
}

export interface StationSearchResult {
  location: Location;
  /**
   * Position de l'utilisateur, d'où sont calculées les distances.
   * `null` pour une recherche par code postal : les distances partent alors du centre de la localité.
   */
  origin: Coordinates | null;
  fuel: string;
  radiusKm: number;
  stations: Station[];
  cheapest: Station | null;
}

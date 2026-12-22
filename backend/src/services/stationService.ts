import type { Coordinates, StationSearchResult } from "../models/station.js";
import { distanceKm } from "../utils/distance.js";
import { HttpError } from "../utils/httpError.js";
import { getLocations, getStations, type CarbuLocation } from "./carbuService.js";
import { reverseGeocode } from "./geocodingService.js";

export type SearchArea = { coordinates: Coordinates } | { postalCode: string };

export interface StationSearch {
  area: SearchArea;
  fuel: string;
  radiusKm: number;
}

/** Stations dans le rayon demandé, triées du moins cher au plus cher. */
export async function findCheapestStations({
  area,
  fuel,
  radiusKm,
}: StationSearch): Promise<StationSearchResult> {
  let postalCode: string;
  let placeNames: string[] = [];
  let origin: Coordinates | null = null;

  if ("coordinates" in area) {
    origin = area.coordinates;
    const place = await reverseGeocode(origin);
    if (place.countryCode !== "BE") {
      throw new HttpError(404, "Seules les stations situées en Belgique sont disponibles.");
    }
    postalCode = place.postalCode;
    placeNames = place.placeNames;
  } else {
    postalCode = area.postalCode;
  }

  const locations = await getLocations(postalCode);
  if (locations.length === 0) {
    throw new HttpError(404, `Aucune localité belge trouvée pour le code postal ${postalCode}.`);
  }
  const picked = pickLocation(locations, placeNames);
  const location = {
    id: picked.id,
    name: picked.name,
    postalCode: picked.postalCode,
    country: picked.country,
  };

  const stations = (await getStations(fuel, location))
    .map((station) => ({
      ...station,
      distanceKm: round(origin ? distanceKm(origin, station) : station.distanceKm, 2),
    }))
    .filter((station) => station.distanceKm <= radiusKm)
    .sort((a, b) => a.price - b.price || a.distanceKm - b.distanceKm);

  return { location, origin, fuel, radiusKm, stations, cheapest: stations[0] ?? null };
}

/**
 * Un code postal peut couvrir plusieurs localités (4000 : Glain, Liège, Rocourt).
 * On prend celle dont le nom correspond à la position, sinon la commune principale.
 */
function pickLocation(locations: CarbuLocation[], placeNames: string[]): CarbuLocation {
  const wanted = new Set(placeNames.map(normalize));
  return (
    locations.find((loc) => wanted.has(normalize(loc.name))) ??
    locations.find((loc) => normalize(loc.name) === normalize(loc.municipality)) ??
    locations[0]!
  );
}

function normalize(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function round(value: number, decimals: number): number {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

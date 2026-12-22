import type { Request, Response } from "express";
import { FUEL_TYPES, isFuelCode } from "../config/fuelTypes.js";
import { findCheapestStations, type SearchArea } from "../services/stationService.js";
import { HttpError } from "../utils/httpError.js";

export const ALLOWED_RADII_KM = [2, 5, 10];
const DEFAULT_RADIUS_KM = 5;

export function listFuels(_req: Request, res: Response) {
  res.json(FUEL_TYPES);
}

/** GET /api/stations?lat=&lng=&fuel=E10&radius=5  ou  ?postalCode=4000&fuel=E10 */
export async function searchStations(req: Request, res: Response) {
  const query = req.query as Record<string, string | undefined>;

  const fuel = query.fuel ?? "";
  if (!isFuelCode(fuel)) {
    throw new HttpError(400, `Carburant inconnu. Valeurs possibles : ${FUEL_TYPES.map((f) => f.code).join(", ")}.`);
  }

  const radiusKm = query.radius === undefined ? DEFAULT_RADIUS_KM : Number(query.radius);
  if (!ALLOWED_RADII_KM.includes(radiusKm)) {
    throw new HttpError(400, `Rayon invalide. Valeurs possibles : ${ALLOWED_RADII_KM.join(", ")} km.`);
  }

  const result = await findCheapestStations({ area: parseArea(query), fuel, radiusKm });
  res.json(result);
}

function parseArea(query: Record<string, string | undefined>): SearchArea {
  if (query.postalCode !== undefined) {
    if (!/^\d{4}$/.test(query.postalCode)) {
      throw new HttpError(400, "Le code postal doit contenir 4 chiffres.");
    }
    return { postalCode: query.postalCode };
  }

  const lat = Number(query.lat);
  const lng = Number(query.lng);
  if (
    query.lat === undefined ||
    query.lng === undefined ||
    !Number.isFinite(lat) ||
    !Number.isFinite(lng) ||
    Math.abs(lat) > 90 ||
    Math.abs(lng) > 180
  ) {
    throw new HttpError(400, "Indique une position valide (lat et lng) ou un code postal.");
  }
  return { coordinates: { lat, lng } };
}

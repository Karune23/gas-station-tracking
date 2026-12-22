import type { Coordinates } from "../models/station.js";
import { TtlCache } from "../utils/cache.js";
import { fetchExternal, HttpError } from "../utils/httpError.js";

/** Résultat du géocodage inverse : où se trouve l'utilisateur. */
export interface Place {
  postalCode: string;
  /** Noms possibles de la localité (ville, commune, quartier…), pour choisir la bonne sur carbu.com. */
  placeNames: string[];
  countryCode: string;
}

interface NominatimReverse {
  error?: string;
  address?: Record<string, string | undefined>;
}

const NOMINATIM_URL = "https://nominatim.openstreetmap.org/reverse";
const USER_AGENT = "LeR-pompe-moins-chere/1.0 (projet scolaire)";

// Politique d'usage de Nominatim : au plus 1 requête par seconde.
const MIN_INTERVAL_MS = 1100;
let queue: Promise<unknown> = Promise.resolve();
let lastCallAt = 0;

function throttled<T>(task: () => Promise<T>): Promise<T> {
  const run = queue.then(async () => {
    const wait = lastCallAt + MIN_INTERVAL_MS - Date.now();
    if (wait > 0) await new Promise((resolve) => setTimeout(resolve, wait));
    lastCallAt = Date.now();
    return task();
  });
  queue = run.catch(() => undefined);
  return run;
}

// Coordonnées arrondies à 0,01° (~1 km) : des positions voisines partagent le résultat.
const cache = new TtlCache<Place>(24 * 60 * 60 * 1000);

export function reverseGeocode({ lat, lng }: Coordinates): Promise<Place> {
  const key = `${lat.toFixed(2)},${lng.toFixed(2)}`;
  return cache.getOrLoad(key, () => throttled(() => fetchPlace(lat, lng)));
}

async function fetchPlace(lat: number, lng: number): Promise<Place> {
  const url = new URL(NOMINATIM_URL);
  url.search = new URLSearchParams({
    format: "jsonv2",
    lat: String(lat),
    lon: String(lng),
    zoom: "18",
    addressdetails: "1",
    "accept-language": "fr",
  }).toString();

  const response = await fetchExternal(
    url.toString(),
    { headers: { "User-Agent": USER_AGENT } },
    "Le service de géolocalisation (Nominatim)",
  );
  const data = (await response.json()) as NominatimReverse;
  const address = data.address;
  const postalCode = address?.postcode?.match(/\d{4}/)?.[0];

  if (data.error || !address || !postalCode) {
    throw new HttpError(404, "Impossible de trouver un code postal pour cette position.");
  }

  const placeNames = ["village", "town", "city", "suburb", "city_district", "municipality"]
    .map((field) => address[field])
    .filter((name): name is string => Boolean(name));

  return { postalCode, placeNames, countryCode: (address.country_code ?? "").toUpperCase() };
}

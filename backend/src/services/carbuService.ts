import * as cheerio from "cheerio";
import type { Location, Station } from "../models/station.js";
import { TtlCache } from "../utils/cache.js";
import { fetchExternal } from "../utils/httpError.js";

// Logique reprise de michelheusschen/carbu-hass (licence MIT), réécrite en TypeScript.

const BASE_URL = "https://carbu.com";
const LOGO_BASE_URL = "https://carbucomstatic-5141.kxcdn.com/brandLogo/";
const USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/160.0.0.0 Safari/537.36";
const SERVICE_NAME = "carbu.com";

interface CarbuLocationRow {
  id?: string;
  n?: string;
  pn?: string;
  c?: string;
  pc?: string | number;
}

/** Une localité carbu.com, avec le nom de sa commune (pour choisir la principale). */
export interface CarbuLocation extends Location {
  municipality: string;
}

const locationCache = new TtlCache<CarbuLocation[]>(24 * 60 * 60 * 1000);
// carbu-hass rafraîchit toutes les 2 h ; 30 min reste raisonnable pour le site.
const stationCache = new TtlCache<Station[]>(30 * 60 * 1000);

/** Localités belges correspondant à un code postal. */
export function getLocations(postalCode: string): Promise<CarbuLocation[]> {
  return locationCache.getOrLoad(postalCode, async () => {
    const url = new URL("/commonFunctions/getlocation/controller.getlocation_JSON.php", BASE_URL);
    url.search = new URLSearchParams({ location: postalCode, SHRT: "1" }).toString();

    const response = await fetchExternal(
      url.toString(),
      { headers: { "User-Agent": USER_AGENT } },
      SERVICE_NAME,
    );
    const rows = (await response.json()) as CarbuLocationRow[];

    return (Array.isArray(rows) ? rows : [])
      .filter((row) => row.c === "BE" && String(row.pc) === postalCode && row.id && row.n)
      .map((row) => ({
        id: row.id!,
        name: row.n!,
        postalCode,
        country: "BE",
        municipality: row.pn ?? "",
      }));
  });
}

/** Stations proposant ce carburant autour de la localité (jusqu'à ~10 km de son centre). */
export function getStations(fuel: string, location: Location): Promise<Station[]> {
  return stationCache.getOrLoad(`${fuel}|${location.id}`, async () => {
    const path = [fuel, location.name, location.postalCode, location.id]
      .map(encodeURIComponent)
      .join("/");
    const response = await fetchExternal(
      `${BASE_URL}/belgique/liste-stations-service/${path}`,
      { headers: { "User-Agent": USER_AGENT } },
      SERVICE_NAME,
    );
    return parseStationsHtml(await response.text());
  });
}

export function parseStationsHtml(html: string): Station[] {
  const $ = cheerio.load(html);
  const stations: Station[] = [];

  $("div.stations-grid div[id^=item_]").each((_, element) => {
    const item = $(element);
    const attr = (name: string) => item.attr(`data-${name}`)?.trim() ?? "";

    const id = attr("id");
    const price = Number.parseFloat(attr("price"));
    const lat = Number.parseFloat(attr("lat"));
    const lng = Number.parseFloat(attr("lng"));
    if (!id || !(price > 0) || !Number.isFinite(lat) || !Number.isFinite(lng)) return;

    const [street = "", locality = ""] = attr("address").split(/<br\s*\/?>/i).map((s) => s.trim());
    const localityMatch = locality.match(/^(\d{4})\s*(.*)$/);
    const url = attr("link");
    const brandSlug = url.split("/station/")[1]?.split("/")[0] ?? "";
    const logo = attr("logo");
    const blockText = item.closest(".station-content").text();

    stations.push({
      id,
      name: attr("name"),
      brand: toTitleCase(brandSlug.replace(/-/g, " ")),
      fuelName: attr("fuelname"),
      price: Math.round(price * 1000) / 1000,
      address: street,
      postalCode: localityMatch?.[1] ?? "",
      city: localityMatch?.[2] ?? locality,
      lat,
      lng,
      distanceKm: Number.parseFloat(attr("distance")) || 0,
      updatedAt: parseUpdateDate(blockText),
      url,
      logoUrl: logo ? LOGO_BASE_URL + logo : null,
    });
  });

  return stations;
}

/**
 * "Mise à jour : 21/12/26" → "2026-12-21".
 * Sur la page, la date est répétée sans séparateur ("21/12/2621/12/26") : une année à
 * 4 chiffres n'est acceptée que si elle n'est pas suivie d'un "/".
 */
function parseUpdateDate(text: string): string | null {
  const match = text.match(
    /(?:Update-datum|Mise à jour)\s*:\s*(\d{2})\/(\d{2})\/(\d{4}(?!\/)|\d{2})/,
  );
  if (!match) return null;
  const [, day, month, year] = match;
  const fullYear = year!.length === 2 ? `20${year}` : year;
  return `${fullYear}-${month}-${day}`;
}

function toTitleCase(value: string): string {
  return value.replace(/\b\w/g, (letter) => letter.toUpperCase());
}

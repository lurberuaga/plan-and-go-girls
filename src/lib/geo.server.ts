import { z } from "zod";
import { distanceKm, stopName, type MapStop } from "./geo";

type Point = { lat: number; lon: number };
const nominatim = z.array(z.object({ lat: z.string(), lon: z.string() }));
const photon = z.object({ features: z.array(z.object({ geometry: z.object({ coordinates: z.tuple([z.number(), z.number()]) }) })) });
const valid = (lat: number, lon: number): Point | null => (Number.isFinite(lat) && Number.isFinite(lon) ? { lat, lon } : null);

async function fromNominatim(query: string): Promise<Point | null> {
  const url = new URL("https://nominatim.openstreetmap.org/search");
  url.search = new URLSearchParams({ format: "jsonv2", limit: "1", "accept-language": "es", q: query }).toString();
  const response = await fetch(url, { headers: { "User-Agent": "PlanAndGo/1.0 (planificador de viajes)" }, signal: AbortSignal.timeout(6000) });
  if (!response.ok) throw new Error(`Nominatim respondió ${response.status}`);
  const first = nominatim.parse(await response.json())[0];
  return first ? valid(Number(first.lat), Number(first.lon)) : null;
}

async function fromPhoton(query: string): Promise<Point | null> {
  const url = new URL("https://photon.komoot.io/api/");
  url.search = new URLSearchParams({ q: query, limit: "1" }).toString();
  const response = await fetch(url, { signal: AbortSignal.timeout(6000) });
  if (!response.ok) throw new Error(`Photon respondió ${response.status}`);
  const first = photon.parse(await response.json()).features[0];
  return first ? valid(first.geometry.coordinates[1], first.geometry.coordinates[0]) : null;
}

/** Busca un sitio en OpenStreetMap; si el buscador principal falla o está saturado, prueba con el de reserva. */
async function find(query: string): Promise<Point | null> {
  try {
    return await fromNominatim(query);
  } catch (error) {
    console.error("Buscador de mapas principal no disponible, se usa el de reserva", error);
    return fromPhoton(query);
  }
}

/** Centro del destino, para abrir el mapa enseguida. */
export async function locateCity(city: string, country: string): Promise<{ ok: true; center: Point | null } | { ok: false }> {
  try {
    return { ok: true, center: await find([city, country].filter(Boolean).join(", ")) };
  } catch (error) {
    console.error("No se pudo situar el destino en el mapa", error);
    return { ok: false };
  }
}

/**
 * Sitúa un plan del día en el mapa. Solo devuelve sitios encontrados cerca del destino:
 * lo que no se reconoce no se inventa, y un fallo del buscador deja ese plan sin situar.
 */
export async function locateStop(city: string, center: Point, item: string, index: number): Promise<MapStop | null> {
  const name = stopName(item);
  if (!name) return null;
  try {
    const place = await find(`${name}, ${city}`);
    return place && distanceKm(center, place) <= 120 ? { index, name, ...place } : null;
  } catch (error) {
    console.error("No se pudo situar un plan en el mapa", error);
    return null;
  }
}

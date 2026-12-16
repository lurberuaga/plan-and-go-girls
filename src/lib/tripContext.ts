import { useRouterState } from "@tanstack/react-router";
import { useAppState, type Trip } from "./store";

/** Buscador `?viaje=<id>`: las secciones abiertas desde un viaje guardan y filtran para ese viaje. */
export type TripSearch = { viaje?: string; destino?: string; ida?: string; vuelta?: string };
export function tripSearch(s: Record<string, unknown>): TripSearch {
  return {
    ...(typeof s["viaje"] === "string" && s["viaje"] ? { viaje: s["viaje"] } : {}),
    ...(typeof s["destino"] === "string" && s["destino"] ? { destino: s["destino"].slice(0, 60) } : {}),
    ...(typeof s["ida"] === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s["ida"]) ? { ida: s["ida"] } : {}),
    ...(typeof s["vuelta"] === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s["vuelta"]) ? { vuelta: s["vuelta"] } : {}),
  };
}

export function useTripFromSearch(): Trip | undefined {
  const viaje = useRouterState({ select: (s) => (s.location.search as Record<string, unknown>)["viaje"] });
  const { trips } = useAppState();
  return typeof viaje === "string" ? trips.find((t) => t.id === viaje) : undefined;
}

export const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();

/** ¿La ciudad del sitio coincide con el destino del viaje? ("Londres, Reino Unido" ~ "Londres") */
export function sameCity(placeCity: string, tripCity: string) {
  const a = norm(placeCity.split(",")[0] ?? placeCity);
  const b = norm(tripCity);
  return a === b || a.startsWith(b) || b.startsWith(a);
}

/** Intereses que se pueden elegir al crear un viaje: son los tipos de plan de Actividades. */
export const TRIP_INTERESTS = [
  "Playa", "Cultura", "Gastronomía", "Aventura", "Naturaleza", "Ocio nocturno", "Deporte", "Compras",
  "Museos", "Historia", "Arte", "Arquitectura", "Música y conciertos", "Festivales", "Senderismo", "Montaña", "Nieve",
  "Relax y bienestar", "Fotografía", "Mercados", "Vida local", "Planes en familia", "Escapada romántica", "Parques temáticos", "Animales",
] as const;

/** Otros nombres (tipos de plan, respuestas del cuestionario) que equivalen a intereses de un viaje. */
const INTEREST_ALIASES: Record<string, string[]> = {
  Familias: ["Planes en familia"], "Cultura y Museos": ["Cultura", "Museos"], "Playa y Relax": ["Playa", "Relax y bienestar"],
  "Vida nocturna": ["Ocio nocturno"], "Aventura y Naturaleza": ["Aventura", "Naturaleza"], Relax: ["Relax y bienestar"],
};
/** Convierte etiquetas de una experiencia o destino en intereses válidos de "Crear viaje" (sin repetir). */
export function toTripInterests(labels: string[]): string[] {
  const all = labels.flatMap((l) => INTEREST_ALIASES[l] ?? [l]);
  return [...new Set(all)].filter((i) => (TRIP_INTERESTS as readonly string[]).includes(i));
}

/** Tipos de plan de Actividades que corresponden a cada interés (los 8 primeros coinciden tal cual). */
const INTEREST_TYPES: Record<string, string[]> = {
  Museos: ["Cultura"], Historia: ["Cultura"], Arte: ["Cultura"], Arquitectura: ["Cultura"], Fotografía: ["Cultura", "Naturaleza"],
  "Música y conciertos": ["Ocio nocturno"], Festivales: ["Ocio nocturno"],
  Senderismo: ["Naturaleza", "Aventura"], Montaña: ["Naturaleza", "Aventura"], Nieve: ["Deporte", "Aventura"],
  "Relax y bienestar": ["Naturaleza"], Mercados: ["Gastronomía"], "Vida local": ["Gastronomía", "Cultura"],
  "Planes en familia": ["Familias"], "Parques temáticos": ["Familias"], Animales: ["Familias", "Naturaleza"],
  "Escapada romántica": ["Gastronomía", "Cultura"],
};
/** Tipos de actividad (sin repetir) para una lista de intereses. */
export function activityTypesFor(interests: string[]): string[] {
  return [...new Set(interests.flatMap((i) => INTEREST_TYPES[i] ?? [i]))];
}
export function interestsOf(t: Pick<Trip, "interests">): string[] {
  return t.interests.split(",").map((s) => s.trim()).filter((s) => (TRIP_INTERESTS as readonly string[]).includes(s));
}

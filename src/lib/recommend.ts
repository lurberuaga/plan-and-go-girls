import { activities, restaurants, type Place } from "./data";
import type { PendingItem, Trip } from "./store";
import { norm, sameCity, toTripInterests } from "./tripContext";

/** Qué ofrece cada destino, con las mismas palabras que la encuesta inicial. */
const TAGS: Record<string, string[]> = {
  lisboa: ["Gastronomía", "Cultura y Museos", "Playa y Relax"],
  londres: ["Cultura y Museos", "Compras", "Vida nocturna"],
  paris: ["Cultura y Museos", "Gastronomía", "Compras"],
  roma: ["Cultura y Museos", "Gastronomía"],
  madrid: ["Cultura y Museos", "Vida nocturna", "Gastronomía"],
  croacia: ["Playa y Relax", "Aventura y Naturaleza"],
  praga: ["Cultura y Museos", "Vida nocturna"],
  marrakech: ["Compras", "Gastronomía", "Aventura y Naturaleza"],
};

/** Intereses de "Crear viaje" que corresponden a un destino recomendado. */
export function destinationInterests(destId: string): string[] {
  return toTripInterests(TAGS[destId] ?? []);
}

type Dest = { id: string; city: string; country: string; bestMonths: number[] };
export type Ranked<T> = T & { reason: string };

/**
 * Ordena las recomendaciones: primero las que encajan con los intereses de la encuesta,
 * luego las que están en buena época (mes actual) y al final los sitios donde ya has estado.
 */
export function rankDestinations<T extends Dest>(list: T[], opts: { interests: string[]; month: number; trips: Pick<Trip, "city" | "country" | "status">[] }): Ranked<T>[] {
  const visited = (d: Dest) => opts.trips.some((t) => t.status === "pasado" && [t.city, t.country].some((x) => norm(x).includes(norm(d.city)) || norm(x).includes(norm(d.country))));
  return list
    .map((d, i) => {
      const hits = (TAGS[d.id] ?? []).filter((t) => opts.interests.includes(t));
      const season = d.bestMonths.includes(opts.month);
      const seen = visited(d);
      const score = hits.length * 3 + (season ? 2 : 0) - (seen ? 4 : 0);
      const reason = seen ? "Ya has estado" : hits[0] ? `Por tu interés en ${hits[0].toLowerCase()}` : season ? "Buena época para ir" : "";
      return { d, i, score, reason };
    })
    .toSorted((a, b) => b.score - a.score || a.i - b.i)
    .map(({ d, reason }) => ({ ...d, reason }));
}

/** Planes recomendados de un destino: sus actividades y restaurantes (máximo 4). */
export function destinationPlans(city: string): (Place & { kind: "actividad" | "restaurante" })[] {
  return [
    ...activities.filter((p) => sameCity(p.city, city)).map((p) => ({ ...p, kind: "actividad" as const })),
    ...restaurants.filter((p) => sameCity(p.city, city)).map((p) => ({ ...p, kind: "restaurante" as const })),
  ].slice(0, 4);
}

/** Lo que se guarda en el viaje al añadir o crear desde una recomendación: sus planes (o la escapada si no hay planes). */
export function destinationItems(d: { city: string; title: string }): PendingItem[] {
  const plans = destinationPlans(d.city);
  return plans.length
    ? plans.map((p) => ({ kind: p.kind, title: p.name, detail: p.city, ...(p.price > 0 ? { price: p.price, pricePerPerson: true } : {}) }))
    : [{ kind: "plan", title: `Escapada a ${d.city}`, detail: d.title }];
}

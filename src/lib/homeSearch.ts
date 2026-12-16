import { activities, activityOffers, destinations, flightOffers, groupTrips, restaurants } from "./data";
import { norm, sameCity } from "./tripContext";

export type SearchKind = "destino" | "transporte" | "hotel" | "coche" | "restaurante" | "actividad" | "oferta" | "grupo";
export type SearchResult = { kind: SearchKind; id: string; name: string; sub: string; city?: string };
export type SearchSection = { kind: SearchKind; label: string; results: SearchResult[] };

const LABELS: Record<SearchKind, string> = {
  destino: "Destino",
  transporte: "Transporte",
  hotel: "Hoteles",
  coche: "Coches",
  restaurante: "Restaurantes",
  actividad: "Actividades",
  oferta: "Ofertas",
  grupo: "Viajes en grupo",
};
const ORDER: SearchKind[] = ["destino", "transporte", "hotel", "coche", "restaurante", "actividad", "oferta", "grupo"];

/**
 * Buscador del inicio: con un destino sale todo lo relacionado con él (cómo llegar, hoteles, coches,
 * restaurantes, actividades, ofertas y viajes en grupo), agrupado y sin tener que elegir el tipo.
 */
export function homeSearch(text: string): SearchSection[] {
  const query = norm(text);
  if (!query) return [];
  const has = (...parts: (string | undefined)[]) => norm(parts.filter(Boolean).join(" ")).includes(query);
  const places = destinations.filter((d) => has(d.city, d.country));
  /** Lo que está en un destino encontrado también cuenta, aunque su nombre no lleve la búsqueda. */
  const inPlace = (city: string | undefined) => !!city && places.some((d) => sameCity(city, d.city));

  const all: SearchResult[] = [
    ...places.flatMap((d): SearchResult[] => [
      { kind: "destino", id: d.id, name: d.city, sub: d.country },
      { kind: "transporte", id: d.id, name: `Cómo llegar a ${d.city}`, sub: "Avión, tren, autobús o barco", city: d.city },
      { kind: "hotel", id: d.id, name: `Hoteles en ${d.city}`, sub: d.country, city: d.city },
      { kind: "coche", id: d.id, name: `Coches de alquiler en ${d.city}`, sub: d.country, city: d.city },
    ]),
    ...restaurants.filter((r) => has(r.name, r.city) || inPlace(r.city)).map((r): SearchResult => ({ kind: "restaurante", id: r.id, name: r.name, sub: r.city })),
    ...activities.filter((a) => has(a.name, a.city) || inPlace(a.city)).map((a): SearchResult => ({ kind: "actividad", id: a.id, name: a.name, sub: a.city })),
    ...[...flightOffers, ...activityOffers]
      .filter((o) => has(o.title, o.subtitle, o.city, o.country) || inPlace(o.city))
      .map((o): SearchResult => ({ kind: "oferta", id: o.id, name: o.title, sub: `${o.subtitle} · ${o.price} €` })),
    ...groupTrips.filter((g) => has(g.city, g.country) || inPlace(g.city)).map((g): SearchResult => ({ kind: "grupo", id: g.id, name: `Viaje en grupo a ${g.city}`, sub: `${g.dates} · ${g.days} días` })),
  ];
  return ORDER.map((kind) => ({ kind, label: LABELS[kind], results: all.filter((r) => r.kind === kind) })).filter((s) => s.results.length > 0);
}

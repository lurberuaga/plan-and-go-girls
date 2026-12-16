import type { Place } from "./data";
import { formatRange, type Trip, type TripDay } from "./store";
import { activityTypesFor, interestsOf, sameCity } from "./tripContext";

/** Número real de días del viaje (de la ida a la vuelta, ambos incluidos). */
export function tripDays(start: string, end: string): number {
  const ms = new Date(`${end}T00:00:00Z`).getTime() - new Date(`${start}T00:00:00Z`).getTime();
  const days = Math.round(ms / 86_400_000) + 1;
  return Number.isFinite(days) ? Math.max(1, days) : 1;
}

/** La generación de una propuesta se limita a 7 días; la duración del viaje no se recorta. */
export function tripLength(start: string, end: string): number {
  return Math.min(7, tripDays(start, end));
}

/** Al editar fechas, el itinerario conserva sus planes y se adapta al nuevo número de días. */
export function reconcileDays(days: TripDay[], start: string, end: string): TripDay[] {
  const n = tripDays(start, end);
  return Array.from({ length: n }, (_, i) => days[i] ? { ...days[i], title: `Día ${i + 1}` } : { title: `Día ${i + 1}`, items: [] });
}

const freePlans = [
  "Paseo libre por el centro histórico",
  "Mirador o parque para ver el atardecer",
  "Mercado local y compras de recuerdos",
  "Tarde libre para descansar",
];

/**
 * Itinerario de ejemplo que "hace la IA": reparte los planes guardados, las actividades
 * de la ciudad (primero las de tus intereses) y los restaurantes por días.
 */
export function buildItinerary(trip: Pick<Trip, "city" | "start" | "end" | "interests" | "saved">, activities: Place[], restaurants: Place[]): TripDay[] {
  const n = tripLength(trip.start, trip.end);
  const likes = activityTypesFor(interestsOf(trip));
  const acts = activities
    .filter((a) => sameCity(a.city, trip.city))
    .toSorted((a, b) => Number(likes.some((l) => (b.facets["tipo"] ?? []).includes(l))) - Number(likes.some((l) => (a.facets["tipo"] ?? []).includes(l))));
  const rests = restaurants.filter((r) => sameCity(r.city, trip.city));
  const savedActs = trip.saved.filter((s) => s.kind === "actividad" || s.kind === "oferta" || s.kind === "plan").map((s) => s.title);
  const savedRests = trip.saved.filter((s) => s.kind === "restaurante").map((s) => s.title);
  const morning = [...savedActs, ...acts.map((a) => a.name).filter((x) => !savedActs.includes(x))];
  const lunch = [...savedRests, ...rests.map((r) => r.name).filter((x) => !savedRests.includes(x))];
  const transport = trip.saved.find((s) => s.kind === "vuelo" || s.kind === "transporte");
  const hotel = trip.saved.find((s) => s.kind === "hotel");

  return Array.from({ length: n }, (_, i) => {
    const items: string[] = [];
    if (i === 0) {
      items.push(transport ? `Llegada · ${transport.title}` : `Llegada a ${trip.city}`);
      items.push(hotel ? `Check-in en ${hotel.title}` : "Check-in en el alojamiento");
    }
    const m = morning[i];
    items.push(m ? `10:00 ${m}` : `10:00 ${freePlans[i % freePlans.length]}`);
    const l = lunch[i];
    items.push(l ? `14:00 Comida en ${l}` : "14:00 Comida de cocina local");
    const extra = morning[n + i];
    items.push(extra ? `17:00 ${extra}` : `17:00 ${freePlans[(i + 1) % freePlans.length]}`);
    if (i === n - 1 && n > 1) items.push(`Vuelta a casa`);
    return { title: `Día ${i + 1}`, items };
  });
}

/** Texto del itinerario para compartir. */
export function itineraryText(t: Trip): string {
  return [`${t.city} · ${formatRange(t.start, t.end)}`, ...t.days.map((d) => `${d.title}:\n${d.items.map((i) => `• ${i}`).join("\n")}`)].join("\n\n");
}

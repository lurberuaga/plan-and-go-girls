import { activities, restaurants, type groupTrips } from "./data";
import { buildItinerary } from "./itinerary";
import { nextDates, type SavedItem, type Trip, type TripDay } from "./store";
import { toTripInterests } from "./tripContext";

type GroupTrip = (typeof groupTrips)[number];

/** Lo que queda guardado en el viaje: el precio es por persona y se multiplica por las personas del viaje. */
export function groupTripItem(g: GroupTrip): Omit<SavedItem, "id"> {
  return { kind: "grupo", title: `Viaje en grupo a ${g.city}`, detail: `${g.dates} · ${g.price}€ por persona`, price: g.price, pricePerPerson: true };
}

/** Datos con los que "Crear viaje" sale ya relleno: destino, país, fechas, personas e intereses del viaje organizado. */
export function groupTripPrefill(g: GroupTrip, today: string) {
  const d = nextDates(g.startMD, g.endMD, today);
  const interests = toTripInterests(g.tags);
  return { ciudad: g.city, pais: g.country, ida: d.start, vuelta: d.end, quien: "grupo", personas: String(g.people), ...(interests.length ? { intereses: interests.join(",") } : {}) };
}

/** Un viaje organizado es un viaje propio: si ya se creó, se abre ese en vez de duplicarlo. */
export function tripForGroupTrip(trips: Trip[], g: GroupTrip): Trip | undefined {
  const title = groupTripItem(g).title;
  return trips.find((t) => t.saved.some((s) => s.kind === "grupo" && s.title === title));
}

/** Programa día a día del viaje organizado: el mismo que queda guardado en el viaje al crearlo con sus intereses. */
export function groupTripProgram(g: GroupTrip, today: string): TripDay[] {
  const d = nextDates(g.startMD, g.endMD, today);
  return buildItinerary({ city: g.city, start: d.start, end: d.end, interests: toTripInterests(g.tags).join(", "), saved: [] }, activities, restaurants);
}

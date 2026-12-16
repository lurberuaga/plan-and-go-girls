import { tripDays } from "./itinerary";
import type { Trip } from "./store";

const plain = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

/**
 * Estadísticas del perfil: solo cuenta lo ya viajado. Un viaje pasado suma todos sus días;
 * uno en curso, los días hasta hoy; los que aún no han empezado no cuentan.
 */
export function travelStats(trips: Pick<Trip, "city" | "country" | "start" | "end">[], today: string): { countries: number; cities: number; days: number } {
  const started = trips.filter((t) => t.start && t.end && t.start <= today && t.end >= t.start);
  const countries = new Set(started.map((t) => plain(t.country)).filter(Boolean));
  const cities = new Set(started.map((t) => plain(t.city)).filter(Boolean));
  const days = started.reduce((n, t) => n + tripDays(t.start, t.end < today ? t.end : today), 0);
  return { countries: countries.size, cities: cities.size, days };
}

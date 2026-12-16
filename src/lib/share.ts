import { isRecord } from "./utils";
import type { Trip, TripDay } from "./store";

export type SharedTrip = {
  v: 1;
  city: string;
  country: string;
  start: string;
  end: string;
  days: TripDay[];
  /** Solo en el enlace de "compartir la organización": lo elegido para el viaje (apartado, nombre y detalle). */
  people?: number;
  saved?: { kind: string; title: string; detail: string }[];
};

/**
 * El enlace lleva destino, fechas e itinerario. Con `organization` añade lo elegido para el viaje
 * (transporte, alojamiento, actividades, restaurantes). Nunca lleva documentos, notas ni gastos.
 */
export function encodeSharedTrip(trip: Pick<Trip, "city" | "country" | "start" | "end" | "days"> & Partial<Pick<Trip, "saved" | "people">>, opts: { organization?: boolean } = {}): string {
  const shared: SharedTrip = {
    v: 1, city: trip.city, country: trip.country, start: trip.start, end: trip.end, days: trip.days,
    ...(opts.organization ? { people: trip.people ?? 1, saved: (trip.saved ?? []).slice(0, 100).map((s) => ({ kind: s.kind, title: s.title, detail: s.detail ?? "" })) } : {}),
  };
  const bytes = new TextEncoder().encode(JSON.stringify(shared));
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
}

/** Lee datos no confiables del enlace y rechaza cualquier contenido incompleto. */
export function decodeSharedTrip(code: string): SharedTrip | null {
  try {
    if (!code || code.length > 100_000 || !/^[A-Za-z0-9_-]+$/.test(code)) return null;
    const base64 = code.replaceAll("-", "+").replaceAll("_", "/");
    const binary = atob(base64);
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    const raw: unknown = JSON.parse(new TextDecoder().decode(bytes));
    if (!isRecord(raw)) return null;
    const value = raw;
    const days = value["days"];
    if (
      value["v"] !== 1 ||
      typeof value["city"] !== "string" || !value["city"] ||
      typeof value["country"] !== "string" ||
      typeof value["start"] !== "string" ||
      typeof value["end"] !== "string" ||
      !Array.isArray(days) || days.length > 400
    ) return null;
    const cleanDays: TripDay[] = [];
    for (const day of days) {
      if (!isRecord(day)) return null;
      const title = day["title"];
      const items: unknown = day["items"];
      if (typeof title !== "string" || !Array.isArray(items) || items.length > 100) return null;
      const texts = items.filter((text): text is string => typeof text === "string");
      if (texts.length !== items.length) return null;
      cleanDays.push({ title, items: texts });
    }
    const saved = value["saved"];
    const cleanSaved: { kind: string; title: string; detail: string }[] = [];
    if (saved !== undefined) {
      if (!Array.isArray(saved) || saved.length > 100) return null;
      for (const s of saved) {
        if (!isRecord(s)) return null;
        const kind = s["kind"];
        const title = s["title"];
        const detail = s["detail"];
        if (typeof kind !== "string" || typeof title !== "string" || typeof detail !== "string") return null;
        cleanSaved.push({ kind, title, detail });
      }
    }
    const people = value["people"];
    return {
      ...(saved !== undefined ? { saved: cleanSaved } : {}),
      ...(typeof people === "number" && Number.isFinite(people) && people > 0 ? { people: Math.round(people) } : {}),
      v: 1,
      city: value["city"],
      country: value["country"],
      start: value["start"],
      end: value["end"],
      days: cleanDays,
    };
  } catch {
    return null;
  }
}

import { checklist } from "./data";
import type { IconName } from "./icons";
import type { Trip } from "./store";

const norm = (value: string) => value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();

export type PackGroup = { title: string; icon: IconName; items: string[] };

const UK = /londres|reino unido|edimburgo|escocia/;
const US = /vegas|estados unidos|nueva york/;
const SOUTH = /rio|brasil|argentina|australia|chile/;
const OUTSIDE_EUROPE = /vegas|estados unidos|nueva york|rio|brasil|marrakech|marruecos|argentina|australia|chile|japon|tailandia/;

/** Lista de equipaje adaptada al destino, la época y las personas del viaje. */
export function packingList(trip: Pick<Trip, "city" | "country" | "start" | "people" | "interests"> & { group?: boolean }): PackGroup[] {
  const place = norm(`${trip.city} ${trip.country}`);
  let month = Number(trip.start.split("-")[1]) || 0;
  if (month && SOUTH.test(place)) month = ((month + 5) % 12) + 1; // estaciones al revés
  const season = !month ? "templado" : month >= 6 && month <= 9 ? "calor" : month >= 11 || month <= 3 ? "frio" : "templado";
  const interests = trip.interests.split(",").map((interest) => interest.trim()).filter(Boolean);
  const interestedIn = (...options: string[]) => options.some((option) => interests.includes(option));
  const [docs, clothes, tech] = checklist;

  const docItems = [
    UK.test(place) || OUTSIDE_EUROPE.test(place) ? "Pasaporte en vigor" : "Pasaporte o DNI",
    OUTSIDE_EUROPE.test(place) ? "Seguro de viaje y médico" : "Tarjeta sanitaria europea",
    ...(US.test(place) ? ["Autorización ESTA"] : []),
    "Reservas impresas o en el móvil",
    "Tarjeta de crédito y algo de efectivo",
    ...(trip.people >= 3 || trip.group ? ["Bote común o app para repartir gastos"] : []),
  ];

  const clothesItems = [
    ...(season === "frio" ? ["Abrigo e impermeable", "Gorro, bufanda y guantes"] : season === "calor" ? ["Ropa ligera y transpirable", "Gorra y gafas de sol", "Protector solar"] : ["Chaqueta ligera", "Paraguas plegable"]),
    "Calzado cómodo",
    ...(season === "calor" || interests.includes("Playa") ? ["Bañador y toalla"] : []),
    ...(interestedIn("Aventura", "Naturaleza", "Deporte", "Senderismo", "Montaña", "Nieve") ? ["Botas o zapatillas de senderismo", "Mochila pequeña y cantimplora"] : []),
    ...(interestedIn("Ocio nocturno", "Música y conciertos", "Festivales") ? ["Ropa para salir de noche"] : []),
    "Pijama",
  ];

  const techItems = [
    "Cargador y batería externa",
    ...(UK.test(place) ? ["Adaptador de enchufe tipo G"] : US.test(place) ? ["Adaptador de enchufe tipo A/B"] : OUTSIDE_EUROPE.test(place) ? ["Adaptador de enchufe universal"] : []),
    "Auriculares",
    "Neceser y medicinas",
  ];

  return [
    { title: docs?.title ?? "Documentos e imprescindibles", icon: docs?.icon ?? "badge", items: docItems },
    { title: clothes?.title ?? "Ropa y clima", icon: clothes?.icon ?? "checkroom", items: clothesItems },
    { title: tech?.title ?? "Tecnología y otros", icon: tech?.icon ?? "devices", items: techItems },
  ];
}

/** Cuántos elementos de la lista están marcados (ignora marcas de listas antiguas). */
export function packedCount(groups: PackGroup[], checked: string[]): number {
  return groups.reduce((n, g) => n + g.items.filter((i) => checked.includes(`${g.title}:${i}`)).length, 0);
}

/** El paso de equipaje solo está completo cuando todas las casillas actuales lo están. */
export function packingComplete(trip: Parameters<typeof packingList>[0], checked: string[]): boolean {
  const groups = packingList(trip);
  const total = groups.reduce((count, group) => count + group.items.length, 0);
  return total > 0 && packedCount(groups, checked) === total;
}

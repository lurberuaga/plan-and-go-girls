import type { IconName } from "./icons";

/** Un grupo de filtros (p. ej. "Tipo de cocina"). Dentro de un grupo vale cualquiera de las opciones; entre grupos, todas. */
export type FilterGroup = { id: string; label: string; icon?: IconName; options: string[]; single?: boolean };
export type FilterSelection = Record<string, string[]>;

export function toggleOption(sel: FilterSelection, group: FilterGroup, option: string): FilterSelection {
  const current = sel[group.id] ?? [];
  const has = current.includes(option);
  const next = group.single ? (has ? [] : [option]) : has ? current.filter((o) => o !== option) : [...current, option];
  return { ...sel, [group.id]: next };
}

export function countActive(sel: FilterSelection): number {
  return Object.values(sel).reduce((n, v) => n + v.length, 0);
}

/** Aplica la selección: un elemento pasa si, en cada grupo con algo marcado, tiene al menos una de las opciones marcadas. */
export function applyFilters<T>(items: T[], sel: FilterSelection, valuesOf: (item: T, groupId: string) => string[]): T[] {
  const active = Object.entries(sel).filter(([, v]) => v.length > 0);
  if (active.length === 0) return items;
  return items.filter((item) =>
    active.every(([groupId, wanted]) => {
      const values = valuesOf(item, groupId);
      return wanted.some((w) => values.includes(w));
    }),
  );
}

export type SortOption<T> = { label: string; compare?: (a: T, b: T) => number };
export function sortItems<T>(items: T[], options: SortOption<T>[], label: string): T[] {
  const cmp = options.find((o) => o.label === label)?.compare;
  return cmp ? [...items].toSorted(cmp) : items;
}

/** "4,5 o más" incluye también "4 o más", etc. */
export const ratingOptions = ["4,8 o más", "4,5 o más", "4 o más"];
export function ratingValues(rating: number): string[] {
  const out: string[] = [];
  if (rating >= 4.8) out.push("4,8 o más");
  if (rating >= 4.5) out.push("4,5 o más");
  if (rating >= 4) out.push("4 o más");
  return out;
}

/** Devuelve la etiqueta de la franja de precio en la que cae `price`. Las franjas son [etiqueta, máximo incluido]. */
export function priceBand(price: number, bands: [string, number][]): string {
  for (const [label, max] of bands) if (price <= max) return label;
  return bands[bands.length - 1]?.[0] ?? "";
}

export function ageBand(age: number): string {
  if (age < 25) return "18-24";
  if (age < 35) return "25-34";
  if (age < 45) return "35-44";
  return "45 o más";
}

// ---------- Calendario de Inicio ----------
export type DateFilter = { mode: "flexible" } | { mode: "range"; start: string; end: string };

/** Fecha local en yyyy-mm-dd, para que el calendario no cambie de día por usar UTC. */
export function localIso(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

/** El fin de semana actual si hoy es sábado o domingo; si no, el próximo. */
export function weekendFilter(today = new Date()): DateFilter {
  const day = today.getDay();
  const friday = new Date(today);
  friday.setDate(today.getDate() + (day === 6 ? -1 : day === 0 ? -2 : (5 - day + 7) % 7));
  const sunday = new Date(friday);
  sunday.setDate(friday.getDate() + 2);
  return { mode: "range", start: localIso(friday), end: localIso(sunday) };
}

export function thisMonthFilter(today = new Date()): DateFilter {
  const last = new Date(today.getFullYear(), today.getMonth() + 1, 0);
  return { mode: "range", start: localIso(today), end: localIso(last) };
}

/** Meses (1-12) que toca un rango de fechas yyyy-mm-dd. */
export function monthsInRange(start: string, end: string): number[] {
  const [y1, m1] = start.split("-").map(Number);
  const [y2, m2] = (end || start).split("-").map(Number);
  if (!y1 || !m1 || !y2 || !m2) return [];
  const out: number[] = [];
  let y = y1, m = m1;
  while ((y < y2 || (y === y2 && m <= m2)) && out.length < 12) {
    out.push(m);
    m++; if (m > 12) { m = 1; y++; }
  }
  return out;
}

/** Un destino encaja si su mejor época coincide con algún mes del rango; "Flexible" acepta todos. */
export function matchesDateFilter(bestMonths: number[], f: DateFilter | null): boolean {
  if (!f || f.mode === "flexible") return true;
  return monthsInRange(f.start, f.end).some((m) => bestMonths.includes(m));
}

/** Qué tipo de días toca un viaje: "Entre semana", "Fin de semana" o ambos. */
export function tripDayTypes(start: string, end: string): string[] {
  const a = new Date(`${start}T00:00:00Z`).getTime();
  const b = new Date(`${end || start}T00:00:00Z`).getTime();
  if (!Number.isFinite(a) || !Number.isFinite(b) || b < a) return [];
  let week = false, weekend = false;
  for (let t = a, n = 0; t <= b && n < 7; t += 86_400_000, n++) {
    const d = new Date(t).getUTCDay();
    if (d === 0 || d === 6) weekend = true; else week = true;
  }
  return [...(week ? ["Entre semana"] : []), ...(weekend ? ["Fin de semana"] : [])];
}

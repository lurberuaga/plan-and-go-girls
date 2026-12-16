import { daysUntil, PROGRESS_STEPS, type Trip } from "./store";

/** Hora con la que empieza un plan del itinerario ("9:30 Museo", "18:00 Cena"), en minutos; null si no tiene. */
export function planTime(text: string): number | null {
  const m = /^\s*(\d{1,2})[:.](\d{2})/.exec(text);
  if (!m) return null;
  const h = Number(m[1]), min = Number(m[2]);
  return h < 24 && min < 60 ? h * 60 + min : null;
}

/** Conflictos de un día: planes que empiezan a la misma hora (devuelve los textos que chocan). */
export function dayConflicts(items: string[]): string[] {
  const byTime = new Map<number, string[]>();
  for (const it of items) {
    const t = planTime(it);
    if (t !== null) byTime.set(t, [...(byTime.get(t) ?? []), it]);
  }
  return [...byTime.values()].filter((g) => g.length > 1).flat();
}

/** Recordatorios: lo que falta por organizar, con más urgencia cuanto más cerca está la salida. */
export function tripReminders(trip: Trip, today: string): string[] {
  if (trip.completed || (trip.end && trip.end < today)) return [];
  const left = daysUntil(trip.start, today);
  const when = trip.start <= today ? "Estás de viaje" : left === 0 ? "Sales hoy" : left === 1 ? "Sales mañana" : `Faltan ${left} días`;
  const missing = PROGRESS_STEPS.filter((s) => !s.done(trip)).map((s) => s.label.toLowerCase());
  const out: string[] = [];
  if (missing.length && left <= 30) out.push(`${when}: te falta ${missing.join(", ")}.`);
  if (left <= 7 && trip.days.length === 0) out.push("Aún no tienes itinerario: la IA te lo hace en un momento.");
  return out;
}

export type Expense = { id: string; title: string; amount: number; paidBy: string };
/**
 * Gastos compartidos: cada persona paga su parte igual. Saldo positivo = le deben; negativo = debe.
 * Los importes van redondeados al céntimo.
 */
export function settleExpenses(expenses: Expense[], people: string[]): { name: string; paid: number; balance: number }[] {
  const valid = expenses.filter((expense) => Number.isFinite(expense.amount) && expense.amount > 0 && expense.paidBy.trim());
  const names = [...new Set([...people, ...valid.map((expense) => expense.paidBy)])].filter((name) => name.trim());
  if (names.length === 0) return [];
  const total = valid.reduce((n, e) => n + e.amount, 0);
  const share = total / names.length;
  return names.map((name) => {
    const paid = valid.filter((e) => e.paidBy === name).reduce((n, e) => n + e.amount, 0);
    return { name, paid, balance: Math.round((paid - share) * 100) / 100 };
  });
}

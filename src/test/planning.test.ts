import { describe, expect, it } from "vitest";
import { dayConflicts, settleExpenses, tripReminders } from "@/lib/planning";
import { demoState } from "@/lib/store";

describe("Planificación del viaje", () => {
  it("avisa cuando dos planes del mismo día empiezan a la misma hora", () => {
    expect(dayConflicts(["10:00 Museo", "12:30 Comida", "10:00 Free tour", "Paseo libre"])).toEqual(["10:00 Museo", "10:00 Free tour"]);
    expect(dayConflicts(["10:00 Museo", "12:30 Comida"])).toEqual([]);
  });
  it("recuerda lo que falta por organizar cuando queda un mes o menos", () => {
    const t = { ...demoState.trips[0]!, start: "2026-12-26", end: "2026-12-30" };
    expect(tripReminders(t, "2026-12-20")[0]).toBe("Faltan 6 días: te falta transporte, alojamiento, actividades, restaurantes, equipaje, documentos.");
    expect(tripReminders(t, "2026-06-01")).toEqual([]);
    expect(tripReminders({ ...t, completed: true }, "2026-12-20")).toEqual([]);
    expect(tripReminders(t, "2026-12-27")[0]).toContain("Estás de viaje");
    expect(tripReminders(t, "2026-12-27")[0]).not.toContain("Sales hoy");
  });
  it("reparte los gastos a partes iguales y dice quién debe y a quién le deben", () => {
    const r = settleExpenses([{ id: "1", title: "Cena", amount: 90, paidBy: "Ana" }, { id: "2", title: "Taxi", amount: 30, paidBy: "Lucie" }], ["Ana", "Lucie", "Marta"]);
    expect(r).toEqual([{ name: "Ana", paid: 90, balance: 50 }, { name: "Lucie", paid: 30, balance: -10 }, { name: "Marta", paid: 0, balance: -40 }]);
  });
  it("no admite importes infinitos ni pierde a quien pagó aunque falte en la lista", () => {
    const result = settleExpenses([
      { id: "bad", title: "Error", amount: Infinity, paidBy: "Ana" },
      { id: "ok", title: "Taxi", amount: 30, paidBy: "Lucie" },
    ], ["Ana"]);
    expect(result).toEqual([{ name: "Ana", paid: 0, balance: -15 }, { name: "Lucie", paid: 30, balance: 15 }]);
    expect(result.every((person) => Number.isFinite(person.balance))).toBe(true);
  });
});

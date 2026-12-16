import { describe, expect, it } from "vitest";
import { commonPlan, groupPlanDates, type Member } from "@/lib/groupPlan";

const full = (o: Record<string, string[]>): Record<string, string[]> => ({
  destino: ["Ciudad"], presupuesto: ["Menos de 300€"], duracion: ["Fin de semana"], mes: ["Marzo"],
  intereses: ["Cultura"], ritmo: ["Equilibrado"], alojamiento: ["Hotel"],
  horario: ["A media mañana"], moverse: ["A pie"], comidas: ["Restaurantes locales"], dieta: ["Sin restricciones"], noches: ["Cena tranquila"], juntos: ["Todo juntos"],
  ...o,
});

const two = (d: string): Member[] => [
  { id: "a", name: "A", answers: full({ duracion: [d] }) },
  { id: "b", name: "B", answers: full({ duracion: [d] }) },
];

describe("Encuesta de grupo", () => {
  it("hacen falta al menos 2 respuestas para buscar el itinerario común", () => {
    expect(commonPlan([{ id: "a", name: "A", answers: full({}) }, { id: "b", name: "B", answers: {} }])).toBeNull();
  });

  it("gana lo que vota la mayoría", () => {
    const members: Member[] = [
      { id: "a", name: "A", answers: full({ destino: ["Playa"] }) },
      { id: "b", name: "B", answers: full({ destino: ["Playa"] }) },
      { id: "c", name: "C", answers: full({ destino: ["Ciudad"] }) },
    ];
    const plan = commonPlan(members)!;
    expect(plan.picks.find((p) => p.id === "destino")).toMatchObject({ option: "Playa", votes: 2 });
    expect(plan.destination.type).toBe("Playa");
  });

  it("la duración votada marca los días del itinerario (fin de semana = 3, una semana = 7)", () => {
    expect(commonPlan(two("Fin de semana"))!.days).toHaveLength(3);
    expect(commonPlan(two("Una semana"))!.days).toHaveLength(7);
  });

  it("desde un viaje existente, mantiene siempre su destino y sus días", () => {
    const members: Member[] = [
      { id: "a", name: "A", answers: full({ destino: ["Playa"], duracion: ["Una semana"] }) },
      { id: "b", name: "B", answers: full({ destino: ["Playa"], duracion: ["Una semana"] }) },
    ];
    const plan = commonPlan(members, { destination: { city: "Londres", country: "Reino Unido", image: "londres", type: "Ciudad", budget: "Medio", interests: ["Cultura"], spots: ["Museo Británico"] }, dayCount: 2 })!;
    expect(plan.destination.city).toBe("Londres");
    expect(plan.days).toHaveLength(2);
  });

  it("un viaje nuevo usa la próxima fecha del mes elegido, sin año fijo", () => {
    expect(groupPlanDates("Mayo", 4, "2026-12-13")).toEqual({ start: "2027-05-10", end: "2027-05-13" });
    expect(groupPlanDates("Mayo", 4, "2027-06-01")).toEqual({ start: "2028-05-10", end: "2028-05-13" });
  });

  it("si todos coinciden en todo, el acuerdo es del 100%", () => {
    const m: Member[] = [
      { id: "a", name: "A", answers: full({}) },
      { id: "b", name: "B", answers: full({}) },
    ];
    expect(commonPlan(m)!.agreement).toBe(100);
  });
});

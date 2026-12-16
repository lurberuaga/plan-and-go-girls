import { describe, expect, it } from "vitest";
import { collapseTarget } from "@/lib/navStack";
import { commonPlan, hasAnswered, questionsFor, type Member } from "@/lib/groupPlan";
import { budgetLines, costFormula, demoState, discardAiProposal, migrateState, tripSpent, type SavedItem } from "@/lib/store";
import { emergencyInfo } from "@/lib/emergency";
import { placeCandidates } from "@/lib/weather.server";
import { decodeSharedTrip, encodeSharedTrip } from "@/lib/share";
import { toTripInterests } from "@/lib/tripContext";

describe("cerrar pantallas", () => {
  it("abrir una pantalla que ya estaba abierta vuelve a ella en vez de apilarla", () => {
    const stack = ["/inicio", "/mis-viajes/lisboa", "/actividades?viaje=lisboa", "/mis-viajes/lisboa"];
    expect(collapseTarget(stack, 3, "/mis-viajes/lisboa")).toBe(1);
  });
  it("una pantalla nueva se apila con normalidad", () => {
    expect(collapseTarget(["/inicio", "/mis-viajes"], 2, "/hoteles")).toBeNull();
  });
});

describe("encuesta de un viaje en grupo ya creado", () => {
  const answers = { presupuesto: ["300-600€"], intereses: ["Cultura"], ritmo: ["Tranquilo"], alojamiento: ["Hotel"], horario: ["Temprano"], moverse: ["A pie"], comidas: ["Restaurantes locales"], dieta: ["Vegetariana"], noches: ["Salir de fiesta"], juntos: ["Todo juntos"] };
  it("no pregunta por el destino ni por los días", () => {
    const ids = questionsFor(true).map((q) => q.id);
    expect(ids).not.toContain("destino");
    expect(ids).not.toContain("duracion");
    expect(ids).not.toContain("mes");
    expect(questionsFor(false).map((q) => q.id)).toContain("destino");
  });
  it("sin esas respuestas la encuesta cuenta como respondida y sale el plan con el destino y los días del viaje", () => {
    const members: Member[] = [{ id: "a", name: "A", answers }, { id: "b", name: "B", answers }];
    expect(hasAnswered(members[0]!, true)).toBe(true);
    expect(hasAnswered(members[0]!)).toBe(false);
    const plan = commonPlan(members, { destination: { city: "Londres", country: "Reino Unido", image: "londres", type: "Ciudad", budget: "Medio", interests: [], spots: ["Museo Británico"] }, dayCount: 4 })!;
    expect(plan.destination.city).toBe("Londres");
    expect(plan.days).toHaveLength(4);
    expect(plan.picks.map((p) => p.id)).toEqual(["presupuesto", "ritmo", "alojamiento", "horario", "moverse", "noches", "juntos"]);
    expect(questionsFor(true)).toHaveLength(10);
    // Arrancar temprano y salir de fiesta se notan en el plan.
    expect(plan.days[1]!.items[0]).toMatch(/^9:00 /);
    expect(plan.days[1]!.items.at(-1)).toBe("20:30 Cena y salir de fiesta");
  });
});

describe("total del presupuesto", () => {
  const trip = {
    start: "2027-07-10", end: "2027-07-14", people: 3,
    saved: [
      { id: "h", kind: "hotel", title: "Hotel", unitPrice: 80, per: "noche" },
      { id: "r", kind: "restaurante", title: "Cena", price: 25, pricePerPerson: true },
      { id: "a", kind: "actividad", title: "Museo", price: 10, pricePerPerson: true },
      { id: "v", kind: "vuelo", title: "Vuelo", price: 300 },
    ] satisfies SavedItem[],
  };
  it("multiplica la noche por las noches y lo de por persona por las personas", () => {
    expect(costFormula(trip.saved[0]!, trip)).toBe("80 € × 4 noches");
    expect(costFormula(trip.saved[1]!, trip)).toBe("25 € × 3 personas");
    expect(costFormula(trip.saved[3]!, trip)).toBe("");
    expect(tripSpent(trip)).toBe(320 + 75 + 30 + 300);
  });
  it("desglosa cada apartado con sus elementos", () => {
    const lines = budgetLines(trip);
    expect(lines.find((l) => l.label === "Alojamiento")).toMatchObject({ amount: 320, items: [{ title: "Hotel", amount: 320 }] });
    expect(lines.reduce((n, l) => n + l.amount, 0)).toBe(tripSpent(trip));
  });
});

describe("compartir la organización del grupo", () => {
  it("el enlace lleva lo elegido para el viaje, pero nunca documentos ni notas", () => {
    const trip = { ...demoState.trips[0]!, notes: "Nota privada", docs: [{ id: "d", kind: "Reserva", title: "Loc", note: "Secreto" }], saved: [{ id: "h", kind: "hotel" as const, title: "Hotel Sol", detail: "80€/noche" }] };
    const decoded = decodeSharedTrip(encodeSharedTrip(trip, { organization: true }))!;
    expect(decoded.saved).toEqual([{ kind: "hotel", title: "Hotel Sol", detail: "80€/noche" }]);
    expect(decoded.people).toBe(trip.people);
    expect(JSON.stringify(decoded)).not.toContain("Secreto");
    expect(JSON.stringify(decoded)).not.toContain("Nota privada");
    expect(decodeSharedTrip(encodeSharedTrip(trip))!.saved).toBeUndefined();
  });
});

describe("crear viaje desde una experiencia", () => {
  it("sus etiquetas se convierten en intereses del viaje", () => {
    expect(toTripInterests(["Familias", "Cultura", "20-30 años"])).toEqual(["Planes en familia", "Cultura"]);
    expect(toTripInterests(["Cultura y Museos", "Vida nocturna"])).toEqual(["Cultura", "Museos", "Ocio nocturno"]);
  });
});

describe("propuestas de la IA", () => {
  it("descartar quita la propuesta de itinerario y deja el mensaje", () => {
    const state = { ...demoState, aiChats: { londres: [{ from: "ia" as const, text: "Propuesta:", days: [{ title: "Día 1", items: ["10:00 Museo"] }] }] } };
    const next = discardAiProposal(state, "londres", 0);
    expect(next.aiChats["londres"]![0]!.days).toBeUndefined();
    expect(next.aiChats["londres"]![0]!.text).toContain("Propuesta descartada");
    expect(discardAiProposal(next, "londres", 0)).toBe(next);
  });
});

describe("lo guardado antes del cambio", () => {
  it("las actividades y restaurantes ya guardados pasan a contarse por persona", () => {
    const old = { ...demoState.trips[0]!, people: 2, saved: [{ id: "a", kind: "actividad" as const, title: "Musical", price: 65 }, { id: "v", kind: "vuelo" as const, title: "Vuelo", price: 100 }] };
    const trip = migrateState({ trips: [old] }, "2026-01-01").trips[0]!;
    expect(tripSpent(trip)).toBe(65 * 2 + 100);
  });
});

describe("teléfonos de emergencia y clima en más países", () => {
  it("da varios números por país, también fuera de Europa", () => {
    expect(emergencyInfo("Francia")?.services).toEqual(expect.arrayContaining([{ label: "Policía", number: "17" }, { label: "Ambulancia", number: "15" }, { label: "Bomberos", number: "18" }]));
    expect(emergencyInfo("Brasil")?.services).toEqual([{ label: "Policía", number: "190" }, { label: "Ambulancia", number: "192" }, { label: "Bomberos", number: "193" }]);
    expect(emergencyInfo("República Dominicana")?.services[0]).toEqual({ label: "Todas las emergencias", number: "911" });
    expect(emergencyInfo("Tailandia")).not.toBeNull();
  });
  it("busca el clima por el primer sitio del destino y, si no, por el país", () => {
    expect(placeCandidates("Dubrovnik y Split", "Croacia")).toEqual(["Dubrovnik y Split", "Dubrovnik", "Split", "Croacia"]);
  });
});

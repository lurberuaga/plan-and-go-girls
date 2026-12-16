import { describe, expect, it } from "vitest";
import { addItemToTrip, demoState, initialState as emptyState, migrateState, nextTrip, removeItemFromTrip, toggleChecklist } from "@/lib/store";

describe("Reglas de los viajes", () => {
  it("'Añadir a mi viaje' guarda el plan en el próximo viaje (Londres, 26 dic)", () => {
    const r = addItemToTrip(demoState, { kind: "coche", title: "Kia Sorento" });
    expect(r?.tripId).toBe("londres");
    expect(r?.state.trips.find((t) => t.id === "londres")?.saved.map((s) => s.title)).toEqual(["Kia Sorento"]);
  });

  it("el próximo viaje nunca es un viaje pasado", () => {
    expect(nextTrip(demoState)?.status).toBe("proximo");
  });

  it("dos reservas con distinto detalle no se confunden, pero la misma no se repite", () => {
    const first = addItemToTrip(demoState, { kind: "transporte", title: "Tren Renfe", detail: "10:00 Madrid" }, "londres")!;
    const second = addItemToTrip(first.state, { kind: "transporte", title: "Tren Renfe", detail: "18:00 París" }, "londres")!;
    expect(second.duplicate).not.toBe(true);
    expect(second.state.trips.find((t) => t.id === "londres")?.saved).toHaveLength(2);
    expect(addItemToTrip(second.state, { kind: "transporte", title: "Tren Renfe", detail: "18:00 París" }, "londres")?.duplicate).toBe(true);
  });

  it("'Anular' quita lo que se acababa de añadir", () => {
    const r = addItemToTrip(demoState, { kind: "grupo", title: "Viaje en grupo a París" })!;
    const after = removeItemFromTrip(r.state, r.tripId, r.itemId);
    expect(after.trips.find((t) => t.id === "londres")?.saved).toHaveLength(0);
  });

  it("marcar dos veces un objeto de la maleta lo desmarca", () => {
    const once = toggleChecklist(demoState, "londres", "Ropa y clima:Pijama");
    expect(once.trips[0]?.checklist).toEqual(["Ropa y clima:Pijama"]);
    expect(toggleChecklist(once, "londres", "Ropa y clima:Pijama").trips[0]?.checklist).toEqual([]);
  });
});

import { tripSpent } from "@/lib/store";
describe("presupuesto del viaje", () => {
  it("suma solo los elementos con precio", () => {
    expect(tripSpent({ saved: [
      { id: "a", kind: "hotel", title: "Hotel", price: 120 },
      { id: "b", kind: "restaurante", title: "Cena", price: 30 },
      { id: "c", kind: "plan", title: "Paseo" },
    ] })).toBe(150);
  });
});

describe("cuenta nueva", () => {
  it("empieza sin ningún viaje", () => {
    expect(emptyState.trips).toEqual([]);
  });
  it("los viajes de ejemplo guardados de antes se quitan si no se han tocado, y se conservan los usados", () => {
    const [londres, vegas] = demoState.trips;
    const used = { ...vegas!, saved: [{ id: "x", kind: "hotel" as const, title: "Hotel" }] };
    const out = migrateState({ trips: [londres!, used] }, "2026-01-01");
    expect(out.trips.map((t) => t.id)).toEqual(["las-vegas"]);
  });
});

import { addDoc, addRecentSearch, appendAiMessage, appendFriendMessage, duplicateTrip, restoreTrip, spentByCategory, tripPhase, tripProgress, deleteTrip } from "@/lib/store";
import { packingList } from "@/lib/packing";
import { rankDestinations } from "@/lib/recommend";

describe("Gestión de viajes", () => {
  const londres = demoState.trips[0]!;
  it("un viaje es próximo, en curso o pasado según la fecha de hoy", () => {
    expect(tripPhase(londres, "2026-12-01")).toBe("proximo");
    expect(tripPhase(londres, "2026-12-26")).toBe("en_curso");
    expect(tripPhase(londres, "2026-12-30")).toBe("en_curso");
    expect(tripPhase(londres, "2026-12-31")).toBe("pasado");
  });
  it("la organización tiene 6 pasos: transporte, alojamiento, actividades, restaurantes, equipaje y documentos", () => {
    expect(tripProgress(londres)).toBe(0);
    const t = { ...londres, saved: [{ id: "a", kind: "hotel" as const, title: "Hotel" }], checklist: ["x"], docs: [{ id: "d", kind: "Reserva", title: "Hotel", note: "" }] };
    expect(tripProgress(t)).toBe(33);
    const allChecked = packingList(londres).flatMap((group) => group.items.map((item) => `${group.title}:${item}`));
    expect(tripProgress({ ...t, checklist: allChecked })).toBe(50);
    expect(tripProgress({ ...londres, completed: true })).toBe(100);
  });
  it("duplicar copia el viaje sin reservas y borrar se puede deshacer", () => {
    const withItem = addItemToTrip(demoState, { kind: "hotel", title: "Hotel" }, "londres")!.state;
    const dup = duplicateTrip(withItem, "londres", "londres-2");
    const copy = dup.trips.find((t) => t.id === "londres-2")!;
    expect(copy.city).toBe("Londres");
    expect(copy.saved).toEqual([]);
    expect(copy.days.length).toBe(4);
    const withExpenses = { ...withItem, trips: withItem.trips.map((t) => t.id === "londres" ? { ...t, expenses: [{ id: "g", title: "Cena", amount: 60, paidBy: "Laura" }] } : t) };
    expect(duplicateTrip(withExpenses, "londres", "sin-gastos").trips.find((t) => t.id === "sin-gastos")?.expenses).toEqual([]);
    const removed = deleteTrip(demoState, "londres");
    expect(removed.trips.length).toBe(4);
    expect(restoreTrip(removed, londres, 0).trips[0]!.id).toBe("londres");
    expect(restoreTrip(demoState, londres, 0).trips.length).toBe(5);
  });
  it("la IA guarda cada conversación en su viaje y la borra con el viaje", () => {
    const one = appendAiMessage(demoState, "londres", { from: "yo", text: "Plan tranquilo" });
    const two = appendAiMessage(one, "las-vegas", { from: "yo", text: "Plan intenso" });
    expect(two.aiChats["londres"]?.map((m) => m.text)).toEqual(["Plan tranquilo"]);
    expect(two.aiChats["las-vegas"]?.map((m) => m.text)).toEqual(["Plan intenso"]);
    expect(deleteTrip(two, "londres").aiChats["londres"]).toBeUndefined();
    expect(deleteTrip(two, "londres").aiChats["las-vegas"]).toHaveLength(1);
  });
  it("los mensajes de cada amistad se conservan por separado", () => {
    const one = appendFriendMessage(demoState, "lucie", { from: "yo", text: "Hola Lucie", at: "2026-12-13T11:00:00Z" });
    const two = appendFriendMessage(one, "marta", { from: "yo", text: "Hola Marta", at: "2026-12-13T11:01:00Z" });
    expect(two.friendChats["lucie"]?.map((message) => message.text)).toEqual(["Hola Lucie"]);
    expect(two.friendChats["marta"]?.map((message) => message.text)).toEqual(["Hola Marta"]);
    expect(migrateState({ trips: [] }, "2026-12-13").friendChats).toEqual({});
  });
  it("un documento sin título no se guarda", () => {
    expect(addDoc(demoState, "londres", { id: "1", kind: "Reserva", title: "  ", note: "" })).toBe(demoState);
    expect(addDoc(demoState, "londres", { id: "1", kind: "Reserva", title: "Hotel ABC", note: "X1" }).trips[0]!.docs).toHaveLength(1);
  });
  it("búsquedas recientes: sin repetir y máximo 5", () => {
    expect(addRecentSearch(["Roma", "Lisboa"], "roma")).toEqual(["roma", "Lisboa"]);
    expect(addRecentSearch(["a1", "b1", "c1", "d1", "e1"], "f1")).toHaveLength(5);
    expect(addRecentSearch(["Roma"], "r")).toEqual(["Roma"]);
  });
  it("el gasto se desglosa por apartado", () => {
    const saved = [
      { id: "1", kind: "vuelo" as const, title: "v", price: 100 }, { id: "2", kind: "coche" as const, title: "c", price: 50 },
      { id: "3", kind: "hotel" as const, title: "h", price: 300 }, { id: "4", kind: "plan" as const, title: "p" },
    ];
    expect(spentByCategory({ saved })).toEqual([{ label: "Alojamiento", amount: 300 }, { label: "Transporte", amount: 150 }]);
  });
  it("las recomendaciones ponen primero lo que encaja con tus intereses y al final donde ya has estado", () => {
    const list = [
      { id: "londres", city: "Londres", country: "Reino Unido", bestMonths: [12] },
      { id: "croacia", city: "Dubrovnik", country: "Croacia", bestMonths: [7] },
      { id: "roma", city: "Roma", country: "Italia", bestMonths: [12] },
    ];
    const r = rankDestinations(list, { interests: ["Playa y Relax"], month: 12, trips: [{ city: "Italia", country: "Roma y Florencia", status: "pasado" }] });
    expect(r.map((d) => d.id)).toEqual(["croacia", "londres", "roma"]);
    expect(r[0]!.reason).toBe("Por tu interés en playa y relax");
  });
});

import { addTripWithPending, isFavorite, nextDates, registerUser as alta, toggleFavorite, toggleFriend } from "@/lib/store";
import { destinationItems } from "@/lib/recommend";
import { activities as planes } from "@/lib/data";
describe("Amig@s, favoritos y viajes creados desde una oferta o recomendación", () => {
  const nuevo = { ...demoState.trips[0]!, id: "nuevo", saved: [] };
  it("una cuenta nueva no tiene amig@s ni favoritos", () => {
    const s = alta({ ...emptyState, friends: ["lucie"], favorites: [{ kind: "destino", id: "roma" }] }, { name: "Ana" });
    expect(s.friends).toEqual([]);
    expect(s.favorites).toEqual([]);
  });
  it("añadir amig@ lo guarda y volver a pulsar lo quita", () => {
    const s = toggleFriend(emptyState, "lucie");
    expect(s.friends).toEqual(["lucie"]);
    expect(toggleFriend(s, "lucie").friends).toEqual([]);
  });
  it("el corazón guarda en favoritos y lo quita al repetir", () => {
    const s = toggleFavorite(emptyState, { kind: "restaurante", id: "the-golden-hind" });
    expect(isFavorite(s, "restaurante", "the-golden-hind")).toBe(true);
    expect(isFavorite(s, "actividad", "the-golden-hind")).toBe(false);
    expect(toggleFavorite(s, { kind: "restaurante", id: "the-golden-hind" }).favorites).toEqual([]);
  });
  it("al crear un viaje desde una recomendación, sus planes quedan guardados dentro", () => {
    const pending = destinationItems({ city: "Roma", title: "x" });
    expect(pending.length).toBeGreaterThan(1);
    const s = addTripWithPending({ ...emptyState, pending }, nuevo, true, "2026-01-01");
    expect(s.trips[0]!.saved.map((i) => i.title)).toEqual(pending.map((p) => p.title));
    expect(s.pending).toEqual([]);
  });
  it("si se crea un viaje normal, lo pendiente no se cuela", () => {
    const s = addTripWithPending({ ...emptyState, pending: [{ kind: "vuelo", title: "Vuelo" }] }, nuevo, false, "2026-01-01");
    expect(s.trips[0]!.saved).toEqual([]);
    expect(s.pending).toEqual([]);
  });
  it("las fechas de una oferta son las próximas que caen", () => {
    expect(nextDates("11-05", "11-10", "2026-12-10")).toEqual({ start: "2027-11-05", end: "2027-11-10" });
    expect(nextDates("12-28", "01-02", "2026-12-10")).toEqual({ start: "2026-12-28", end: "2027-01-02" });
  });
  it("hay muchas más actividades y cada destino tiene las suyas", () => {
    expect(planes.length).toBeGreaterThanOrEqual(40);
    expect(new Set(planes.map((p) => p.id)).size).toBe(planes.length);
  });
});

import { itemCost, todayIso, tripNights, tripRentalDays } from "@/lib/store";
import { reconcileDays } from "@/lib/itinerary";
describe("precio por noche", () => {
  it("al cambiar las fechas, el itinerario conserva los planes y adapta los días", () => {
    const days = [{ title: "Día 1", items: ["10:00 Museo"] }, { title: "Día 2", items: ["11:00 Parque"] }, { title: "Día 3", items: ["12:00 Cena"] }];
    expect(reconcileDays(days, "2027-05-01", "2027-05-02").map((d) => d.title)).toEqual(["Día 1", "Día 2"]);
    expect(reconcileDays(days, "2027-05-01", "2027-05-04")[3]).toEqual({ title: "Día 4", items: [] });
    expect(reconcileDays(days, "2027-05-01", "2027-05-02")[0]?.items).toEqual(["10:00 Museo"]);
  });
  it("la fecha de hoy usa el calendario local, no UTC", () => {
    const local = new Date(2027, 0, 2, 0, 30);
    expect(todayIso(local)).toBe("2027-01-02");
  });
  it("el alojamiento suma el precio por noche por las noches del viaje", () => {
    const trip = { start: "2027-05-01", end: "2027-05-05" };
    expect(tripNights(trip)).toBe(4);
    expect(itemCost({ id: "h", kind: "hotel", title: "Hotel", price: 80, unitPrice: 80, per: "noche" }, trip)).toBe(320);
    expect(tripSpent({ ...trip, saved: [
      { id: "h", kind: "hotel", title: "Hotel", price: 80, unitPrice: 80, per: "noche" },
      { id: "v", kind: "vuelo", title: "Vuelo", price: 100 },
    ] })).toBe(420);
  });
  it("el coche suma los días de alquiler, incluidos ida y vuelta", () => {
    const trip = { start: "2027-05-01", end: "2027-05-05" };
    expect(tripRentalDays(trip)).toBe(5);
    expect(itemCost({ id: "c", kind: "coche", title: "Coche", unitPrice: 40, per: "dia" }, trip)).toBe(200);
    expect(tripRentalDays({ start: "2027-05-01", end: "2027-05-01" })).toBe(1);
  });
  it("una recomendación por persona suma a todas las personas del viaje", () => {
    expect(itemCost({ id: "a", kind: "actividad", title: "Museo", price: 20, pricePerPerson: true }, { people: 3 })).toBe(60);
    expect(itemCost({ id: "a", kind: "actividad", title: "Museo", price: 20 }, { people: 3 })).toBe(20);
  });
});

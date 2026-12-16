import { describe, expect, it } from "vitest";
import { castVote, makePoll, pollWinners, setPollClosed } from "@/lib/groupPolls";
import { decodeSharedTrip, encodeSharedTrip } from "@/lib/share";
import { addItemToTrip, appendGroupMessage, deleteTrip, demoState, type AppState } from "@/lib/store";
import { groupNotice } from "@/lib/groupChat";

describe("votaciones del grupo", () => {
  it("exige una pregunta y dos opciones distintas", () => {
    expect(makePoll("v", "", ["Roma", "París"], "2026-12-15")).toBeNull();
    expect(makePoll("v", "¿Dónde vamos?", ["Roma", "Roma"], "2026-12-15")).toBeNull();
    expect(makePoll("v", "¿Dónde vamos?", ["Roma", "París"], "2026-12-15")?.options).toHaveLength(2);
  });

  it("cada integrante tiene un voto y puede cambiarlo", () => {
    const poll = makePoll("v", "¿Qué hacemos?", ["Museo", "Parque"], "2026-12-15")!;
    const first = castVote(poll, "laura", poll.options[0]!.id);
    const second = castVote(first, "marta", poll.options[0]!.id);
    const changed = castVote(second, "laura", poll.options[1]!.id);
    expect(changed.options.map((option) => option.votes)).toEqual([["marta"], ["laura"]]);
  });

  it("al cerrar no admite más votos y muestra también los empates", () => {
    const poll = makePoll("v", "¿Qué hacemos?", ["Museo", "Parque"], "2026-12-15")!;
    const voted = castVote(castVote(poll, "laura", poll.options[0]!.id), "marta", poll.options[1]!.id);
    const closed = setPollClosed(voted, true);
    expect(castVote(closed, "aiko", poll.options[0]!.id)).toBe(closed);
    expect(pollWinners(closed).map((option) => option.text)).toEqual(["Museo", "Parque"]);
  });
});

describe("chat del grupo", () => {
  const groupTrip = { ...demoState.trips[0]!, id: "grupo", group: true };
  const state: AppState = { ...demoState, user: { ...demoState.user, name: "Laura" }, trips: [groupTrip], groupChats: {} };

  it("añadir un plan deja un aviso persistente en el chat del viaje", () => {
    const result = addItemToTrip(state, { kind: "actividad", title: "Museo Británico" }, "grupo")!;
    expect(result.state.groupChats["grupo"]?.[0]?.text).toBe("Laura ha añadido «Museo Británico» al viaje.");
    expect(result.state.groupChats["grupo"]?.[0]?.system).toBe(true);
  });

  it("guarda los mensajes por viaje y los borra con el viaje", () => {
    const message = { id: "m1", memberId: "yo", name: "Laura", text: "¿Comemos a las dos?", at: "2026-12-15T10:00:00Z" };
    const withMessage = appendGroupMessage(state, "grupo", message);
    expect(withMessage.groupChats["grupo"]).toEqual([message]);
    expect(appendGroupMessage(withMessage, "no-existe", message)).toBe(withMessage);
    expect(deleteTrip(withMessage, "grupo").groupChats["grupo"]).toBeUndefined();
  });
});

describe("enlace de itinerario de solo lectura", () => {
  it("conserva acentos, fechas y planes, sin incluir datos privados", () => {
    const trip = { ...demoState.trips[0]!, city: "Cádiz", country: "España", notes: "Nota privada", docs: [{ id: "d", kind: "Reserva", title: "Hotel", note: "Secreto" }] };
    const encoded = encodeSharedTrip(trip);
    const decoded = decodeSharedTrip(encoded)!;
    expect(decoded.city).toBe("Cádiz");
    expect(decoded.days).toEqual(trip.days);
    expect(encoded).not.toContain("Nota privada");
    expect(JSON.stringify(decoded)).not.toContain("Secreto");
  });

  it("rechaza un enlace dañado o con datos incorrectos", () => {
    expect(decodeSharedTrip("%%%")).toBeNull();
    expect(decodeSharedTrip("")).toBeNull();
  });
});

import { groupTrips } from "@/lib/data";
import { groupTripItem, groupTripPrefill, tripForGroupTrip } from "@/lib/groupTrips";
import { tripDays } from "@/lib/itinerary";
import { demoState as demo, itemCost as cost } from "@/lib/store";

describe("Viajes organizados en grupo", () => {
  it("todos traen destino, país y fechas, y sus días coinciden con las fechas", () => {
    for (const g of groupTrips) {
      const p = groupTripPrefill(g, "2026-12-16");
      expect(p.ciudad).toBe(g.city);
      expect(p.pais).toBeTruthy();
      expect(tripDays(p.ida, p.vuelta)).toBe(g.days);
      expect(p.personas).toBe(String(g.people));
    }
    expect(groupTripPrefill(groupTrips.find((g) => g.id === "g-berlin")!, "2026-12-16")).toMatchObject({ ida: "2027-02-02", vuelta: "2027-02-06", quien: "grupo" });
  });
  it("el precio es por persona: Berlín son 410 € × 6 personas", () => {
    const berlin = groupTrips.find((g) => g.id === "g-berlin")!;
    const item = { ...groupTripItem(berlin), id: "x" };
    expect(item.detail).toContain("410€ por persona");
    expect(cost(item, { people: 6 })).toBe(2460);
    expect(cost(item, { people: 1 })).toBe(410);
  });
  it("no se duplica: si el viaje organizado ya está creado, se encuentra", () => {
    const berlin = groupTrips.find((g) => g.id === "g-berlin")!;
    const trip = { ...demo.trips[0]!, saved: [{ ...groupTripItem(berlin), id: "x" }] };
    expect(tripForGroupTrip([trip], berlin)).toBe(trip);
    expect(tripForGroupTrip([demo.trips[0]!].map((t) => ({ ...t, saved: [] })), berlin)).toBeUndefined();
  });
});

import { flightOffers } from "@/lib/data";
import { nextDates } from "@/lib/store";

describe("Ofertas de vuelo", () => {
  it("los días que anuncia cada oferta son los del viaje que se crea con ella", () => {
    for (const o of flightOffers) {
      const d = nextDates(o.startMD!, o.endMD!, "2026-12-16");
      expect(o.dates).toContain(`· ${tripDays(d.start, d.end)} días`);
    }
  });
});

import { groupTripProgram } from "@/lib/groupTrips";
describe("Programa de un viaje organizado", () => {
  it("tiene un día por cada día del viaje y una descripción del destino", () => {
    for (const g of groupTrips) {
      expect(groupTripProgram(g, "2026-12-16")).toHaveLength(g.days);
      expect(g.about.length).toBeGreaterThan(40);
    }
  });
});

describe("avisos del grupo", () => {
  const groupTrip = { ...demoState.trips[0]!, id: "grupo", group: true };
  const soloTrip = { ...demoState.trips[0]!, id: "sola", group: false };
  const state: AppState = { ...demoState, trips: [groupTrip, soloTrip], groupChats: {} };

  it("una votación o un gasto dejan aviso en el chat solo si el viaje es en grupo", () => {
    const withNotice = groupNotice(state, "grupo", "a1", "Nuevo gasto: Cena, 60 € (paga Laura).", "2026-12-16T10:00:00Z");
    expect(withNotice.groupChats["grupo"]?.[0]).toMatchObject({ text: "Nuevo gasto: Cena, 60 € (paga Laura).", system: true });
    expect(groupNotice(state, "sola", "a2", "x", "2026-12-16T10:00:00Z")).toBe(state);
  });
});

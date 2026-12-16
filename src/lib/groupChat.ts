import { newId, nowIso } from "./ids";
import { appendGroupMessage, setState, type AppState } from "./store";

/** Aviso del sistema en el chat del grupo (votaciones, gastos…); solo en viajes en grupo. */
export function groupNotice(state: AppState, tripId: string, id: string, text: string, at: string): AppState {
  if (!state.trips.some((trip) => trip.id === tripId && trip.group)) return state;
  return appendGroupMessage(state, tripId, { id, memberId: "sistema", name: "Plan & Go", text, at, system: true });
}

/** Deja el aviso en el chat del viaje guardado en el dispositivo. */
export function notifyGroup(tripId: string, text: string) {
  const id = newId("aviso");
  const at = nowIso();
  setState((s) => groupNotice(s, tripId, id, text, at));
}

import { useSyncExternalStore } from "react";
import type { Member } from "./groupPlan";
import type { GroupPoll } from "./groupPolls";
import { packingComplete } from "./packing";
import type { OwnReview, SavedList } from "./collections";

export type ItemKind =
  | "restaurante"
  | "actividad"
  | "vuelo"
  | "hotel"
  | "coche"
  | "transporte"
  | "grupo"
  | "idioma"
  | "oferta"
  | "plan";

export type SavedItem = { id: string; kind: ItemKind; title: string; detail?: string; /** Precio aproximado en euros (opcional). */ price?: number;
  /** Precio por noche (alojamiento) o por día (coche): el total se calcula con las fechas del viaje. */ unitPrice?: number; per?: "noche" | "dia";
  /** El precio indicado es por persona; el total usa el número de viajeros. */ pricePerPerson?: boolean };

export type TripDay = { title: string; items: string[] };
export type AiChatRec = { kind: ItemKind; title: string; detail: string; price?: number };
export type AiDestination = { city: string; country: string; reason: string };
export type AiChatMessage = { from: "ia" | "yo"; text: string; days?: TripDay[]; recs?: AiChatRec[]; destinations?: AiDestination[] };
export type FriendChatMessage = { from: "yo" | "amigo"; text: string; at: string };
export type GroupChatMessage = { id: string; memberId: string; name: string; text: string; at: string; system?: boolean };

/** Personas del viaje en grupo: quien lo crea es organizador/a; el resto, participantes. */
export type TripMember = { id: string; name: string; role: "organizador" | "participante" };
/** Documento del viaje: reserva, billete, seguro, contacto… (texto, se guarda en el dispositivo). */
export type TripDoc = { id: string; kind: string; title: string; note: string };
export const DOC_KINDS = ["Reserva", "Billete", "Seguro", "Documento de identidad", "Contacto de emergencia", "Otro"] as const;

export type Trip = {
  id: string;
  city: string;
  country: string;
  image: string;
  start: string; // yyyy-mm-dd
  end: string;
  people: number;
  budget: string;
  /** Presupuesto total en euros que se marca la viajera (opcional). */
  budgetAmount?: number;
  interests: string;
  status: "proximo" | "pasado";
  days: TripDay[];
  saved: SavedItem[];
  checklist: string[];
  /** Cosas que la viajera añade por su cuenta a la lista de equipaje. */
  packExtras?: string[];
  /** Viaje en grupo (interruptor del detalle). */
  group?: boolean;
  /** La viajera ha marcado toda la organización como completada. */
  completed?: boolean;
  members?: TripMember[];
  docs?: TripDoc[];
  /** Notas propias del viaje. */
  notes?: string;
  /** Gastos compartidos del viaje en grupo. */
  expenses?: { id: string; title: string; amount: number; paidBy: string }[];
  /** Con quién se viaja (se elige al crear el viaje). */
  who?: TripWho;
  /** Respuestas de la encuesta de grupo, guardadas con este viaje. */
  groupSurvey?: { name: string; members: Member[] };
  /** Votaciones del grupo, con un voto por integrante. */
  polls?: GroupPoll[];
};
export type TripWho = "solo" | "pareja" | "familia" | "grupo";

/** Favorito: un restaurante, una actividad o un destino guardado para más adelante (sin viaje). */
export type Favorite = { kind: "restaurante" | "actividad" | "destino"; id: string };
/** Algo que se quería añadir cuando aún no había viaje: se guarda en el viaje al crearlo. */
export type PendingItem = Omit<SavedItem, "id">;

export type User = {
  name: string;
  username: string;
  email: string;
  birthdate: string;
  language: string;
  /** Foto de perfil (imagen pequeña guardada en el dispositivo). */
  photo?: string;
};

/** Ajustes de la app: aspecto, unidades y recordatorios. */
export type Settings = { theme: "claro" | "oscuro" | "auto"; tempUnit: "C" | "F"; reminders: boolean; currency: string };
export const defaultSettings: Settings = { theme: "claro", tempUnit: "C", reminders: true, currency: "EUR" };

export type AppState = {
  loggedIn: boolean;
  onboarded: boolean;
  user: User;
  survey: Record<string, string[]>;
  trips: Trip[];
  /** Últimas búsquedas de Inicio (la más reciente primero). */
  recent: string[];
  /** Ids de las personas añadidas como amig@s (una cuenta nueva no tiene ninguna). */
  friends: string[];
  favorites: Favorite[];
  pending: PendingItem[];
  /** Opiniones propias y listas guardadas con nombre (se gestionan en `collections.ts`). */
  reviews: OwnReview[];
  lists: SavedList[];
  /** Conversaciones de IA guardadas por viaje; «Sin viaje» nunca se guarda. */
  aiChats: Record<string, AiChatMessage[]>;
  /** Conversaciones locales con amistades, guardadas por perfil. */
  friendChats: Record<string, FriendChatMessage[]>;
  /** Conversaciones y avisos de cada viaje en grupo. */
  groupChats: Record<string, GroupChatMessage[]>;
  settings: Settings;
};

const STORAGE_KEY = "plan-and-go-v1";

/** Viajes de ejemplo del diseño: solo para pruebas y demostraciones, nunca para una cuenta real. */
export const demoState: AppState = {
  loggedIn: false,
  onboarded: false,
  user: { name: "", username: "viajera", email: "", birthdate: "", language: "Español" },
  survey: {},
  recent: [],
  friends: [],
  favorites: [],
  pending: [],
  reviews: [],
  lists: [],
  aiChats: {},
  friendChats: {},
  groupChats: {},
  settings: defaultSettings,
  trips: [
    {
      id: "londres",
      city: "Londres",
      country: "Reino Unido",
      image: "londres",
      start: "2026-12-26",
      end: "2026-12-30",
      people: 2,
      budget: "Medio",
      interests: "Cultura, gastronomía y compras",
      status: "proximo",
      days: [
        {
          title: "Día 1",
          items: [
            "Llegada a las 9:15 am al aeropuerto de London Heathrow",
            "Check-in en el hotel a las 10:30 am",
            "12:00 Big Ben & Westminster · entrada reservada",
            "14:00 Borough Market",
            "18:00 Mercadillo navideño",
          ],
        },
        {
          title: "Día 2",
          items: [
            "9:30 Big Ben y Abadía de Westminster",
            "11:00 Museo Británico",
            "13:30 Almuerzo en Covent Garden",
            "15:30 Torre de Londres",
            "19:00 Luces navideñas por Regent Street y Oxford St.",
          ],
        },
        {
          title: "Día 3",
          items: [
            "10:00 Palacio de Buckingham y cambio de guardia",
            "12:30 Paseo por Trafalgar Square y la National Gallery",
            "14:00 Almuerzo en el Soho o Chinatown",
            "16:00 London Eye · entrada reservada",
          ],
        },
        {
          title: "Día 4",
          items: ["10:00 Camden Market", "13:00 Brunch en Notting Hill", "18:00 Musical en el West End"],
        },
      ],
      saved: [],
      checklist: [],
    },
    {
      id: "las-vegas",
      city: "Las Vegas",
      country: "Estados Unidos",
      image: "vegas",
      start: "2027-08-08",
      end: "2027-08-14",
      people: 3,
      budget: "Alto",
      interests: "Ocio nocturno, espectáculos y naturaleza",
      status: "proximo",
      days: [
        {
          title: "Día 1",
          items: ["Llegada al aeropuerto Harry Reid", "Recogida del coche de alquiler", "20:00 Paseo por el Strip"],
        },
        {
          title: "Día 2",
          items: ["Excursión al Gran Cañón", "Atardecer en Hoover Dam", "Cena en Fremont Street"],
        },
      ],
      saved: [],
      checklist: [],
    },
    {
      id: "portugal",
      city: "Portugal",
      country: "Lisboa y Oporto",
      image: "lisboa",
      start: "2026-04-10",
      end: "2026-04-15",
      people: 2,
      budget: "Medio",
      interests: "Gastronomía y miradores",
      status: "pasado",
      days: [
        { title: "Día 1", items: ["Tranvía 28 por Alfama", "Mirador de Santa Luzia", "Cena con fado"] },
        { title: "Día 2", items: ["Torre de Belém", "Pasteles de Belém", "LX Factory"] },
      ],
      saved: [],
      checklist: [],
    },
    {
      id: "italia",
      city: "Italia",
      country: "Roma y Florencia",
      image: "roma",
      start: "2025-09-02",
      end: "2025-09-09",
      people: 4,
      budget: "Medio",
      interests: "Historia y gastronomía",
      status: "pasado",
      days: [
        { title: "Día 1", items: ["Coliseo y Foro Romano", "Cena en Trastevere"] },
        { title: "Día 2", items: ["Museos Vaticanos", "Fontana di Trevi"] },
      ],
      saved: [],
      checklist: [],
    },
    {
      id: "croacia",
      city: "Croacia",
      country: "Dubrovnik y Split",
      image: "croacia",
      start: "2025-07-15",
      end: "2025-07-22",
      people: 2,
      budget: "Medio",
      interests: "Playa y naturaleza",
      status: "pasado",
      days: [
        { title: "Día 1", items: ["Murallas de Dubrovnik", "Kayak al atardecer"] },
        { title: "Día 2", items: ["Isla de Lokrum", "Ferry a Split"] },
      ],
      saved: [],
      checklist: [],
    },
  ],
};

/** Estado de partida: sin sesión y sin ningún viaje. */
export const initialState: AppState = { ...demoState, trips: [] };
const DEMO_IDS = new Set(demoState.trips.map((t) => t.id));

// ---------- Reglas puras (testeables) ----------

/** "Añadir a mi viaje" guarda el elemento en el próximo viaje (o en el indicado). */
export function addItemToTrip(
  state: AppState,
  item: Omit<SavedItem, "id">,
  tripId?: string,
): { state: AppState; tripId: string; itemId: string; duplicate?: boolean } | null {
  const target = tripId
    ? state.trips.find((t) => t.id === tripId)
    : nextTrip(state);
  if (!target) return null;
  const same = target.saved.find((s) => s.kind === item.kind && s.title === item.title && (s.detail ?? "") === (item.detail ?? ""));
  if (same) return { state, tripId: target.id, itemId: same.id, duplicate: true };
  const itemId = `${item.kind}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  const nextState: AppState = {
    ...state,
    trips: state.trips.map((t) => (t.id === target.id ? { ...t, saved: [...t.saved, { ...item, id: itemId }] } : t)),
  };
  const withNotice = target.group
    ? appendGroupMessage(nextState, target.id, {
      id: `aviso-${itemId}`,
      memberId: "sistema",
      name: "Plan & Go",
      text: `${state.user.name || state.user.username || "Tú"} ha añadido «${item.title}» al viaje.`,
      at: new Date().toISOString(),
      system: true,
    })
    : nextState;
  return { tripId: target.id, itemId, state: withNotice };
}

/** "Anular" deshace lo que se acaba de añadir. */
export function removeItemFromTrip(state: AppState, tripId: string, itemId: string): AppState {
  return {
    ...state,
    trips: state.trips.map((t) => (t.id === tripId ? { ...t, saved: t.saved.filter((s) => s.id !== itemId) } : t)),
  };
}

export function toggleChecklist(state: AppState, tripId: string, key: string): AppState {
  return {
    ...state,
    trips: state.trips.map((t) =>
      t.id === tripId
        ? { ...t, checklist: t.checklist.includes(key) ? t.checklist.filter((k) => k !== key) : [...t.checklist, key] }
        : t,
    ),
  };
}

/** El próximo viaje: el que aún no ha terminado y tiene la fecha de salida más cercana. */
export function nextTrip(state: AppState, today = todayIso()): Trip | undefined {
  return [...state.trips].filter((t) => tripStatus(t, today) === "proximo").toSorted((a, b) => a.start.localeCompare(b.start))[0];
}

/** Próximo o pasado según la fecha de vuelta (hoy en formato yyyy-mm-dd). */
export function tripStatus(t: Pick<Trip, "end">, today: string): Trip["status"] {
  return t.end && t.end < today ? "pasado" : "proximo";
}
export function todayIso(date = new Date()): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

/** Días que faltan hasta la salida (0 si es hoy o ya ha empezado). */
export function daysUntil(start: string, today: string): number {
  const ms = new Date(`${start}T00:00:00Z`).getTime() - new Date(`${today}T00:00:00Z`).getTime();
  return Math.max(0, Math.round(ms / 86_400_000));
}

const PER_PERSON_KINDS: ItemKind[] = ["restaurante", "actividad", "oferta", "grupo"];

/** Datos guardados de versiones anteriores: rellena campos nuevos y recalcula el estado. */
export function migrateState(raw: Partial<AppState>, today: string): AppState {
  const merged = { ...initialState, ...raw, user: { ...initialState.user, ...raw.user } };
  return {
    ...merged,
    friends: merged.friends ?? [],
    favorites: merged.favorites ?? [],
    pending: merged.pending ?? [],
    reviews: merged.reviews ?? [],
    lists: merged.lists ?? [],
    aiChats: merged.aiChats ?? {},
    friendChats: merged.friendChats ?? {},
    groupChats: merged.groupChats ?? {},
    settings: { ...defaultSettings, ...merged.settings },
    // Los viajes de ejemplo de versiones anteriores se quitan si no se han tocado.
    trips: (merged.trips ?? []).filter((t) => !(DEMO_IDS.has(t.id) && !(t.saved ?? []).length && !(t.checklist ?? []).length && !t.completed)).map((t) => ({
      ...t,
      days: t.days ?? [],
      // Lo guardado antes de distinguir "por persona": actividades y restaurantes siempre lo son.
      saved: (t.saved ?? []).map((s) => (PER_PERSON_KINDS.includes(s.kind) && typeof s.price === "number" && s.pricePerPerson === undefined && !s.unitPrice ? { ...s, pricePerPerson: true } : s)),
      checklist: t.checklist ?? [],
      interests: t.interests ?? "",
      group: t.group ?? false,
      completed: t.completed ?? false,
      members: t.members ?? [],
      docs: t.docs ?? [],
      polls: t.polls ?? [],
      status: tripStatus(t, today),
    })),
  };
}

/** Itinerario: añadir, borrar y mover planes dentro de un día. */
export function editDay(
  days: TripDay[],
  dayIndex: number,
  op: { type: "add"; text: string } | { type: "remove"; index: number } | { type: "move"; index: number; dir: -1 | 1 },
): TripDay[] {
  return days.map((d, i) => {
    if (i !== dayIndex) return d;
    const items = [...d.items];
    if (op.type === "add") { if (op.text.trim()) items.push(op.text.trim()); }
    else if (op.type === "remove") items.splice(op.index, 1);
    else {
      const j = op.index + op.dir;
      if (j < 0 || j >= items.length) return d;
      [items[op.index], items[j]] = [items[j]!, items[op.index]!];
    }
    return { ...d, items };
  });
}

/** Borrar un viaje quita también sus conversaciones. */
export function deleteTrip(state: AppState, tripId: string): AppState {
  return {
    ...state,
    trips: state.trips.filter((t) => t.id !== tripId),
    aiChats: Object.fromEntries(Object.entries(state.aiChats).filter(([id]) => id !== tripId)),
    groupChats: Object.fromEntries(Object.entries(state.groupChats).filter(([id]) => id !== tripId)),
  };
}

/** Añade un mensaje solo a la conversación del viaje indicado (máximo 100 mensajes). */
export function appendAiMessage(state: AppState, tripId: string, message: AiChatMessage): AppState {
  return { ...state, aiChats: { ...state.aiChats, [tripId]: [...(state.aiChats[tripId] ?? []), message].slice(-100) } };
}

/** Descartar una propuesta de itinerario de la IA: el mensaje se queda, la propuesta desaparece. */
export function discardAiProposal(state: AppState, tripId: string, index: number): AppState {
  const chat = state.aiChats[tripId];
  if (!chat?.[index]?.days) return state;
  return { ...state, aiChats: { ...state.aiChats, [tripId]: chat.map((m, i) => { if (i !== index) return m; const { days: _days, ...rest } = m; return { ...rest, text: `${m.text}\n(Propuesta descartada)` }; }) } };
}

/** Guarda un mensaje en la conversación de esa amistad (máximo 100). */
export function appendFriendMessage(state: AppState, friendId: string, message: FriendChatMessage): AppState {
  return { ...state, friendChats: { ...state.friendChats, [friendId]: [...(state.friendChats[friendId] ?? []), message].slice(-100) } };
}

/** Guarda un mensaje o aviso en el chat de ese viaje (máximo 100). */
export function appendGroupMessage(state: AppState, tripId: string, message: GroupChatMessage): AppState {
  if (!state.trips.some((trip) => trip.id === tripId)) return state;
  return { ...state, groupChats: { ...state.groupChats, [tripId]: [...(state.groupChats[tripId] ?? []), message].slice(-100) } };
}

export function updateTrip(state: AppState, tripId: string, patch: Partial<Trip>): AppState {
  return { ...state, trips: state.trips.map((t) => (t.id === tripId ? { ...t, ...patch } : t)) };
}

/** Una cuenta nueva empieza sin viajes. */
export function registerUser(state: AppState, user: Partial<User>): AppState {
  return { ...state, loggedIn: true, onboarded: false, survey: {}, trips: [], friends: [], favorites: [], pending: [], aiChats: {}, friendChats: {}, groupChats: {}, recent: [], user: { ...initialState.user, ...user } };
}

/** Apartados que cuentan para la barra "cuánto has organizado" de cada viaje. */
export const PROGRESS_STEPS: { id: string; label: string; done: (t: Trip) => boolean }[] = [
  { id: "transporte", label: "Transporte", done: (t) => t.saved.some((s) => s.kind === "vuelo" || s.kind === "transporte" || s.kind === "coche") },
  { id: "alojamiento", label: "Alojamiento", done: (t) => t.saved.some((s) => s.kind === "hotel") },
  { id: "actividades", label: "Actividades", done: (t) => t.saved.some((s) => s.kind === "actividad" || s.kind === "oferta" || s.kind === "plan" || s.kind === "grupo") },
  { id: "restaurantes", label: "Restaurantes", done: (t) => t.saved.some((s) => s.kind === "restaurante") },
  { id: "equipaje", label: "Equipaje", done: (t) => packingComplete(t, t.checklist) },
  { id: "documentos", label: "Documentos", done: (t) => (t.docs ?? []).length > 0 },
];

/** Porcentaje organizado (0-100). Si se marca como completado, 100. */
export function tripProgress(t: Trip): number {
  if (t.completed) return 100;
  const done = PROGRESS_STEPS.filter((s) => s.done(t)).length;
  return Math.round((done / PROGRESS_STEPS.length) * 100);
}

/** Noches entre la ida y la vuelta (mínimo 1). */
export function tripNights(t: Partial<Pick<Trip, "start" | "end">>): number {
  if (!t.start || !t.end) return 1;
  const ms = new Date(`${t.end}T00:00:00Z`).getTime() - new Date(`${t.start}T00:00:00Z`).getTime();
  const n = Math.round(ms / 86_400_000);
  return Number.isFinite(n) && n > 0 ? n : 1;
}

/** Días de alquiler, incluidos el primero y el último (mínimo 1). */
export function tripRentalDays(t: Partial<Pick<Trip, "start" | "end">>): number {
  if (!t.start || !t.end) return 1;
  const ms = new Date(`${t.end}T00:00:00Z`).getTime() - new Date(`${t.start}T00:00:00Z`).getTime();
  const days = Math.round(ms / 86_400_000) + 1;
  return Number.isFinite(days) && days > 0 ? days : 1;
}

/** Coste total: por noche, por día de alquiler o por persona, según el elemento. */
export function itemCost(s: SavedItem, t: Partial<Pick<Trip, "start" | "end" | "people">>): number {
  if (typeof s.unitPrice === "number" && s.unitPrice > 0 && s.per) return s.unitPrice * (s.per === "dia" ? tripRentalDays(t) : tripNights(t));
  if (typeof s.price !== "number" || s.price <= 0) return 0;
  return s.pricePerPerson ? s.price * Math.max(1, Math.round(t.people ?? 1)) : s.price;
}

/** Cómo sale el total de un elemento: "80 € × 4 noches", "20 € × 3 personas"; vacío si es un precio único. */
export function costFormula(s: SavedItem, t: Partial<Pick<Trip, "start" | "end" | "people">>): string {
  if (typeof s.unitPrice === "number" && s.unitPrice > 0 && s.per) {
    const n = s.per === "dia" ? tripRentalDays(t) : tripNights(t);
    return `${s.unitPrice} € × ${n} ${s.per === "dia" ? (n === 1 ? "día" : "días") : n === 1 ? "noche" : "noches"}`;
  }
  const people = Math.max(1, Math.round(t.people ?? 1));
  return s.pricePerPerson && typeof s.price === "number" && s.price > 0 && people > 1 ? `${s.price} € × ${people} personas` : "";
}

/** Total gastado: suma de los precios de lo guardado (lo que no tiene precio no cuenta). */
export function tripSpent(t: Pick<Trip, "saved"> & Partial<Pick<Trip, "start" | "end" | "people">>): number {
  return t.saved.reduce((n, s) => n + itemCost(s, t), 0);
}

/** Próximo, en curso (hoy cae entre la ida y la vuelta) o pasado. */
export type TripPhase = "proximo" | "en_curso" | "pasado";
export function tripPhase(t: Pick<Trip, "start" | "end">, today: string): TripPhase {
  if (t.end && t.end < today) return "pasado";
  return t.start && t.start <= today ? "en_curso" : "proximo";
}

/** Duplicar: mismo destino, fechas, personas, intereses e itinerario; sin reservas, maleta ni documentos. */
export function duplicateTrip(state: AppState, tripId: string, newId: string): AppState {
  const i = state.trips.findIndex((t) => t.id === tripId);
  const t = state.trips[i];
  if (!t) return state;
  const copy: Trip = { ...t, id: newId, saved: [], checklist: [], docs: [], expenses: [], polls: [], completed: false };
  return { ...state, trips: [...state.trips.slice(0, i + 1), copy, ...state.trips.slice(i + 1)] };
}

/** Deshacer un borrado: el viaje vuelve a su sitio (si no está ya). */
export function restoreTrip(state: AppState, trip: Trip, index: number): AppState {
  if (state.trips.some((t) => t.id === trip.id)) return state;
  const at = Math.max(0, Math.min(index, state.trips.length));
  return { ...state, trips: [...state.trips.slice(0, at), trip, ...state.trips.slice(at)] };
}

export function addDoc(state: AppState, tripId: string, doc: TripDoc): AppState {
  if (!doc.title.trim()) return state;
  return { ...state, trips: state.trips.map((t) => (t.id === tripId ? { ...t, docs: [...(t.docs ?? []), { ...doc, title: doc.title.trim(), note: doc.note.trim() }] } : t)) };
}
export function removeDoc(state: AppState, tripId: string, docId: string): AppState {
  return { ...state, trips: state.trips.map((t) => (t.id === tripId ? { ...t, docs: (t.docs ?? []).filter((d) => d.id !== docId) } : t)) };
}

/** Búsquedas recientes: sin repetir (ignora mayúsculas), la última primero, máximo 5. */
export function addRecentSearch(recent: string[], q: string): string[] {
  const v = q.trim();
  if (v.length < 2) return recent;
  return [v, ...recent.filter((r) => r.toLowerCase() !== v.toLowerCase())].slice(0, 5);
}

const categoryLabel = (k: ItemKind) => (k === "vuelo" || k === "transporte" || k === "coche" ? "Transporte" : k === "hotel" ? "Alojamiento" : k === "restaurante" ? "Restaurantes" : "Actividades");

/** Gasto por apartado (solo lo que tiene precio), de mayor a menor. */
export function spentByCategory(t: Pick<Trip, "saved"> & Partial<Pick<Trip, "start" | "end" | "people">>): { label: string; amount: number }[] {
  const label = categoryLabel;
  const sums = new Map<string, number>();
  for (const s of t.saved) { const c = itemCost(s, t); if (c > 0) sums.set(label(s.kind), (sums.get(label(s.kind)) ?? 0) + c); }
  return [...sums].map(([l, amount]) => ({ label: l, amount })).toSorted((a, b) => b.amount - a.amount);
}

/** Presupuesto detallado: cada apartado con sus elementos, su cálculo y su total. */
export function budgetLines(t: Pick<Trip, "saved"> & Partial<Pick<Trip, "start" | "end" | "people">>): { label: string; amount: number; items: { id: string; title: string; formula: string; amount: number }[] }[] {
  return spentByCategory(t).map((c) => ({
    ...c,
    items: t.saved.filter((s) => itemCost(s, t) > 0 && categoryLabel(s.kind) === c.label).map((s) => ({ id: s.id, title: s.title, formula: costFormula(s, t), amount: itemCost(s, t) })),
  }));
}

/** Añadir o quitar a alguien de mis amig@s. */
export function toggleFriend(state: AppState, id: string): AppState {
  const mine = state.friends ?? [];
  return { ...state, friends: mine.includes(id) ? mine.filter((f) => f !== id) : [...mine, id] };
}

/** Guardar o quitar un favorito. */
export function toggleFavorite(state: AppState, fav: Favorite): AppState {
  const favs = state.favorites ?? [];
  const has = favs.some((f) => f.kind === fav.kind && f.id === fav.id);
  return { ...state, favorites: has ? favs.filter((f) => !(f.kind === fav.kind && f.id === fav.id)) : [{ kind: fav.kind, id: fav.id }, ...favs] };
}
export function isFavorite(state: Pick<AppState, "favorites">, kind: Favorite["kind"], id: string): boolean {
  return (state.favorites ?? []).some((f) => f.kind === kind && f.id === id);
}

/**
 * Crear un viaje. Si se venía de "añadir" algo sin tener viaje (o de una oferta o recomendación),
 * eso queda ya guardado en el viaje nuevo. Lo pendiente se vacía siempre.
 */
export function addTripWithPending(state: AppState, trip: Trip, usePending: boolean, today: string): AppState {
  const saved = [...trip.saved];
  if (usePending) {
    (state.pending ?? []).forEach((p, i) => {
      if (!saved.some((s) => s.kind === p.kind && s.title === p.title)) saved.push({ ...p, id: `${p.kind}-p${i}-${trip.id}` });
    });
  }
  return { ...state, pending: [], trips: [{ ...trip, saved, status: tripStatus(trip, today) }, ...state.trips] };
}

/** Fechas de una oferta ("11-05" a "11-10"): la próxima vez que caen, a partir de hoy. */
export function nextDates(startMD: string, endMD: string, today: string): { start: string; end: string } {
  let year = Number(today.slice(0, 4));
  if (`${year}-${startMD}` < today) year += 1;
  return { start: `${year}-${startMD}`, end: `${endMD < startMD ? year + 1 : year}-${endMD}` };
}

// ---------- Almacén en el navegador ----------

let state: AppState = initialState;
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    state = migrateState(raw ? JSON.parse(raw) : {}, todayIso());
  } catch {
    /* datos corruptos: empezamos de cero */
  }
}

export function getState(): AppState {
  load();
  return state;
}

export function setState(updater: (s: AppState) => AppState) {
  load();
  state = updater(state);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* sin almacenamiento disponible */
  }
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

export function useAppState(): AppState {
  return useSyncExternalStore(subscribe, getState, () => initialState);
}

export const actions = {
  login(email: string) {
    setState((s) => ({ ...s, loggedIn: true, onboarded: true, user: { ...s.user, email: email || s.user.email } }));
  },
  register(user: Partial<User>) {
    setState((s) => registerUser(s, user));
  },
  logout() {
    setState((s) => ({ ...s, loggedIn: false }));
  },
  finishOnboarding(survey: Record<string, string[]>) {
    setState((s) => ({ ...s, onboarded: true, survey }));
  },
  updateSettings(patch: Partial<Settings>) {
    setState((s) => ({ ...s, settings: { ...s.settings, ...patch } }));
  },
  /** Eliminar la cuenta: borra del dispositivo todo lo guardado (viajes, chats, perfil) y cierra la sesión. */
  deleteAccount() {
    setState((s) => ({ ...initialState, settings: s.settings }));
  },
  updateUser(user: Partial<User>) {
    setState((s) => ({ ...s, user: { ...s.user, ...user } }));
  },
  addTrip(trip: Trip, usePending = false) {
    setState((s) => addTripWithPending(s, trip, usePending, todayIso()));
  },
  setPending(items: PendingItem[]) {
    setState((s) => ({ ...s, pending: items }));
  },
  toggleFriend(id: string) {
    setState((s) => toggleFriend(s, id));
  },
  toggleFavorite(fav: Favorite) {
    setState((s) => toggleFavorite(s, fav));
  },
  addItem(item: Omit<SavedItem, "id">, tripId?: string) {
    let result: { tripId: string; itemId: string; duplicate?: boolean } | null = null;
    setState((s) => {
      const r = addItemToTrip(s, item, tripId);
      if (!r) return s;
      result = { tripId: r.tripId, itemId: r.itemId, ...(r.duplicate ? { duplicate: true } : {}) };
      return r.state;
    });
    return result as { tripId: string; itemId: string; duplicate?: boolean } | null;
  },
  removeItem(tripId: string, itemId: string) {
    setState((s) => removeItemFromTrip(s, tripId, itemId));
  },
  deleteTrip(tripId: string) {
    setState((s) => deleteTrip(s, tripId));
  },
  appendAiMessage(tripId: string, message: AiChatMessage) {
    setState((s) => appendAiMessage(s, tripId, message));
  },
  discardAiProposal(tripId: string, index: number) {
    setState((s) => discardAiProposal(s, tripId, index));
  },
  appendFriendMessage(friendId: string, message: FriendChatMessage) {
    setState((s) => appendFriendMessage(s, friendId, message));
  },
  appendGroupMessage(tripId: string, message: GroupChatMessage) {
    setState((s) => appendGroupMessage(s, tripId, message));
  },
  updateTrip(tripId: string, patch: Partial<Trip>) {
    setState((s) => updateTrip(s, tripId, patch));
  },
  editDay(tripId: string, dayIndex: number, op: Parameters<typeof editDay>[2]) {
    setState((s) => ({ ...s, trips: s.trips.map((t) => (t.id === tripId ? { ...t, days: editDay(t.days, dayIndex, op) } : t)) }));
  },
  duplicateTrip(tripId: string) {
    const newId = `${tripId}-copia-${Date.now().toString(36)}`;
    setState((s) => duplicateTrip(s, tripId, newId));
    return newId;
  },
  restoreTrip(trip: Trip, index: number) {
    setState((s) => restoreTrip(s, trip, index));
  },
  addDoc(tripId: string, doc: Omit<TripDoc, "id">) {
    setState((s) => addDoc(s, tripId, { ...doc, id: `doc-${Date.now().toString(36)}` }));
  },
  removeDoc(tripId: string, docId: string) {
    setState((s) => removeDoc(s, tripId, docId));
  },
  addRecent(q: string) {
    setState((s) => ({ ...s, recent: addRecentSearch(s.recent ?? [], q) }));
  },
  clearRecent() {
    setState((s) => ({ ...s, recent: [] }));
  },
  toggleChecklist(tripId: string, key: string) {
    setState((s) => toggleChecklist(s, tripId, key));
  },
};

export { formatDay, formatRange } from "./dates";

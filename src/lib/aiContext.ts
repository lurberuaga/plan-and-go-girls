import { isRecord } from "./utils";
import type { AnyRouter } from "@tanstack/react-router";
import { carComparison, compareModes } from "./data";

/** Búsqueda que la usuaria tiene abierta en el comparador de Transporte. */
export type ActiveCompare = { from: string; to: string; pax: number };
export type CompareRow = { mode: string; hours: number; price: number; co2: number };

/** Las cifras del comparador (avión, tren, autobús, barco) más el coche, por persona y trayecto. */
export function compareRows(c: ActiveCompare): CompareRow[] {
  return [...compareModes(c.from, c.to).map(({ mode, hours, price, co2 }) => ({ mode, hours, price, co2 })), carComparison(c.pax)];
}

const plain = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const MODE_WORDS: Record<string, string[]> = {
  Avión: ["avion", "vuelo", "volar"], Tren: ["tren", "ave"], Autobús: ["autobus", "bus"], Barco: ["barco", "ferry"], Coche: ["coche", "conducir", "carretera"],
};
/** Transportes que nombra la pregunta ("¿tren o coche?" → Tren y Coche). */
export function modesInQuestion(question: string): string[] {
  const words = plain(question).split(/[^a-z]+/);
  return Object.entries(MODE_WORDS).filter(([, keys]) => keys.some((k) => words.includes(k))).map(([mode]) => mode);
}
export function asksAboutTransport(question: string): boolean {
  const q = plain(question);
  return modesInQuestion(question).length > 0 || q.includes("transporte") || q.includes("contamina") || q.includes("como llego") || q.includes("como voy");
}

const CRITERIA = [
  { key: "hours", win: "es el más rápido", care: "llegar antes" },
  { key: "price", win: "es el más barato", care: "gastar menos" },
  { key: "co2", win: "es el que menos contamina", care: "contaminar menos" },
] as const;
const article = (mode: string) => `el ${mode.toLowerCase()}`;
const line = (r: CompareRow) => `· ${r.mode}: ${r.hours} h · desde ${r.price}€ · ${r.co2} kg CO₂`;

/**
 * Recomendación razonada con las cifras del comparador: gana el transporte que es mejor en más cosas
 * (duración, precio, CO₂); si empatan, el más barato. Compara solo los transportes que nombra la pregunta
 * cuando nombra al menos dos.
 */
export function recommendTransport(c: ActiveCompare, question: string): string {
  const all = compareRows(c);
  const named = modesInQuestion(question);
  const rows = named.length >= 2 ? all.filter((r) => named.includes(r.mode)) : all;
  const best = (k: "hours" | "price" | "co2") => rows.reduce((a, b) => (b[k] < a[k] ? b : a));
  const wins = (r: CompareRow) => CRITERIA.filter((x) => best(x.key) === r);
  const winner = rows.reduce((a, b) => (wins(b).length > wins(a).length || (wins(b).length === wins(a).length && b.price < a.price) ? b : a));
  const reasons = wins(winner).map((x) => x.win);
  const others = CRITERIA.filter((x) => best(x.key) !== winner).map((x) => `si prefieres ${x.care}, mejor ${article(best(x.key).mode)}`);
  return [
    `Con los datos del comparador (${c.from} → ${c.to}, ${c.pax} ${c.pax === 1 ? "viajero" : "viajeros"}; aproximados, por persona y trayecto):`,
    ...rows.map(line),
    `Te recomiendo ${article(winner.mode)}: ${reasons.join(" y ")}.${others.length ? ` Eso sí, ${others.join("; ")}.` : ""}`,
  ].join("\n");
}

/** Sugerencias rápidas del chat según la pantalla desde la que se abre. */
export function suggestionsFor(origin: string | null, city: string | undefined, compare: ActiveCompare | null): string[] {
  const en = city ? ` en ${city}` : "";
  const o = origin ?? "";
  if (o.startsWith("/transporte") || o.startsWith("/vuelos") || o.startsWith("/extra/transporte")) {
    return compare
      ? [`¿Tren o coche para ir de ${compare.from} a ${compare.to}?`, "¿Cuál es la opción más barata?", "¿Cuál contamina menos?", `¿Qué transporte me recomiendas para ${compare.pax} ${compare.pax === 1 ? "persona" : "personas"}?`]
      : ["¿Qué transporte me recomiendas?", "¿Tren o coche?", "¿Cuándo sale más barato volar?", `¿Cómo me muevo${en || " por la ciudad"}?`];
  }
  if (o.startsWith("/extra/coches")) return ["¿Me compensa alquilar un coche?", "¿Tren o coche?", "¿Qué seguro del coche necesito?", "¿Qué documentos piden para alquilar?"];
  if (o.startsWith("/hoteles")) return [`¿En qué zona me alojo${en}?`, "¿Hotel o apartamento?", `Alojamiento barato y bien situado${en}`, "¿Cuándo conviene reservar?"];
  if (o.startsWith("/restaurantes")) return [`¿Dónde comer bien${en}?`, `Platos típicos que probar${en}`, "Restaurantes baratos", "Opciones sin gluten o veganas"];
  if (o.startsWith("/actividades")) return [`¿Qué actividades hacer${en}?`, "Planes gratis", "Planes para un día de lluvia", "Planes para ir con niños"];
  if (o.startsWith("/ofertas")) return ["¿Qué oferta me conviene más?", "¿A dónde puedo ir un fin de semana?", "Ideas para viajar con poco dinero"];
  if (o.startsWith("/destinos")) return ["¿Qué ver en 3 días?", "¿Cuál es la mejor época para ir?", "¿Es un destino caro?", "¿Qué zona es mejor para alojarse?"];
  if (o.startsWith("/extra/idiomas")) return ["Frases básicas para saludar", "¿Cómo pido la cuenta?", "¿Cómo pregunto una dirección?", "Palabras útiles en una emergencia"];
  if (o.startsWith("/extra/grupo") || o.startsWith("/mensajes") || o.startsWith("/extra/amigos")) return ["Ideas para un viaje en grupo", "¿Cómo repartimos los gastos?", "Destinos para ir con amigas", "Planes para un grupo grande"];
  if (o.endsWith("/preparar")) return ["¿Qué llevo en la maleta?", "¿Qué documentos necesito?", "¿Necesito adaptador de enchufe?", "¿Llevo efectivo o tarjeta?"];
  if (o.endsWith("/votaciones")) return ["Ideas de planes para votar", "¿Cómo repartimos los gastos?", "Planes para un grupo grande"];
  if (o.startsWith("/perfil") || o.startsWith("/ajustes")) return ["¿Qué destino va con mis gustos?", "Ideas para mi próximo viaje", "¿A dónde puedo ir un fin de semana?"];
  return city
    ? ["Hazme el itinerario", "¿Qué transporte me recomiendas?", `Restaurantes en ${city}`, "¿Qué actividades hacer?", "¿Qué llevo en la maleta?"]
    : ["¿A dónde puedo ir un fin de semana?", "Ideas para viajar con poco dinero", "¿Qué llevo en la maleta en diciembre?"];
}

/**
 * Texto de la respuesta mientras llega: la IA envía un JSON que empieza por "text",
 * y esto saca lo que ya se puede leer de ese campo aunque el JSON esté a medias.
 */
export function partialText(json: string): string {
  const start = /^\s*\{\s*"text"\s*:\s*"/.exec(json);
  if (!start) return "";
  let body = "";
  for (let i = start[0].length; i < json.length; i++) {
    const ch = json[i]!;
    if (ch === '"') break;
    if (ch === "\\") {
      const next = json[i + 1];
      if (next === undefined) break;
      if (next === "u") {
        if (i + 6 > json.length) break;
        body += json.slice(i, i + 6);
        i += 5;
      } else { body += ch + next; i += 1; }
    } else body += ch;
  }
  try {
    const value: unknown = JSON.parse(`"${body}"`);
    return typeof value === "string" ? value : "";
  } catch { return ""; }
}

/* ── Contexto de la sesión (solo navegador): comparador abierto y pantalla desde la que se abre el chat ── */
const KEY = "plan-and-go-ai-context";
type Session = { compare: ActiveCompare | null; origin: string | null };
export function readAiSession(): Session {
  if (typeof window === "undefined") return { compare: null, origin: null };
  try {
    const parsed: unknown = JSON.parse(window.sessionStorage.getItem(KEY) ?? "{}");
    const raw = isRecord(parsed) ? parsed : {};
    const c = raw["compare"];
    const compare = isRecord(c) && typeof c["from"] === "string" && typeof c["to"] === "string" && typeof c["pax"] === "number" ? { from: c["from"], to: c["to"], pax: c["pax"] } : null;
    return { compare, origin: typeof raw["origin"] === "string" ? raw["origin"] : null };
  } catch { return { compare: null, origin: null }; }
}
function writeAiSession(patch: Partial<Session>) {
  if (typeof window === "undefined") return;
  try { window.sessionStorage.setItem(KEY, JSON.stringify({ ...readAiSession(), ...patch })); } catch { /* sin almacenamiento */ }
}
export function setActiveCompare(compare: ActiveCompare | null) { writeAiSession({ compare }); }

/** Recuerda desde qué pantalla se abre el chat con la IA, para adaptar las sugerencias. */
export function installAiOrigin(router: AnyRouter) {
  if (typeof window === "undefined") return;
  // Antes de navegar: así el chat ya lo encuentra guardado cuando se pinta.
  router.subscribe("onBeforeNavigate", ({ fromLocation, toLocation }) => {
    if (toLocation.pathname === "/ia" && fromLocation && fromLocation.pathname !== "/ia") writeAiSession({ origin: fromLocation.pathname });
  });
}

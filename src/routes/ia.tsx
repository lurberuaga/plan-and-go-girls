import { useEffect, useRef, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { AppScreen } from "@/components/app/AppScreen";
import { Icon } from "@/components/app/Icon";
import { useAddToTrip } from "@/components/app/AddedOverlay";
import { activities, aiReply, restaurants, searchTransport } from "@/lib/data";
import { buildItinerary } from "@/lib/itinerary";
import { actions, formatRange, todayIso, tripStatus, useAppState, type AiChatMessage, type Trip } from "@/lib/store";
import { sameCity, tripSearch, useTripFromSearch } from "@/lib/tripContext";
import { asksAboutTransport, compareRows, partialText, readAiSession, recommendTransport, suggestionsFor, type ActiveCompare } from "@/lib/aiContext";
import type { AiInput } from "@/lib/ai.schema";
import { aiAnswer } from "@/lib/ai.schema";
import { isRecord } from "@/lib/utils";
import { pageHead } from "@/lib/seo";
import { getLocale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/ia")({
  validateSearch: tripSearch,
  head: () => pageHead("Chat con IA", "Tu asistente de viajes crea el itinerario día a día y te recomienda transporte, restaurantes y actividades."),
  component: IaChat,
});

const PROFILE_KEYS = ["con-quien", "actividades", "presupuesto", "alimentacion", "ritmo", "epoca", "transporte", "prioridad", "logistica"] as const;
type Msg = AiChatMessage;
const NO_MSGS: Msg[] = [];

function welcome(t: Trip | undefined): Msg {
  return t
    ? { from: "ia", text: `¡Hola! 😊 Veo tu viaje a ${t.city} (${formatRange(t.start, t.end)}, ${t.people} ${t.people === 1 ? "persona" : "personas"}${t.interests ? `, os gusta: ${t.interests}` : ""}). ¿Te preparo el itinerario día a día?` }
    : { from: "ia", text: "¡Hola! Soy tu asistente de viajes. Pregúntame lo que quieras: destinos, ideas, dudas… Y si quieres que hablemos de uno de tus viajes, elígelo arriba." };
}

/** Respuestas de ejemplo: solo se usan de reserva si la IA real no responde. */
function answer(text: string, t: Trip | undefined, compare: ActiveCompare | null): Msg {
  const q = text.toLowerCase();
  // Con el comparador de Transporte abierto, la comparación sale de sus mismas cifras.
  if (compare && asksAboutTransport(text)) return { from: "ia", text: recommendTransport(compare, text) };
  if (t && (q.includes("itinerario") || q.includes("plan") || q.includes("día"))) {
    const days = buildItinerary(t, activities, restaurants);
    return { from: "ia", text: `Aquí tienes una propuesta de ${days.length} ${days.length === 1 ? "día" : "días"} en ${t.city}:`, days };
  }
  if (t && q.includes("transporte")) {
    const opts = [...searchTransport("Avión", "Madrid", t.city).slice(0, 1), ...searchTransport("Tren", "Madrid", t.city).slice(0, 1), ...searchTransport("Autobús", "Madrid", t.city).slice(0, 1)];
    return { from: "ia", text: `Para llegar a ${t.city} te recomiendo:`, recs: opts.map((o) => ({ kind: o.mode === "Avión" ? "vuelo" : "transporte", title: `${o.mode} ${o.airline} ${o.depart}`, detail: `${o.duration} · ${o.price}€ por persona`, price: o.price })) };
  }
  if (t && (q.includes("restaurante") || q.includes("comer") || q.includes("cenar"))) {
    const list = restaurants.filter((r) => sameCity(r.city, t.city)).slice(0, 3);
    if (list.length) return { from: "ia", text: `Mis restaurantes favoritos en ${t.city}:`, recs: list.map((r) => ({ kind: "restaurante", title: r.name, detail: `${r.category} · ~${r.price}€` })) };
  }
  if (t && (q.includes("actividad") || q.includes("ver") || q.includes("hacer"))) {
    const list = activities.filter((a) => sameCity(a.city, t.city)).slice(0, 3);
    if (list.length) return { from: "ia", text: `Planes que no te puedes perder en ${t.city}:`, recs: list.map((a) => ({ kind: "actividad", title: a.name, detail: a.price ? `${a.price}€` : "Gratis" })) };
  }
  return { from: "ia", text: aiReply(text) };
}

function IaChat() {
  const state = useAppState();
  const fromSearch = useTripFromSearch();
  // El viaje se calcula en cada render: al recargar la página los viajes guardados llegan después del primer pintado.
  // Desde el menú la conversación empieza sin ningún viaje; desde un viaje, con ese viaje. "" = sin viaje.
  const [picked, setPicked] = useState<string | undefined>();
  const tripId = picked === "" ? undefined : (picked ?? fromSearch?.id);
  const trip = state.trips.find((t) => t.id === tripId);
  const [noTripMsgs, setNoTripMsgs] = useState<Msg[]>([]);
  const msgs = tripId ? (state.aiChats[tripId] ?? NO_MSGS) : noTripMsgs;
  const [text, setText] = useState("");
  const [typing, setTyping] = useState(false);
  // Texto de la respuesta que está llegando, para enseñarlo poco a poco.
  const [draft, setDraft] = useState("");
  // Comparador abierto y pantalla desde la que se ha entrado: se leen del navegador tras el primer pintado.
  const [session, setSession] = useState<{ compare: ActiveCompare | null; origin: string | null }>({ compare: null, origin: null });
  useEffect(() => {
    setSession(readAiSession());
  }, []);
  const end = useRef<HTMLDivElement>(null);
  const { add, overlay } = useAddToTrip();
  useEffect(() => {
    if (msgs.length > 0 || typing) end.current?.scrollIntoView({ block: "end", behavior: "smooth" });
  }, [msgs, typing, draft]);

  const suggestions = suggestionsFor(session.origin, trip?.city, session.compare);

  function appendChat(contextId: string | undefined, message: Msg) {
    if (contextId) actions.appendAiMessage(contextId, message);
    else setNoTripMsgs((current) => [...current, message]);
  }
  async function send(t: string) {
    if (!t.trim() || typing) return;
    const contextId = tripId;
    const contextTrip = trip;
    const mine: Msg = { from: "yo", text: t.trim() };
    const history = [...msgs, mine].slice(-12).map((m) => ({
      role: m.from === "ia" ? ("assistant" as const) : ("user" as const),
      content: (m.text + (m.days ? `\n${m.days.map((d) => `${d.title}: ${d.items.join("; ")}`).join("\n")}` : "")).slice(0, 4000) || "…",
    }));
    appendChat(contextId, mine);
    setText("");
    setTyping(true);
    let reply: Msg | null = null;
    let reason = "error";
    const compare = session.compare;
    const payload: AiInput = {
      messages: history,
      trip: contextTrip
        ? { city: contextTrip.city, country: contextTrip.country, start: contextTrip.start, end: contextTrip.end, people: contextTrip.people, budget: contextTrip.budget, interests: contextTrip.interests, saved: contextTrip.saved.slice(0, 40).map((s) => `${s.kind}: ${s.title}${s.detail ? ` (${s.detail})` : ""}`.slice(0, 160)), ...(contextTrip.days.length ? { itinerary: contextTrip.days.slice(0, 14).map((d) => `${d.title}: ${d.items.join("; ")}`.slice(0, 800)) } : {}) }
        : null,
      // Las respuestas del cuestionario: la IA las usa para aconsejar sin volver a preguntar.
      profile: Object.fromEntries(PROFILE_KEYS.filter((k) => (state.survey[k] ?? []).length > 0).map((k) => [k, (state.survey[k] ?? []).slice(0, 12).map((a) => a.slice(0, 100))])),
      // Las cifras del comparador de Transporte que está abierto, para comparar con datos y no de memoria.
      compare: compare ? { ...compare, rows: compareRows(compare) } : null,
      language: getLocale(),
    };
    try {
      const res = await fetch("/api/ia", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      if (!res.ok || !res.body) {
        const failure: unknown = await res.json().catch(() => null);
        if (isRecord(failure) && typeof failure["reason"] === "string" && failure["reason"]) reason = failure["reason"];
      } else {
        // La respuesta llega a trozos: el texto se va enseñando según se escribe.
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let json = "";
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          json += decoder.decode(value, { stream: true });
          setDraft(partialText(json));
        }
        json += decoder.decode();
        const r = aiAnswer.parse(JSON.parse(json));
        const days = r.days.slice(0, 7);
        const destinations = r.destinations.slice(0, 3);
        const recs = r.recs.slice(0, 6);
        reply = {
          from: "ia",
          text: r.text,
          ...(days.length ? { days } : {}),
          ...(destinations.length ? { destinations } : {}),
          ...(recs.length ? { recs: recs.map((x) => ({ kind: x.kind, title: x.title, detail: x.detail, ...(typeof x.price === "number" && x.price > 0 ? { price: x.price } : {}) })) } : {}),
        };
      }
    } catch { /* sin conexión: usamos la respuesta de reserva */ }
    if (!reply) {
      toast(reason === "credits" ? "La IA se ha quedado sin créditos. Te respondo con sugerencias de ejemplo." : reason === "rate" ? "La IA está muy ocupada ahora mismo. Te respondo con sugerencias de ejemplo." : "No he podido conectar con la IA. Te respondo con sugerencias de ejemplo.");
      try { reply = answer(t, contextTrip, compare); }
      catch { reply = { from: "ia", text: "Ups, algo ha fallado. ¿Lo intentas otra vez?" }; }
    }
    const final = reply;
    appendChat(contextId, final);
    setDraft("");
    setTyping(false);
  }

  function pickTrip(id: string) {
    setPicked(id);
    // La conversación libre es temporal; la de cada viaje se recupera desde el almacén.
    setNoTripMsgs([]);
  }

  return (
    <AppScreen
      title="Chat con IA"
      fixedHeader
      footer={
        <form className="sticky bottom-[5rem] z-20 flex gap-2 bg-background px-5 py-3" onSubmit={(e) => { e.preventDefault(); void send(text); }}>
          <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Escribe un mensaje a la IA…" aria-label="Escribe un mensaje a la IA" className="pg-input flex-1 rounded-full" />
          <button type="submit" aria-label="Enviar" disabled={typing} className="flex h-10 w-10 items-center justify-center rounded-full bg-accent text-accent-foreground disabled:opacity-50"><Icon name="send" /></button>
        </form>
      }
    >
      {state.trips.some((t) => tripStatus(t, todayIso()) === "proximo") && (
        <div className="sticky top-16 z-10 -mx-5 mb-2 flex gap-2 overflow-x-auto bg-background px-5">
          <button type="button" onClick={() => pickTrip("")} aria-pressed={!tripId} disabled={typing}
            className={cn("shrink-0 rounded-full px-3 py-1 text-xs font-bold", !tripId ? "bg-primary text-primary-foreground" : "bg-chip text-chip-foreground")}>
            Sin viaje
          </button>
          {state.trips.filter((t) => tripStatus(t, todayIso()) === "proximo").map((t) => (
            <button key={t.id} type="button" onClick={() => pickTrip(t.id)} aria-pressed={t.id === tripId} disabled={typing}
              className={cn("shrink-0 rounded-full px-3 py-1 text-xs font-bold", t.id === tripId ? "bg-primary text-primary-foreground" : "bg-chip text-chip-foreground")}>
              {t.city}
            </button>
          ))}
        </div>
      )}
      <ul className="flex flex-col gap-4 pt-2">
        {[welcome(trip), ...msgs].map((m, i) => (
          <li key={i} className={cn("max-w-[86%] whitespace-pre-line rounded-xl border px-3 py-2 text-xs leading-relaxed", m.from === "ia" ? "self-start border-accent bg-bubble" : "self-end border-accent bg-card")}>
            {m.text}
            {m.days && (
              <div className="mt-2 flex flex-col gap-2">
                {m.days.map((d) => (
                  <div key={d.title}>
                    <p className="font-bold">{d.title}</p>
                    <ul className="list-disc pl-4">{d.items.map((it) => <li key={it}>{it}</li>)}</ul>
                  </div>
                ))}
                {trip && (
                  <div className="mt-1 flex gap-2">
                    <button type="button" onClick={() => { actions.updateTrip(trip.id, { days: m.days! }); toast.success(`Itinerario guardado en ${trip.city}`); }}
                      className="flex flex-1 items-center justify-center gap-1 rounded-lg bg-primary py-2 font-bold text-primary-foreground">
                      <Icon name="check" size={18} /> Aplicar
                    </button>
                    <button type="button" onClick={() => actions.discardAiProposal(trip.id, i - 1)}
                      className="flex flex-1 items-center justify-center gap-1 rounded-lg border-2 border-primary py-2 font-bold text-primary">
                      <Icon name="close" size={18} /> Descartar
                    </button>
                  </div>
                )}
              </div>
            )}
            {m.destinations && (
              <ul className="mt-2 flex flex-col gap-1.5">
                {m.destinations.map((d) => (
                  <li key={d.city} className="flex items-center gap-2 rounded-lg bg-card p-2">
                    <span className="flex-1"><strong>{d.city}</strong>{d.country && `, ${d.country}`} · {d.reason}</span>
                    <Link to="/mis-viajes/nuevo" search={{ ciudad: d.city, ...(d.country ? { pais: d.country } : {}) }} aria-label={`Crear viaje a ${d.city}`} className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border-2 border-primary text-primary"><Icon name="add" size={18} /></Link>
                  </li>
                ))}
              </ul>
            )}
            {m.recs && (
              <ul className="mt-2 flex flex-col gap-1.5">
                {m.recs.map((r) => (
                  <li key={r.title} className="flex items-center gap-2 rounded-lg bg-card p-2">
                    <span className="flex-1"><strong>{r.title}</strong> · {r.detail}{r.price ? ` · ~${r.price}€ por persona` : ""}</span>
                    <button type="button" aria-label={`Añadir ${r.title}`} onClick={() => add({ kind: r.kind, title: r.title, detail: r.detail, ...(r.price ? { price: r.price, pricePerPerson: true } : {}) }, trip?.id)} className="flex h-7 w-7 items-center justify-center rounded-md border-2 border-primary text-primary"><Icon name="add" size={18} /></button>
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
        {typing && (draft
          ? <li className="max-w-[86%] self-start whitespace-pre-line rounded-xl border border-accent bg-bubble px-3 py-2 text-xs leading-relaxed" aria-label="La IA está escribiendo">{draft}</li>
          : <li className="self-start rounded-xl border border-accent bg-bubble px-3 py-2 text-xs" role="status" aria-label="La IA está escribiendo"><span className="animate-pulse">La IA está pensando…</span></li>)}
      </ul>
      {!trip && (
        <Link to="/mis-viajes/nuevo" className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-primary"><Icon name="add" size={16} /> Crear un viaje</Link>
      )}
      <div className="mt-4 flex flex-wrap gap-2">
        {suggestions.map((s) => (
          <button key={s} type="button" onClick={() => send(s)} className="rounded-full border border-secondary bg-card px-3 py-1 text-xs font-semibold text-primary hover:bg-primary-050">{s}</button>
        ))}
      </div>
      <div ref={end} />
      {overlay}
    </AppScreen>
  );
}

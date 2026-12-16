import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { AppScreen } from "@/components/app/AppScreen";
import { Icon, PlaneIcon } from "@/components/app/Icon";
import { Field, PgButton, SectionTitle } from "@/components/app/ui";
import { useAddToTrip } from "@/components/app/AddedOverlay";
import { compareModes, searchRoundTrips, searchTransport, type RoundTrip, type TransportMode, type TransportOption } from "@/lib/data";
import { formatDay } from "@/lib/store";
import type { IconName } from "@/lib/icons";
import { setActiveCompare } from "@/lib/aiContext";
import { tripSearch, useTripFromSearch } from "@/lib/tripContext";
import { pageHead } from "@/lib/seo";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/transporte")({
  validateSearch: tripSearch,
  head: () => pageHead("Transporte", "Busca avión, tren, autobús o barco y añádelo a tu viaje."),
  component: Transporte,
});

const modes: { mode: TransportMode; icon: IconName | "plane" }[] = [
  { mode: "Avión", icon: "plane" },
  { mode: "Tren", icon: "train" },
  { mode: "Autobús", icon: "directions_bus" },
  { mode: "Barco", icon: "directions_boat" },
];

function Transporte() {
  const trip = useTripFromSearch();
  const search = Route.useSearch();
  const [mode, setMode] = useState<TransportMode>("Avión");
  const [from, setFrom] = useState("Madrid");
  const [to, setTo] = useState(trip?.city ?? search.destino ?? "");
  const [ida, setIda] = useState(trip?.start ?? search.ida ?? "");
  const [vuelta, setVuelta] = useState(trip?.end ?? search.vuelta ?? "");
  const [pax, setPax] = useState(trip?.people ?? 1);
  const [results, setResults] = useState<TransportOption[] | null>(null);
  const [packs, setPacks] = useState<RoundTrip[] | null>(null);
  const [error, setError] = useState("");
  const { add, overlay } = useAddToTrip();
  const clearResults = () => { setResults(null); setPacks(null); };
  // La IA lee el comparador que está abierto: se guarda mientras hay resultados y se borra al cambiar la búsqueda.
  const comparing = Boolean(packs || results);
  useEffect(() => {
    setActiveCompare(comparing ? { from: from.trim(), to: to.trim(), pax } : null);
  }, [comparing, from, to, pax]);
  const prefill = { ciudad: to.trim(), ...(ida ? { ida } : {}), ...(vuelta ? { vuelta } : {}) };

  return (
    <AppScreen title="Transporte">
      <div role="tablist" aria-label="Tipo de transporte" className="grid grid-cols-4 gap-2">
        {modes.map((m) => (
          <button key={m.mode} type="button" role="tab" aria-selected={mode === m.mode} onClick={() => { setMode(m.mode); setResults(null); setPacks(null); }}
            className={cn("flex flex-col items-center gap-1 rounded-xl border-2 py-2 text-xs font-bold transition", mode === m.mode ? "border-accent bg-accent text-accent-foreground" : "border-secondary bg-card text-primary")}>
            {m.icon === "plane" ? <PlaneIcon fill={mode === m.mode} size={26} /> : <Icon name={m.icon} fill={mode === m.mode} size={26} />}
            {m.mode}
          </button>
        ))}
      </div>
      <form className="pg-card mt-3 flex flex-col gap-3 p-4" onSubmit={(e) => {
        e.preventDefault();
        if (!from.trim() || !to.trim()) return setError("Escribe el origen y el destino.");
        if (ida && vuelta && vuelta < ida) return setError("La vuelta no puede ser antes de la ida.");
        setError("");
        // Con ida y vuelta se enseñan packs con las dos fechas; solo con ida, trayectos sueltos.
        if (ida && vuelta) { setPacks(searchRoundTrips(mode, from.trim(), to.trim())); setResults(null); }
        else { setResults(searchTransport(mode, from.trim(), to.trim())); setPacks(null); }
      }}>
        <div className="relative flex flex-col gap-3">
          <Field label="Origen" name="from" icon="trip_origin" value={from} onChange={(e) => { setFrom(e.target.value); clearResults(); }} />
          <Field label="Destino" name="to" icon="location_on" placeholder="¿A dónde vas?" value={to} onChange={(e) => { setTo(e.target.value); clearResults(); }} />
          <button type="button" aria-label="Intercambiar origen y destino" onClick={() => { setFrom(to); setTo(from); clearResults(); }}
            className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-accent text-accent-foreground shadow-soft">
            <Icon name="swap_horiz" className="rotate-90" />
          </button>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Ida" name="ida" type="date" value={ida} onChange={(e) => { setIda(e.target.value); clearResults(); }} />
          <Field label="Vuelta" name="vuelta" type="date" value={vuelta} onChange={(e) => { setVuelta(e.target.value); clearResults(); }} />
        </div>
        <div>
          <span className="pg-label">Viajeros</span>
          <div className="pg-input justify-between">
            <span className="flex items-center gap-2"><Icon name="group" size={20} className="text-primary" /> {pax} {pax === 1 ? "viajero" : "viajeros"}</span>
            <span className="flex gap-1">
              <button type="button" aria-label="Quitar viajero" onClick={() => setPax(Math.max(1, pax - 1))} className="h-7 w-7 rounded-full bg-chip font-bold">−</button>
              <button type="button" aria-label="Añadir viajero" onClick={() => setPax(pax + 1)} className="h-7 w-7 rounded-full bg-chip font-bold">+</button>
            </span>
          </div>
        </div>
        {error && <p role="alert" className="text-xs font-semibold text-destructive">{error}</p>}
        <PgButton type="submit" size="lg" block><Icon name="search" /> Buscar {mode.toLowerCase()}</PgButton>
      </form>

      {(packs || results) && (
        <section className="pg-card mt-4 p-4" aria-label="Comparar transportes">
          <h2 className="border-b border-primary-950 pb-1 text-body-14 font-bold text-primary">Comparar transportes</h2>
          <ul className="mt-2 flex flex-col gap-2 text-xs">
            {compareModes(from.trim(), to.trim()).map((c) => (
              <li key={c.mode}>
                <button type="button" onClick={() => { setMode(c.mode); setResults(null); setPacks(null); }} className="flex w-full items-center gap-2 text-left">
                  <span className="w-16 font-bold">{c.mode}</span>
                  <span className="flex-1">{c.hours} h · desde {c.price}€ · {c.co2} kg CO₂</span>
                  {c.badges.map((b) => <span key={b} className="rounded-full bg-primary-150 px-2 py-0.5 text-caption-10 font-bold uppercase text-primary">{b}</span>)}
                </button>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-caption-10 text-muted-foreground">Datos de ejemplo y aproximados, por persona y trayecto. Toca un transporte para buscarlo.</p>
        </section>
      )}

      {packs && (
        <>
          <SectionTitle>{packs.length} packs de ida y vuelta en {mode.toLowerCase()}</SectionTitle>
          <ul className="flex flex-col gap-3">
            {packs.map((p) => (
              <li key={p.id} className="pg-card p-4">
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-primary-150 px-2 py-0.5 text-caption-10 font-bold uppercase text-primary">Pack ida y vuelta</span>
                  <span className="text-title-16 font-bold text-primary">{p.price * pax}€</span>
                </div>
                {([["Ida", ida, p.out], ["Vuelta", vuelta, p.back]] as const).map(([label, date, leg]) => (
                  <div key={label} className="mt-3 border-t border-primary-250 pt-2">
                    <p className="flex items-center justify-between text-xs">
                      <span className="flex items-center gap-1 font-bold text-accent"><Icon name="event" size={16} /> {label} · {formatDay(date)}</span>
                      <span className="font-semibold">{leg.airline}</span>
                    </p>
                    <div className="mt-1 flex items-center gap-3">
                      <span className="text-title-16 font-bold">{leg.depart}</span>
                      <span className="flex flex-1 items-center gap-1"><span className="h-px flex-1 bg-primary-400" /><Icon name={mode === "Avión" ? "flight" : mode === "Tren" ? "train" : mode === "Barco" ? "directions_boat" : "directions_bus"} size={16} className={cn("text-accent", mode === "Avión" && "rotate-90")} /><span className="h-px flex-1 bg-primary-400" /></span>
                      <span className="text-title-16 font-bold">{leg.arrive}</span>
                    </div>
                    <p className="mt-0.5 text-xs text-muted-foreground">{leg.from} → {leg.to} · {leg.duration} · {leg.stops}</p>
                  </div>
                ))}
                <p className="mt-2 text-right text-xs text-muted-foreground">{p.price}€ / persona</p>
                <PgButton variant="accent" size="sm" block className="mt-2" onClick={() => add({ kind: mode === "Avión" ? "vuelo" : "transporte", title: `${mode} ida y vuelta ${p.out.airline}`, detail: `${p.out.from} ⇄ ${p.out.to} · ${formatDay(ida)} ${p.out.depart} → ${formatDay(vuelta)} ${p.back.depart}`, price: p.price * pax }, undefined, prefill)}>
                  Añadir pack a mi viaje
                </PgButton>
              </li>
            ))}
          </ul>
        </>
      )}

      {results && (
        <>
          <SectionTitle>{results.length} opciones en {mode.toLowerCase()}</SectionTitle>
          <ul className="flex flex-col gap-3">
            {results.map((f) => (
              <li key={f.id} className="pg-card p-4">
                <div className="flex items-center justify-between">
                  <span className="text-body-14 font-bold">{f.airline}</span>
                  <span className="text-title-16 font-bold text-primary">{f.price * pax}€</span>
                </div>
                <div className="mt-2 flex items-center gap-3">
                  <span className="text-title-16 font-bold">{f.depart}</span>
                  <span className="flex flex-1 items-center gap-1 text-caption-10 text-muted-foreground">
                    <span className="h-px flex-1 bg-primary-400" />
                    <Icon name={mode === "Avión" ? "flight" : mode === "Tren" ? "train" : mode === "Barco" ? "directions_boat" : "directions_bus"} size={16} className={cn("text-accent", mode === "Avión" && "rotate-90")} />
                    <span className="h-px flex-1 bg-primary-400" />
                  </span>
                  <span className="text-title-16 font-bold">{f.arrive}</span>
                </div>
                <div className="mt-1 flex justify-between text-xs text-muted-foreground">
                  <span>{f.duration} · {f.stops}</span>
                  <span>{f.price}€ / persona</span>
                </div>
                <PgButton variant="accent" size="sm" block className="mt-3" onClick={() => add({ kind: mode === "Avión" ? "vuelo" : "transporte", title: `${mode} ${f.airline} ${f.depart}`, detail: `${f.from} → ${f.to}${ida ? ` · ${formatDay(ida)} ${f.depart}` : ""}`, price: f.price * pax }, undefined, prefill)}>
                  Añadir a mi viaje
                </PgButton>
              </li>
            ))}
          </ul>
        </>
      )}
      {overlay}
    </AppScreen>
  );
}

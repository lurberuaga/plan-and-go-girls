import { useMemo, useState, type ReactNode } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { AppScreen } from "@/components/app/AppScreen";
import { Icon } from "@/components/app/Icon";
import { Chip, PgButton, SectionTitle } from "@/components/app/ui";
import { Calendar } from "@/components/ui/calendar";
import type { DateRange } from "react-day-picker";
import { useAddToTrip } from "@/components/app/AddedOverlay";
import { destinations, homeCategories } from "@/lib/data";
import { localIso, matchesDateFilter, thisMonthFilter, weekendFilter, type DateFilter } from "@/lib/filters";
import { photo } from "@/lib/photos";
import { actions, formatRange, nextTrip, todayIso, useAppState } from "@/lib/store";
import { homeSearch, type SearchKind, type SearchResult } from "@/lib/homeSearch";
import type { IconName } from "@/lib/icons";
import { destinationInterests, destinationItems, rankDestinations } from "@/lib/recommend";
import { norm } from "@/lib/tripContext";
import { pageHead } from "@/lib/seo";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/inicio")({
  head: () => pageHead("Inicio", "Busca tu próximo viaje: transporte, hoteles, restaurantes, actividades y recomendaciones."),
  component: Inicio,
});

const RESULT_ICONS: Record<SearchKind, IconName> = {
  destino: "location_on",
  transporte: "flight",
  hotel: "apartment",
  coche: "directions_car",
  restaurante: "restaurant",
  actividad: "local_activity",
  oferta: "local_offer",
  grupo: "groups",
};

/** Un resultado del buscador: abre la sección que toca ya con el destino (y las fechas elegidas) puesto. */
function ResultLink({ result: r, dates, onPick }: { result: SearchResult; dates: { ida?: string; vuelta?: string }; onPick: () => void }) {
  const className = "flex items-center gap-3 rounded-lg p-2 hover:bg-muted";
  const body: ReactNode = (
    <>
      <Icon name={RESULT_ICONS[r.kind]} className="shrink-0 text-accent" />
      <span className="min-w-0">
        <span className="block truncate text-body-14 font-semibold">{r.name}</span>
        <span className="block truncate text-xs text-muted-foreground">{r.sub}</span>
      </span>
    </>
  );
  const search = { ...(r.city ? { destino: r.city } : {}), ...dates };
  switch (r.kind) {
    case "destino": return <Link to="/destinos/$destId" params={{ destId: r.id }} onClick={onPick} className={className}>{body}</Link>;
    case "transporte": return <Link to="/transporte" search={search} onClick={onPick} className={className}>{body}</Link>;
    case "hotel": return <Link to="/hoteles" search={search} onClick={onPick} className={className}>{body}</Link>;
    case "coche": return <Link to="/extra/coches" search={search} onClick={onPick} className={className}>{body}</Link>;
    case "restaurante": return <Link to="/restaurantes/$placeId" params={{ placeId: r.id }} onClick={onPick} className={className}>{body}</Link>;
    case "actividad": return <Link to="/actividades/$placeId" params={{ placeId: r.id }} onClick={onPick} className={className}>{body}</Link>;
    case "oferta": return <Link to="/ofertas/$offerId" params={{ offerId: r.id }} search={{}} onClick={onPick} className={className}>{body}</Link>;
    case "grupo": return <Link to="/extra/grupo/$groupId" params={{ groupId: r.id }} onClick={onPick} className={className}>{body}</Link>;
  }
}

function Inicio() {
  const state = useAppState();
  const next = nextTrip(state);
  const { addMany, overlay } = useAddToTrip();
  const [q, setQ] = useState("");
  const [focused, setFocused] = useState(false);
  const [calOpen, setCalOpen] = useState(false);
  const [filter, setFilter] = useState<DateFilter | null>(null);
  const [shortcut, setShortcut] = useState<string>("");
  const [picking, setPicking] = useState(false);
  const [range, setRange] = useState<DateRange | undefined>();

  const label = !filter ? "" : filter.mode === "flexible" ? "Fechas flexibles" : formatRange(filter.start, filter.end);
  const selectedDates = filter?.mode === "range" ? { ida: filter.start, vuelta: filter.end } : {};
  const recommendationMonth = filter?.mode === "range" ? Number(filter.start.slice(5, 7)) : Number(todayIso().slice(5, 7));

  const results = useMemo(() => (norm(q) ? homeSearch(q) : null), [q]);

  const interests = state.survey["actividades"] ?? [];
  const recs = rankDestinations(destinations.filter((d) => matchesDateFilter(d.bestMonths, filter)), { interests, month: recommendationMonth, trips: state.trips });
  const recent = state.recent ?? [];
  const initial = (state.user.name || state.user.username || "?").charAt(0).toUpperCase();

  function choose(key: string) {
    setShortcut(key);
    if (key === "flexible") { setFilter({ mode: "flexible" }); setPicking(false); setCalOpen(false); }
    if (key === "finde") { setFilter(weekendFilter()); setPicking(false); setCalOpen(false); }
    if (key === "mes") { setFilter(thisMonthFilter()); setPicking(false); setCalOpen(false); }
    if (key === "elegir") setPicking(true);
  }

  return (
    <AppScreen back={false}>
      <div className="flex items-center justify-between pt-[max(1.5rem,env(safe-area-inset-top))]">
        <h1 className="text-title-24 font-bold text-primary-950">Busca tu próximo viaje</h1>
        <Link to="/perfil" aria-label="Mi perfil" className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-primary bg-chip text-title-16 font-bold text-primary">
          {state.user.photo ? <img src={state.user.photo} alt="" className="h-full w-full object-cover" /> : initial === "?" ? <Icon name="person" size={26} /> : initial}
        </Link>
      </div>

      <div className="relative mt-3">
        <div className="pg-input rounded-xl">
          <Icon name="search" size={22} className="text-primary" />
          <input value={q} onChange={(e) => setQ(e.target.value)} onFocus={() => setFocused(true)} onBlur={() => setTimeout(() => setFocused(false), 150)} placeholder="Introduce destino" aria-label="Introduce destino" className="w-full bg-transparent placeholder:text-neutral-700 focus:outline-hidden" />
          <button type="button" onClick={() => setCalOpen((v) => !v)} aria-label="Filtrar por fechas" aria-expanded={calOpen} className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-md", filter ? "bg-accent text-accent-foreground" : "text-primary")}>
            <Icon name="calendar_month" size={24} />
          </button>
        </div>
        {!results && focused && recent.length > 0 && (
          <div className="pg-card absolute inset-x-0 top-12 z-20 p-2">
            <p className="flex items-center justify-between text-xs font-bold text-primary-950">Búsquedas recientes <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => actions.clearRecent()} className="font-semibold text-muted-foreground underline">Borrar</button></p>
            <div className="mt-2 flex flex-wrap gap-2">
              {recent.map((r) => <Chip key={r} onClick={() => setQ(r)}>{r}</Chip>)}
            </div>
          </div>
        )}
        {results && (
          <div className="pg-card absolute inset-x-0 top-12 z-20 max-h-[26rem] overflow-auto p-1">
            {results.map((section) => (
              <section key={section.kind} aria-label={section.label}>
                <h2 className="px-2 pt-2 text-caption-10 font-bold uppercase tracking-wide text-muted-foreground">{section.label}</h2>
                <ul>
                  {section.results.map((r) => (
                    <li key={`${r.kind}-${r.id}`}>
                      <ResultLink result={r} dates={selectedDates} onPick={() => actions.addRecent(q)} />
                    </li>
                  ))}
                </ul>
              </section>
            ))}
            {results.length === 0 && <p className="p-3 text-center text-body-14 text-muted-foreground">Sin resultados para “{q}”.</p>}
          </div>
        )}
      </div>
      {label && !calOpen && (
        <p className="mt-1.5 flex items-center gap-1 text-xs font-semibold text-primary">
          <Icon name="event" size={16} /> {label}
          <button type="button" className="ml-1 text-muted-foreground underline" onClick={() => { setFilter(null); setShortcut(""); setRange(undefined); }}>Quitar</button>
        </p>
      )}

      {calOpen && (
        <div className="pg-card mt-2 p-3">
          <div className="flex flex-wrap gap-2">
            {([["flexible", "Flexible"], ["finde", "Este fin de semana"], ["mes", "Este mes"], ["elegir", "Elegir fechas"]] as const).map(([k, l]) => (
              <Chip key={k} active={shortcut === k} onClick={() => choose(k)}>{l}</Chip>
            ))}
          </div>
          {picking && (
            <>
              <Calendar mode="range" selected={range} onSelect={setRange} className="mx-auto mt-2 p-0" />
              <PgButton size="sm" block className="mt-2" disabled={!range?.from} onClick={() => {
                if (!range?.from) return;
                 setFilter({ mode: "range", start: localIso(range.from), end: localIso(range.to ?? range.from) });
                setCalOpen(false);
              }}>Aplicar fechas</PgButton>
            </>
          )}
        </div>
      )}

      <h2 className="mt-5 text-title-16 font-semibold text-primary-950">Explora las categorías</h2>
      <div className="mt-2 grid grid-cols-3 gap-3">
        {homeCategories.map((c) => (
          <Link key={c.to} to={c.to} className="flex aspect-square flex-col items-center justify-center gap-1.5 rounded-xl border border-primary-950 bg-primary-150 p-1.5 text-center text-caption-10 font-bold uppercase leading-tight text-primary-950 shadow-soft transition hover:bg-primary-250">
            <Icon name={c.icon} size={40} />
            {c.label}
          </Link>
        ))}
      </div>

      {next ? (
        <>
          <SectionTitle action={<Link to="/mis-viajes" className="text-xs font-bold text-primary">Ver todos</Link>}>Tu próximo viaje</SectionTitle>
          <Link to="/mis-viajes/$tripId" params={{ tripId: next.id }} className="pg-card flex overflow-hidden transition hover:-translate-y-0.5">
            <img src={photo(next.image)} alt={next.city} className="h-32 w-32 shrink-0 object-cover" />
            <div className="flex min-w-0 flex-1 flex-col p-3">
              <p className="border-b border-primary-950 pb-1 text-title-16 font-bold">{next.city}</p>
              <p className="mt-1 text-xs">{formatRange(next.start, next.end)}</p>
              <p className="line-clamp-2 text-xs text-muted-foreground">{next.interests || `${next.people} personas`}</p>
              <span className="mt-auto flex h-9 w-9 items-center justify-center self-end rounded-full bg-accent text-accent-foreground" aria-hidden>
                <Icon name="arrow_forward" size={20} />
              </span>
            </div>
          </Link>
        </>
      ) : (
        <div className="mt-6 rounded-xl bg-muted p-5 text-center">
          <p className="text-body-14 text-muted-foreground">{state.trips.length ? "No tienes próximos viajes." : "Todavía no tienes ningún viaje."}</p>
          <Link to="/mis-viajes/nuevo" className="mt-3 inline-flex items-center gap-1 rounded-lg bg-primary px-4 py-2 text-body-14 font-bold text-primary-foreground">
            <Icon name="add" size={20} /> {state.trips.length ? "Crear otro viaje" : "Crear mi primer viaje"}
          </Link>
          <Link to="/ia" className="mt-3 block text-body-14 font-bold text-primary">Pídele ideas a la IA</Link>
        </div>
      )}

      <SectionTitle>Recomendaciones para ti</SectionTitle>
      <ul className="flex flex-col gap-3">
        {recs.map((d) => (
          <li key={d.id} className="pg-card relative flex overflow-hidden">
            <img src={photo(d.image)} alt={d.city} loading="lazy" className="w-28 shrink-0 object-cover" />
            <div className="flex min-w-0 flex-1 flex-col p-3">
              <Link to="/destinos/$destId" params={{ destId: d.id }} className="border-b border-primary-950 pb-1 text-title-16 font-bold after:absolute after:inset-0">
                {d.city}
              </Link>
              {d.reason && <p className="mt-1 text-caption-10 font-bold uppercase text-accent">{d.reason}</p>}
              <p className="mt-1 text-xs font-bold">{d.title}</p>
              <p className="text-xs text-muted-foreground">{d.text}</p>
              <button
                type="button"
                onClick={() => addMany(destinationItems(d), { ciudad: d.city, pais: d.country, ...selectedDates, ...(destinationInterests(d.id).length ? { intereses: destinationInterests(d.id).join(",") } : {}) })}
                className="relative z-10 mt-2 inline-flex items-center gap-1 self-end rounded-md bg-primary px-2.5 py-1 text-xs font-bold text-primary-foreground"
              >
                <Icon name="add" size={16} /> Añadir a un viaje
              </button>
            </div>
          </li>
        ))}
        {recs.length === 0 && <li className="rounded-xl bg-muted p-6 text-center text-body-14 text-muted-foreground">No hay recomendaciones para esas fechas. Prueba con otras.</li>}
      </ul>
      {overlay}
    </AppScreen>
  );
}

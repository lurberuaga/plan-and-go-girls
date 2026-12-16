import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { AppScreen } from "@/components/app/AppScreen";
import { Icon } from "@/components/app/Icon";
import { pgButton } from "@/components/app/ui";
import { photo } from "@/lib/photos";
import { daysUntil, formatRange, todayIso, tripPhase, tripProgress, useAppState, type TripPhase } from "@/lib/store";
import { activities, destinations, restaurants } from "@/lib/data";
import { FavoriteButton } from "@/components/app/FavoriteButton";
import { ProgressBar } from "@/components/app/ProgressBar";
import { pageHead } from "@/lib/seo";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/mis-viajes/")({
  head: () => pageHead("Mis viajes", "Tus viajes próximos y pasados, con todo lo que has guardado."),
  component: MisViajes,
});

type Tab = TripPhase | "favoritos";

function MisViajes() {
  const { trips, favorites } = useAppState();
  const today = todayIso();
  const [chosen, setTab] = useState<Tab | undefined>();
  // Si hay un viaje en curso, se abre esa pestaña; si no, los próximos.
  const tab: Tab = chosen ?? (trips.some((t) => tripPhase(t, today) === "en_curso") ? "en_curso" : "proximo");
  const LABEL: Record<Tab, string> = { pasado: "Pasados", en_curso: "En curso", proximo: "Próximos", favoritos: "Favoritos" };
  const [newestFirst, setNewestFirst] = useState(true);
  const list = trips
    .filter((t) => tab !== "favoritos" && tripPhase(t, today) === tab)
    .toSorted((a, b) => (tab !== "pasado" ? a.start.localeCompare(b.start) : newestFirst ? b.start.localeCompare(a.start) : a.start.localeCompare(b.start)));

  // Favoritos: restaurantes, actividades y destinos guardados con el corazón (los que ya no existen se saltan).
  const favs = favorites.flatMap((f) => {
    if (f.kind === "destino") {
      const d = destinations.find((x) => x.id === f.id);
      return d ? [{ ...f, name: d.city, sub: d.country, image: d.image }] : [];
    }
    const p = (f.kind === "restaurante" ? restaurants : activities).find((x) => x.id === f.id);
    return p ? [{ ...f, name: p.name, sub: p.city, image: p.image }] : [];
  });

  return (
    <AppScreen back={false}>
      <div className="mt-8 flex items-center justify-between">
        <h1 className="text-title-24 font-bold text-primary-950">Mis viajes</h1>
        <Link to="/mis-viajes/nuevo" className={pgButton({ size: "sm" })}>
          <Icon name="add" size={18} /> Añadir viaje
        </Link>
      </div>
      <div role="tablist" aria-label="Tipo de viaje" className="mt-3 flex flex-col items-start gap-1">
        {(["pasado", "en_curso", "proximo", "favoritos"] as const).map((t) => (
          <button
            key={t}
            role="tab"
            aria-selected={tab === t}
            type="button"
            onClick={() => setTab(t)}
            className={cn("border-l-4 pl-2 text-body-14 transition", tab === t ? "border-primary-950 font-bold" : "border-transparent text-muted-foreground")}
          >
            {LABEL[t]}
          </button>
        ))}
      </div>
      <div className="mt-4 flex items-center justify-between">
        <h2 className="text-title-24 font-bold text-primary-950">{LABEL[tab]}</h2>
        {tab === "pasado" && (
          <button type="button" onClick={() => setNewestFirst((v) => !v)} aria-label={newestFirst ? "Ordenar del más antiguo al más reciente" : "Ordenar del más reciente al más antiguo"} className="flex h-10 w-10 items-center justify-center rounded-full text-primary-950 hover:bg-muted">
            <Icon name="filter_list" size={28} />
          </button>
        )}
      </div>
      <ul className="mt-3 flex flex-col gap-4">
        {list.map((t) => (
          <li key={t.id}>
            <Link to="/mis-viajes/$tripId" params={{ tripId: t.id }} className="pg-card flex overflow-hidden transition hover:-translate-y-0.5">
              <img src={photo(t.image)} alt={t.city} loading="lazy" className="h-28 w-36 shrink-0 object-cover" />
              <div className="flex min-w-0 flex-1 flex-col justify-center p-3">
                <p className="text-title-16 font-bold">{t.city}</p>
                <p className="text-caption-10 text-muted-foreground">{formatRange(t.start, t.end)}{tab === "proximo" && ` · faltan ${daysUntil(t.start, today)} ${daysUntil(t.start, today) === 1 ? "día" : "días"}`}{tab === "en_curso" && " · ¡estás de viaje!"}</p>
                <p className="mt-2 flex items-center text-xs font-semibold">Ver itinerario <Icon name="chevron_right" size={18} /></p>
                <div className="mt-2"><ProgressBar value={tripProgress(t)} label={t.completed ? "Completado" : "Organizado"} /></div>
              </div>
            </Link>
          </li>
        ))}
        {tab === "favoritos" && favs.map((f) => (
          <li key={`${f.kind}-${f.id}`} className="pg-card relative flex overflow-hidden">
            <img src={photo(f.image)} alt={f.name} loading="lazy" className="h-24 w-28 shrink-0 object-cover" />
            <div className="flex min-w-0 flex-1 flex-col justify-center p-3">
              <Link
                to={f.kind === "destino" ? "/destinos/$destId" : f.kind === "restaurante" ? "/restaurantes/$placeId" : "/actividades/$placeId"}
                params={f.kind === "destino" ? { destId: f.id } : { placeId: f.id }}
                className="truncate text-title-16 font-bold after:absolute after:inset-0"
              >
                {f.name}
              </Link>
              <p className="text-caption-10 font-bold uppercase text-accent">{f.kind === "destino" ? "Destino" : f.kind === "restaurante" ? "Restaurante" : "Actividad"}</p>
              <p className="truncate text-xs text-muted-foreground">{f.sub}</p>
            </div>
            <FavoriteButton kind={f.kind} id={f.id} name={f.name} className="relative z-10 mr-2 self-center" />
          </li>
        ))}
        {tab === "favoritos" && favs.length === 0 && (
          <li className="rounded-xl bg-muted p-6 text-center text-body-14 text-muted-foreground">
            Aún no tienes favoritos. Pulsa el corazón en un restaurante, una actividad o un destino y lo tendrás aquí.
          </li>
        )}
        {tab !== "favoritos" && list.length === 0 && (
          <li className="rounded-xl bg-muted p-6 text-center text-body-14 text-muted-foreground">
            {tab === "proximo" ? "Aún no tienes viajes próximos." : tab === "en_curso" ? "Ahora mismo no estás de viaje." : "Aún no tienes viajes pasados."}
            {tab === "proximo" && (
              <Link to="/mis-viajes/nuevo" className={cn(pgButton({ size: "sm" }), "mx-auto mt-3 flex w-fit")}><Icon name="add" size={18} /> Crear mi primer viaje</Link>
            )}
          </li>
        )}
      </ul>
    </AppScreen>
  );
}

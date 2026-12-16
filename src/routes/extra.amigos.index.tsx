import { useMemo, useRef, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { AppScreen } from "@/components/app/AppScreen";
import { Icon } from "@/components/app/Icon";
import { TripSummary } from "@/components/app/TripSummary";
import { friends } from "@/lib/data";
import { FilterBar } from "@/components/app/FilterSheet";
import { applyFilters, sortItems, toggleOption, type FilterSelection } from "@/lib/filters";
import { friendGroups, friendSorts, friendValues, meetupPlans } from "@/lib/filterSets";
import { photo } from "@/lib/photos";
import { actions, formatRange, nextTrip, useAppState } from "@/lib/store";
import { toast } from "sonner";
import { pageHead } from "@/lib/seo";
import { tripSearch, useTripFromSearch } from "@/lib/tripContext";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/extra/amigos/")({
  validateSearch: tripSearch,
  head: () => pageHead("Buscar amig@", "Conoce a otros viajeros que van a tu mismo destino y en tus fechas."),
  component: Amigos,
});

function Amigos() {
  const state = useAppState();
  const trip = useTripFromSearch() ?? nextTrip(state);
  const mine = state.friends ?? [];
  const [all, setAll] = useState(false);
  const top = useRef<HTMLHeadingElement>(null);
  const planGroup = friendGroups.find((g) => g.id === "plan")!;
  const [sel, setSel] = useState<FilterSelection>({});
  const [sort, setSort] = useState(friendSorts[0]!.label);
  const matches = useMemo(() => sortItems(applyFilters(friends, sel, friendValues), friendSorts, sort), [sel, sort]);
  const list = all ? matches : matches.slice(0, 3);

  return (
    <AppScreen title="Buscar amig@">
      <TripSummary
        rows={[
          ["Destino", trip?.city ?? "—"],
          ["Fecha", trip ? formatRange(trip.start, trip.end) : "—"],
          ["Intereses", trip?.interests.toLowerCase() || "cultura, gastronomía"],
        ]}
      />
      <FilterBar
        groups={friendGroups}
        value={sel}
        onChange={setSel}
        sortOptions={friendSorts.map((o) => o.label)}
        sort={sort}
        onSort={setSort}
        resultCount={matches.length}
        quickGroup="fechas"
      />
      <h2 ref={top} className="mt-4 scroll-mt-20 text-body-14 font-bold">Perfiles recomendados · {matches.length}</h2>
      <ul className="mt-2 flex flex-col gap-3">
        {list.map((f) => (
          <li key={f.id} className="pg-card flex items-center gap-3 p-3">
            <img src={photo(f.avatar)} alt={f.name} className="h-20 w-20 shrink-0 rounded-full bg-chip object-cover" />
            <div className="min-w-0 flex-1 text-xs">
              <p className="text-body-14 font-bold">{f.name}, {f.age}</p>
              <p className="flex items-center gap-1">
                Viaja {(f.facets["viaja"]?.[0] ?? "Sola/o").toLowerCase()} · {f.trip}
                {f.facets["perfil"]?.includes("Verificado") && <Icon name="check_circle" size={14} fill className="text-tertiary-700" label="Perfil verificado" />}
              </p>
              <p>De: {f.from}</p>
              <p>Intereses: {f.tags.join(", ")}</p>
              <p>Habla: {(f.facets["idiomas"] ?? []).join(", ")}</p>
            </div>
            <div className="flex shrink-0 flex-col items-center gap-1 self-start">
            <button
              type="button"
              aria-pressed={mine.includes(f.id)}
              aria-label={mine.includes(f.id) ? `Quitar a ${f.name} de mis amig@s` : `Añadir a ${f.name} a mis amig@s`}
              onClick={() => { actions.toggleFriend(f.id); toast(mine.includes(f.id) ? `${f.name} ya no está en tus amig@s.` : `${f.name} ya es tu amig@. Lo verás en Mensajes.`); }}
              className="flex h-10 w-10 items-center justify-center rounded-full text-primary-950 hover:bg-chip"
            >
              <Icon name={mine.includes(f.id) ? "person_remove" : "person_add"} fill={mine.includes(f.id)} />
            </button>
            <Link
              to="/extra/amigos/$friendId"
              params={{ friendId: f.id }}
              aria-label={`Escribir a ${f.name}`}
              className="flex h-10 w-10 items-center justify-center rounded-full text-primary-950 hover:bg-chip"
            >
              <Icon name="send" />
            </Link>
            </div>
          </li>
        ))}
      </ul>
      {matches.length === 0 && (
        <p className="mt-2 rounded-xl bg-muted p-6 text-center text-body-14 text-muted-foreground">Nadie coincide con esos filtros. Prueba a quitar alguno.</p>
      )}
      {matches.length > 3 && (
        <button type="button" onClick={() => setAll((v) => !v)} className="ml-auto mt-2 flex items-center text-xs font-semibold">
          <Icon name="chevron_right" size={18} /> {all ? "Ver menos" : "Ver más"}
        </button>
      )}

      <h2 className="mt-5 text-body-14 font-bold">Actividades para conocer gente</h2>
      <ul className="mt-2 flex flex-col gap-2">
        {meetupPlans.map((m) => {
          const on = (sel["plan"] ?? []).includes(m.plan);
          return (
            <li key={m.title}>
              <button
                type="button"
                aria-pressed={on}
                onClick={() => { setSel(toggleOption(sel, planGroup, m.plan)); top.current?.scrollIntoView({ block: "start", behavior: "smooth" }); }}
                className={cn("flex w-full items-center gap-3 rounded-lg border bg-card px-3 py-2 text-left text-body-14 hover:bg-primary-050", on ? "border-accent bg-chip font-bold" : "border-secondary")}
              >
                <Icon name={m.icon} className="text-primary" /> <span className="flex-1">{m.title}</span>
                {on && <Icon name="check" size={20} className="text-accent" />}
              </button>
            </li>
          );
        })}
      </ul>
      <p className="mt-2 text-xs text-muted-foreground">Elige un plan y verás arriba a quien le apetece hacerlo.</p>
    </AppScreen>
  );
}

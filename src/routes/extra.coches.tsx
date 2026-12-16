import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { AppScreen } from "@/components/app/AppScreen";
import { Icon } from "@/components/app/Icon";
import { TripSummary } from "@/components/app/TripSummary";
import { FilterBar } from "@/components/app/FilterSheet";
import { useAddToTrip } from "@/components/app/AddedOverlay";
import { cars } from "@/lib/data";
import { applyFilters, sortItems, type FilterSelection } from "@/lib/filters";
import { carGroups, carSorts, carValues } from "@/lib/filterSets";
import { photo } from "@/lib/photos";
import { formatRange, nextTrip, useAppState } from "@/lib/store";
import { tripSearch, useTripFromSearch } from "@/lib/tripContext";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/extra/coches")({
  validateSearch: tripSearch,
  head: () => pageHead("Coches de alquiler", "Alquila un coche para tu viaje: económico, familiar, SUV, eléctrico o descapotable."),
  component: Coches,
});

function Coches() {
  const state = useAppState();
  const search = Route.useSearch();
  const linked = useTripFromSearch();
  // Abierta desde el buscador con un destino: se enseña ese destino, no el del próximo viaje.
  const trip = linked ?? (search.destino ? undefined : nextTrip(state));
  const [sel, setSel] = useState<FilterSelection>({});
  const [sort, setSort] = useState(carSorts[0]!.label);
  const { add, overlay } = useAddToTrip();
  const list = useMemo(() => sortItems(applyFilters(cars, sel, carValues), carSorts, sort), [sel, sort]);

  return (
    <AppScreen title="Coches">
      <TripSummary rows={[
        ["Destino", trip?.city ?? search.destino ?? "Elige un viaje"],
        ["Fecha", trip ? formatRange(trip.start, trip.end) : search.ida ? formatRange(search.ida, search.vuelta ?? search.ida) : "—"],
        ["Recomendado", (trip?.people ?? 2) > 5 ? "Furgoneta de 9 plazas" : (trip?.people ?? 2) > 4 ? "SUV de 7 plazas" : "Compacto o berlina"],
      ]} />
      <FilterBar groups={carGroups} value={sel} onChange={setSel} sortOptions={carSorts.map((o) => o.label)} sort={sort} onSort={setSort} resultCount={list.length} quickGroup="categoria" />
      <ul className="mt-4 flex flex-col gap-3">
        {list.map((c) => (
          <li key={c.id} className="pg-card overflow-hidden">
            <img src={photo(c.image)} alt={c.name} loading="lazy" className="aspect-[16/9] w-full object-cover" />
            <div className="p-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-title-16 font-bold">{c.name}</p>
                  <p className="text-xs text-muted-foreground">{c.category} · {c.company}</p>
                </div>
                <p className="text-right"><span className="text-title-16 font-bold text-primary">{c.price}€</span><span className="block text-caption-10">al día</span></p>
              </div>
              <ul className="mt-2 grid grid-cols-2 gap-1 text-xs">
                <li className="flex items-center gap-1"><Icon name="group" size={16} className="text-primary" /> {c.seats} plazas</li>
                <li className="flex items-center gap-1"><Icon name="luggage" size={16} className="text-primary" /> {c.bags} maletas</li>
                <li className="flex items-center gap-1"><Icon name="settings" size={16} className="text-primary" /> {c.transmission}</li>
                <li className="flex items-center gap-1"><Icon name={c.fuel === "Eléctrico" ? "ev_station" : "eco"} size={16} className="text-primary" /> {c.fuel}</li>
                <li className="flex items-center gap-1"><Icon name="location_on" size={16} className="text-primary" /> {c.pickup}</li>
                <li className="flex items-center gap-1"><Icon name="star" fill size={16} className="text-accent" /> {c.rating}</li>
              </ul>
              {c.extras.length > 0 && <p className="mt-2 text-caption-10 text-muted-foreground">Incluye: {c.extras.join(" · ")}</p>}
              <details className="mt-2 text-xs">
                <summary className="cursor-pointer font-semibold text-primary">Condiciones del alquiler</summary>
                <ul className="mt-1 flex flex-col gap-0.5 text-muted-foreground">
                  <li>Edad mínima: {c.category === "Descapotable" || c.price > 60 ? 25 : 21} años y carné con 1 año de antigüedad.</li>
                  <li>Fianza en tarjeta de crédito: {c.price * 6} € (se devuelve al entregar el coche).</li>
                  <li>{c.fuel === "Eléctrico" ? "Se entrega cargado y se devuelve con al menos el 80% de batería." : "Combustible lleno/lleno: se devuelve con el depósito lleno."}</li>
                  <li>{c.extras.includes("Cancelación gratuita") ? "Cancelación gratuita hasta 48 h antes." : "Cancelación con coste."} Seguro básico incluido.</li>
                  <li>Condiciones orientativas de ejemplo; las definitivas las da {c.company}.</li>
                </ul>
              </details>
              <button type="button" onClick={() => add({ kind: "coche", title: c.name, detail: `${c.pickup} · ${c.price}€/día`, price: c.price, unitPrice: c.price, per: "dia" })}
                className="mt-3 flex w-full items-center justify-center gap-1 rounded-lg bg-primary py-2 text-body-14 font-bold text-primary-foreground">
                <Icon name="add" size={20} /> Añadir a mi viaje
              </button>
            </div>
          </li>
        ))}
        {list.length === 0 && <li className="rounded-xl bg-muted p-6 text-center text-body-14 text-muted-foreground">No hay coches con esos filtros.</li>}
      </ul>
      {overlay}
    </AppScreen>
  );
}

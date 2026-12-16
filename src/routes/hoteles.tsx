import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { AppScreen } from "@/components/app/AppScreen";
import { Icon } from "@/components/app/Icon";
import { Chip, Field, PgButton, SectionTitle, Stars } from "@/components/app/ui";
import { useAddToTrip } from "@/components/app/AddedOverlay";
import { searchHotels, type Hotel } from "@/lib/data";
import { FilterBar } from "@/components/app/FilterSheet";
import { applyFilters, sortItems, toggleOption, type FilterSelection } from "@/lib/filters";
import { hotelGroups, hotelSorts, hotelValues } from "@/lib/filterSets";
import { photo, photoForPlace } from "@/lib/photos";
import { pageHead } from "@/lib/seo";
import { tripSearch, useTripFromSearch } from "@/lib/tripContext";
import { tripNights } from "@/lib/store";

export const Route = createFileRoute("/hoteles")({
  validateSearch: tripSearch,
  head: () => pageHead("Hoteles", "Encuentra hoteles pet friendly, kids friendly, adults only o todo incluido."),
  component: Hoteles,
});

const quickFilters = ["Pet friendly", "Kids friendly", "Adults only", "Todo incluido"];

const quickGroup = (f: string) => hotelGroups.find((g) => g.id === (f === "Todo incluido" ? "regimen" : "ideal"))!;

function Hoteles() {
  const trip = useTripFromSearch();
  const search = Route.useSearch();
  const wanted = search.destino;
  const [dest, setDest] = useState(trip?.city ?? wanted ?? "");
  const [inDate, setIn] = useState(trip?.start ?? search.ida ?? "");
  const [outDate, setOut] = useState(trip?.end ?? search.vuelta ?? "");
  const [guests, setGuests] = useState(trip ? `${trip.people} ${trip.people === 1 ? "adulto" : "adultos"} · 1 habitación` : "2 adultos · 1 habitación");
  const [sel, setSel] = useState<FilterSelection>({});
  const [sort, setSort] = useState(hotelSorts[0]!.label);
  const [results, setResults] = useState<Hotel[] | null>(trip ? searchHotels(trip.city, photoForPlace(trip.city)) : wanted ? searchHotels(wanted, photoForPlace(wanted)) : null);
  const [error, setError] = useState("");
  const { add, overlay } = useAddToTrip();

  const shown = results ? sortItems(applyFilters(results, sel, hotelValues), hotelSorts, sort) : null;
  // Los accesos rápidos del formulario marcan "Ideal para" o "Régimen" dentro de los mismos filtros.
  const isOn = (f: string) => (sel[quickGroup(f).id] ?? []).includes(f);

  return (
    <AppScreen title="Hoteles">
      <form
        className="pg-card flex flex-col gap-3 p-4"
        onSubmit={(e) => {
          e.preventDefault();
          if (!dest.trim()) return setError("Escribe a dónde vas.");
          if (inDate && outDate && outDate < inDate) return setError("La salida no puede ser antes de la entrada.");
          setError("");
          setResults(searchHotels(dest, photoForPlace(dest)));
        }}
      >
        <Field label="Destino" name="dest" icon="location_on" placeholder="¿A dónde vas?" value={dest} onChange={(e) => { setDest(e.target.value); setResults(null); }} />
        <div className="grid grid-cols-2 gap-3">
          <Field label="Entrada" name="in" type="date" value={inDate} onChange={(e) => { setIn(e.target.value); setResults(null); }} />
          <Field label="Salida" name="out" type="date" value={outDate} onChange={(e) => { setOut(e.target.value); setResults(null); }} />
        </div>
        <Field label="Huéspedes" name="guests" icon="group" value={guests} onChange={(e) => setGuests(e.target.value)} />
        <div className="flex flex-wrap gap-2">
          {quickFilters.map((f) => (
            <Chip key={f} active={isOn(f)} onClick={() => setSel((s) => toggleOption(s, quickGroup(f), f))}>
              {f}
            </Chip>
          ))}
        </div>
        {error && <p role="alert" className="text-xs font-semibold text-destructive">{error}</p>}
        <PgButton type="submit" size="lg" block>
          <Icon name="search" /> Buscar hoteles
        </PgButton>
      </form>

      {shown && (
        <>
          <FilterBar
            groups={hotelGroups}
            value={sel}
            onChange={setSel}
            sortOptions={hotelSorts.map((o) => o.label)}
            sort={sort}
            onSort={setSort}
            resultCount={shown.length}
            quickGroup="regimen"
          />
          <SectionTitle>{shown.length} alojamientos en {dest}</SectionTitle>
          <ul className="flex flex-col gap-3">
            {shown.map((h) => (
              <li key={h.id} className="pg-card overflow-hidden">
                <img src={photo(h.image)} alt={h.name} loading="lazy" className="h-28 w-full object-cover" />
                <div className="p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-body-14 font-bold">{h.name}</h3>
                      <p className="text-xs text-muted-foreground">{h.area}</p>
                    </div>
                    <span className="text-right">
                      <span className="block text-title-16 font-bold text-primary">{h.price}€</span>
                      <span className="text-caption-10 text-muted-foreground">por noche</span>
                    </span>
                  </div>
                  <div className="mt-1 flex items-center gap-2 text-xs">
                    <Stars value={h.stars} size={14} /> <span className="font-semibold">{h.rating}</span>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1">
                    {[...(h.facets["ideal"] ?? []), ...(h.facets["regimen"] ?? []), ...(h.facets["politica"] ?? []).slice(0, 1)].map((t) => (
                      <span key={t} className="rounded-full bg-primary-150 px-2 py-0.5 text-caption-10 font-bold text-primary">{t}</span>
                    ))}
                  </div>
                  <PgButton variant="accent" size="sm" block className="mt-3" onClick={() => add({ kind: "hotel", title: h.name, detail: `${h.price}€/noche${inDate && outDate ? ` · ${tripNights({ start: inDate, end: outDate })} noches` : ""}`, price: h.price * tripNights({ start: inDate, end: outDate }), unitPrice: h.price, per: "noche" }, undefined, { ciudad: dest.trim(), ...(inDate && outDate ? { ida: inDate, vuelta: outDate } : {}) })}>
                    Añadir a mi viaje
                  </PgButton>
                </div>
              </li>
            ))}
            {shown.length === 0 && <li className="rounded-xl bg-muted p-6 text-center text-body-14 text-muted-foreground">Ningún hotel cumple todos los filtros.</li>}
          </ul>
        </>
      )}
      {overlay}
    </AppScreen>
  );
}

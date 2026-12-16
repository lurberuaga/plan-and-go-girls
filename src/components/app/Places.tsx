import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import type { Place } from "@/lib/data";
import { photo } from "@/lib/photos";
import { AppScreen } from "./AppScreen";
import { Icon } from "./Icon";
import { PgButton, PriceTag, SearchBar, SectionTitle, Stars } from "./ui";
import { FilterBar } from "./FilterSheet";
import { applyFilters, sortItems, tripDayTypes, type FilterSelection } from "@/lib/filters";
import { activityGroups, activityValues, placeSorts, restaurantGroups, restaurantValues } from "@/lib/filterSets";
import { useAddToTrip } from "./AddedOverlay";
import { FavoriteButton } from "./FavoriteButton";
import { activityOffers, type Offer } from "@/lib/data";
import { offerSavedItem, offerTripPrefill } from "@/lib/offers";
import { formatRange, todayIso, useAppState, type Trip } from "@/lib/store";
import { ownReview, ratingWithMine, reviewsWithMine } from "@/lib/collections";
import { ReviewSheet } from "./ReviewSheet";
import { activityTypesFor, interestsOf, sameCity, toTripInterests, useTripFromSearch } from "@/lib/tripContext";


/** Ofertas de actividades; dentro de un viaje, primero las de su destino. */
function OffersList({ trip, onAdd }: { trip: Trip | undefined; onAdd: (o: Offer) => void }) {
  const mine = trip ? activityOffers.filter((o) => sameCity(o.title.split(" ").pop() ?? "", trip.city) || `${o.title} ${o.subtitle}`.toLowerCase().includes(trip.city.toLowerCase())) : [];
  const list = mine.length ? mine : activityOffers;
  return (
    <>
      {trip && mine.length === 0 && <p className="mb-2 text-xs text-muted-foreground">No hay ofertas en {trip.city} ahora mismo; te enseñamos otras.</p>}
      <ul className="flex flex-col gap-3">
        {list.map((o) => (
          <li key={o.id} className="pg-card relative flex overflow-hidden">
            <Link to="/ofertas/$offerId" params={{ offerId: o.id }} search={trip ? { viaje: trip.id } : {}} aria-label={`Ver detalle de ${o.title}`} className="absolute inset-0 z-10" />
            <img src={photo(o.image)} alt={o.title} loading="lazy" width={112} height={160} className="w-28 shrink-0 object-cover" />
            <div className="flex min-w-0 flex-1 flex-col gap-1 p-3">
              <p className="text-body-14 font-bold">{o.title}</p>
              <p className="text-xs text-muted-foreground">{o.subtitle} · {o.dates}</p>
              <PriceTag now={o.price} before={o.before} discount={o.discount} />
              <PgButton size="sm" variant="accent" className="relative z-20" onClick={() => onAdd(o)}>Añadir a mi viaje</PgButton>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}

type Kind = "restaurante" | "actividad";

export function PlaceList({ kind, title, places }: { kind: Kind; title: string; places: Place[] }) {
  const trip = useTripFromSearch();
  const [q, setQ] = useState("");
  const [tab, setTab] = useState<"planes" | "ofertas">("planes");
  const { add, overlay } = useAddToTrip();
  const [sel, setSel] = useState<FilterSelection>(() => {
    if (!trip) return {};
    if (kind !== "actividad") return {};
    const likes = activityTypesFor(interestsOf(trip)).filter((i) => activityGroups[0]!.options.includes(i));
    const days = tripDayTypes(trip.start, trip.end);
    // Solo se marca "Días" si el viaje cae únicamente entre semana o únicamente en fin de semana.
    return { ...(likes.length ? { tipo: likes } : {}), ...(days.length === 1 ? { dias: days } : {}) };
  });
  // Dentro de un viaje solo se enseña lo de su destino (se puede quitar con "Ver todo").
  const [onlyTrip, setOnlyTrip] = useState(true);
  const [sort, setSort] = useState(placeSorts[0]!.label);
  const groups = kind === "restaurante" ? restaurantGroups : activityGroups;
  const valuesOf = kind === "restaurante" ? restaurantValues : activityValues;
  const list = useMemo(() => {
    const query = q.trim().toLowerCase();
    const here = trip && onlyTrip ? places.filter((p) => sameCity(p.city, trip.city)) : places;
    const byText = here.filter((p) => !query || `${p.name} ${p.city} ${p.category}`.toLowerCase().includes(query));
    return sortItems(applyFilters(byText, sel, valuesOf), placeSorts, sort);
  }, [q, sel, sort, places, valuesOf, trip, onlyTrip]);

  return (
    <AppScreen title={title}>
      {trip && (
        <p className="mb-2 flex items-center gap-1 rounded-lg bg-primary-150 px-3 py-2 text-xs font-semibold text-primary">
          <Icon name="luggage" size={16} />
          <span className="flex-1">{onlyTrip ? `Solo ${trip.city}` : "Todos los destinos"} · {formatRange(trip.start, trip.end)}</span>
          <button type="button" className="underline" onClick={() => setOnlyTrip((v) => !v)}>{onlyTrip ? "Ver todo" : `Solo ${trip.city}`}</button>
        </p>
      )}
      {kind === "actividad" && (
        <div role="tablist" aria-label="Actividades u ofertas" className="mb-3 grid grid-cols-2 gap-2">
          {(["planes", "ofertas"] as const).map((t) => (
            <button key={t} type="button" role="tab" aria-selected={tab === t} onClick={() => setTab(t)}
              className={`rounded-full py-1.5 text-body-14 font-bold transition ${tab === t ? "bg-accent text-accent-foreground" : "bg-chip text-chip-foreground"}`}>
              {t === "planes" ? "Actividades" : "Ofertas"}
            </button>
          ))}
        </div>
      )}
      {kind === "actividad" && tab === "ofertas" ? <OffersList trip={trip} onAdd={(o) => add(offerSavedItem(o), undefined, offerTripPrefill(o, todayIso()))} /> : <>
      <SearchBar value={q} onChange={setQ} placeholder={kind === "restaurante" ? "Buscar restaurante o ciudad" : "Buscar actividad o ciudad"} />
      <FilterBar
        groups={groups}
        value={sel}
        onChange={setSel}
        sortOptions={placeSorts.map((o) => o.label)}
        sort={sort}
        onSort={setSort}
        resultCount={list.length}
        quickGroup={groups[0]?.id}
      />
      <SectionTitle>{kind === "restaurante" ? "Recomendados para ti" : "Planes destacados"}</SectionTitle>
      <ul className="flex flex-col gap-4">
        {list.map((p) => (
          <li key={p.id} className="relative">
            <FavoriteButton kind={kind} id={p.id} name={p.name} className="absolute left-1.5 top-1.5 z-10 bg-background/90" />
            <Link
              to={kind === "restaurante" ? "/restaurantes/$placeId" : "/actividades/$placeId"}
              params={{ placeId: p.id }}
              search={trip ? { viaje: trip.id } : {}}
              className="pg-card flex overflow-hidden transition hover:-translate-y-0.5"
            >
              <img src={photo(p.image)} alt={p.name} loading="lazy" className="h-28 w-28 shrink-0 object-cover" />
              <div className="flex min-w-0 flex-1 flex-col justify-between p-3">
                <div>
                  <h3 className="truncate text-body-14 font-bold text-primary-950">{p.name}</h3>
                  <p className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Icon name="location_on" size={14} /> {p.city}
                  </p>
                </div>
                <div className="flex items-center gap-1 text-xs font-semibold">
                  <Stars value={p.rating} size={14} /> <span>{p.rating}</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="rounded-full bg-primary-150 px-2 py-0.5 font-semibold text-primary">{p.category}</span>
                  <span className="font-bold text-primary">
                    {kind === "restaurante" ? `~${p.price}€ / persona` : p.price === 0 ? "Gratis" : `${p.price}€ / persona`}
                  </span>
                </div>
              </div>
            </Link>
          </li>
        ))}
        {list.length === 0 && (
          <li className="rounded-xl bg-muted p-6 text-center text-body-14 text-muted-foreground">
            {trip && onlyTrip ? `Todavía no tenemos ${kind === "restaurante" ? "restaurantes" : "actividades"} en ${trip.city} con esos filtros. Pulsa “Ver todo” o pregunta a la IA.` : "No hay resultados con esos filtros."}
          </li>
        )}
      </ul>
      </>}
      {overlay}
    </AppScreen>
  );
}

export function PlaceDetail({ kind, place }: { kind: Kind; place: Place }) {
  const { add, overlay } = useAddToTrip();
  const state = useAppState();
  const [writing, setWriting] = useState(false);
  const mine = ownReview(state, kind, place.id);
  const rating = ratingWithMine(place.rating, place.reviews.length, mine);
  const reviews = reviewsWithMine(place.reviews, mine, state.user.name);
  return (
    <AppScreen title={kind === "restaurante" ? "Restaurante" : "Actividad"} className="px-0">
      <img src={photo(place.image)} alt={place.name} className="aspect-[16/10] w-full object-cover" />
      <div className="-mt-6 rounded-t-3xl bg-background px-5 pt-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-title-24 font-bold text-primary-950">{place.name}</h2>
            <p className="text-body-14 text-muted-foreground">
              {place.category} · {place.city}
            </p>
          </div>
          <div className="flex flex-col items-end">
            <FavoriteButton kind={kind} id={place.id} name={place.name} />
            <span className="text-title-16 font-bold text-primary">{rating}</span>
            <Stars value={rating} size={14} />
          </div>
        </div>
        <p className="mt-3 text-body-14">{place.description}</p>

        <ul className="pg-card mt-4 divide-y divide-primary-250 text-body-14">
          <li className="flex items-center gap-3 p-3">
            <Icon name="call" className="text-accent" />
            <a href={`tel:${place.phone.replace(/\s/g, "")}`} className="font-semibold text-primary">
              {place.phone}
            </a>
          </li>
          <li className="flex items-center gap-3 p-3">
            <Icon name="location_on" className="text-accent" />
            <span>{place.address}</span>
          </li>
          <li className="flex items-start gap-3 p-3">
            <Icon name="schedule" className="text-accent" />
            <span className="flex flex-col">
              {place.hours.map((h) => (
                <span key={h}>{h}</span>
              ))}
            </span>
          </li>
          <li className="flex items-center gap-3 p-3">
            <Icon name="euro" className="text-accent" />
            <span>{kind === "restaurante" ? `Precio medio ${place.price}€ por persona` : place.price === 0 ? "Gratis (propina voluntaria)" : `${place.price}€ por persona`}</span>
          </li>
        </ul>

        <SectionTitle>Opiniones</SectionTitle>
        <ul className="flex flex-col gap-3">
          {reviews.map((r) => (
            <li key={`${r.name}-${r.when}`} className="rounded-xl bg-muted p-3">
              <div className="flex items-center justify-between">
                <span className="text-body-14 font-bold">{r.name}</span>
                <span className="text-caption-10 text-muted-foreground">{r.when}</span>
              </div>
              <Stars value={r.stars} size={14} />
              <p className="mt-1 text-body-14 font-semibold">{r.title}</p>
              <p className="text-body-14 text-muted-foreground">{r.text}</p>
            </li>
          ))}
        </ul>
        <div className="mt-3 flex justify-center">
          <PgButton variant="outline" size="sm" onClick={() => setWriting(true)}>
            {mine ? "Editar mi opinión" : "Escribir opinión"}
          </PgButton>
        </div>
      </div>
      {writing && <ReviewSheet target={{ kind, placeId: place.id }} placeName={place.name} mine={mine} onClose={() => setWriting(false)} />}
      <div className="sticky bottom-[4.5rem] z-10 mt-6 px-5">
        <PgButton
          variant="accent"
          size="lg"
          block
          onClick={() => {
            const [ciudad = "", pais] = place.city.split(",").map((x) => x.trim());
            const intereses = toTripInterests(kind === "restaurante" ? ["Gastronomía"] : (place.facets["tipo"] ?? [])).join(",");
            add({ kind, title: place.name, detail: place.city, ...(place.price > 0 ? { price: place.price, pricePerPerson: true } : {}) }, undefined, { ciudad, ...(pais ? { pais } : {}), ...(intereses ? { intereses } : {}) });
          }}
        >
          <Icon name="add_circle" /> Añadir a mi viaje
        </PgButton>
      </div>
      {overlay}
    </AppScreen>
  );
}

import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { AppScreen } from "@/components/app/AppScreen";
import { Icon } from "@/components/app/Icon";
import { useAddToTrip } from "@/components/app/AddedOverlay";
import { groupTrips } from "@/lib/data";
import { photo } from "@/lib/photos";
import { pageHead } from "@/lib/seo";
import { groupTripItem, groupTripPrefill, tripForGroupTrip } from "@/lib/groupTrips";
import { todayIso, tripStatus, useAppState } from "@/lib/store";

export const Route = createFileRoute("/extra/grupo")({
  head: () => pageHead("Viaje en grupo", "Viajes organizados para ir en grupo y conocer gente nueva."),
  component: Grupo,
});

function Grupo() {
  const { createWith, overlay } = useAddToTrip();
  const navigate = useNavigate();
  const trips = useAppState().trips;
  // Si ya hay un viaje en grupo creado, la encuesta es la de ese viaje (sin volver a preguntar destino ni días).
  const groupTrip = trips.filter((t) => t.group && tripStatus(t, todayIso()) === "proximo").toSorted((a, b) => a.start.localeCompare(b.start))[0];
  return (
    <AppScreen title="Viaje en grupo">
      <Link
        to="/extra/grupo/encuesta"
        search={groupTrip ? { viaje: groupTrip.id } : {}}
        className="pg-card flex items-center gap-3 border-2 border-accent p-4 transition hover:-translate-y-0.5"
      >
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground">
          <Icon name="groups" size={28} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-body-14 font-bold text-primary-950">¿Viajas con tu grupo?</span>
          <span className="block text-xs">Haced una encuesta entre todos y os proponemos un itinerario común.</span>
        </span>
        <Icon name="chevron_right" className="text-accent" />
      </Link>
      <p className="mt-5 text-center text-body-14 font-semibold text-secondary">Encuentra viajes organizados para tu grupo</p>
      <ul className="mt-4 flex flex-col gap-3">
        {groupTrips.map((g) => (
          <li key={g.id} className="pg-card overflow-hidden">
            <div className="flex">
            <img src={photo(g.image)} alt={g.city} loading="lazy" className="h-28 w-32 shrink-0 object-cover" />
            <div className="flex min-w-0 flex-1 flex-col p-2.5 text-xs">
              <p className="flex items-center gap-0.5 text-body-14 font-bold"><Icon name="location_on" fill size={16} className="text-primary" /> {g.city}</p>
              <p>Duración: {g.days} días · {g.dates}</p>
              <p>Personas: {g.people}</p>
              <p>Precio: <strong>{g.price}€</strong> por persona</p>
              <button
                type="button"
                aria-label={`Añadir viaje en grupo a ${g.city}`}
                onClick={() => {
                  // Un viaje organizado es un viaje propio: se crea con su destino, fechas, personas y programa, nunca dentro de otro viaje.
                  const existing = tripForGroupTrip(trips, g);
                  if (existing) { toast("Ya tienes este viaje creado."); void navigate({ to: "/mis-viajes/$tripId", params: { tripId: existing.id } }); return; }
                  createWith([groupTripItem(g)], groupTripPrefill(g, todayIso()));
                }}
                className="mt-auto flex h-8 w-8 items-center justify-center self-end rounded-full text-primary-950 hover:bg-chip"
              >
                <Icon name="arrow_forward" />
              </button>
            </div>
            </div>
            <Link to="/extra/grupo/$groupId" params={{ groupId: g.id }} className="block border-t border-primary-250 px-2.5 py-2 text-xs font-semibold text-primary">
              Ver programa
            </Link>
          </li>
        ))}
      </ul>
      {overlay}
    </AppScreen>
  );
}

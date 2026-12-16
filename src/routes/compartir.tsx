import { createFileRoute, Link } from "@tanstack/react-router";
import { AppScreen } from "@/components/app/AppScreen";
import { pgButton } from "@/components/app/ui";
import { pageHead } from "@/lib/seo";
import { decodeSharedTrip } from "@/lib/share";
import { formatRange } from "@/lib/store";

export const Route = createFileRoute("/compartir")({
  validateSearch: (search: Record<string, unknown>): { datos?: string } => (typeof search["datos"] === "string" ? { datos: search["datos"] } : {}),
  head: () => {
    const base = pageHead("Itinerario compartido", "Consulta este itinerario de Plan & Go en una vista de solo lectura.");
    return { ...base, meta: [...base.meta, { name: "robots", content: "noindex" }] };
  },
  component: SharedItinerary,
});

const KIND_LABEL: Record<string, string> = { vuelo: "Transporte", transporte: "Transporte", coche: "Coche", hotel: "Alojamiento", restaurante: "Restaurante", actividad: "Actividad", oferta: "Actividad", grupo: "Viaje en grupo" };

function SharedItinerary() {
  const search = Route.useSearch();
  const trip = search.datos ? decodeSharedTrip(search.datos) : null;
  if (!trip) {
    return (
      <AppScreen title="Itinerario compartido" back={false} nav={false}>
        <p role="alert" className="rounded-xl bg-muted p-6 text-center text-body-14 text-muted-foreground">Este enlace no es válido o está incompleto. Pide a la persona que lo compartió que te envíe uno nuevo.</p>
        <Link to="/" className={`${pgButton({ block: true })} mt-4`}>Abrir Plan & Go</Link>
      </AppScreen>
    );
  }
  return (
    <AppScreen title="Itinerario compartido" back={false} nav={false}>
      <p className="text-center text-xs font-semibold text-secondary">Vista de solo lectura</p>
      <section className="pg-card mt-3 p-4">
        <h2 className="text-title-24 font-bold uppercase text-primary-950">{trip.city}</h2>
        <p className="text-xs font-semibold text-primary">{trip.country}</p>
        <p className="mt-1 text-xs font-semibold text-accent">{formatRange(trip.start, trip.end)}</p>
      </section>
      <div className="mt-3 flex flex-col gap-2">
        {trip.days.map((day) => (
          <section key={day.title} className="rounded-xl border border-secondary p-3">
            <h3 className="text-body-14 font-bold text-primary">{day.title}</h3>
            <ul className="mt-1 flex flex-col gap-1 text-xs">
              {day.items.map((item, index) => <li key={`${index}-${item}`}>• {item}</li>)}
            </ul>
          </section>
        ))}
      </div>
      {(trip.saved ?? []).length > 0 && (
        <section className="mt-3 rounded-xl border border-secondary p-3" aria-label="Organización del viaje">
          <h3 className="text-body-14 font-bold text-primary">Lo que ya está organizado{trip.people ? ` · ${trip.people} ${trip.people === 1 ? "persona" : "personas"}` : ""}</h3>
          <ul className="mt-1 flex flex-col gap-1 text-xs">
            {(trip.saved ?? []).map((s, index) => <li key={`${index}-${s.title}`}>• <strong>{KIND_LABEL[s.kind] ?? "Plan"}:</strong> {s.title}{s.detail && ` · ${s.detail}`}</li>)}
          </ul>
        </section>
      )}
      {trip.days.length === 0 && <p className="mt-4 rounded-xl bg-muted p-4 text-center text-xs text-muted-foreground">Este viaje todavía no tiene itinerario.</p>}
      <Link to="/" className={`${pgButton({ block: true, variant: "outline" })} mt-4`}>Crear mi propio viaje</Link>
    </AppScreen>
  );
}

import { createFileRoute, Link } from "@tanstack/react-router";
import { AppScreen } from "@/components/app/AppScreen";
import { Icon } from "@/components/app/Icon";
import { PgButton, SectionTitle, pgButton } from "@/components/app/ui";
import { FavoriteButton } from "@/components/app/FavoriteButton";
import { useAddToTrip } from "@/components/app/AddedOverlay";
import { destinations } from "@/lib/data";
import { destinationInterests, destinationItems, destinationPlans } from "@/lib/recommend";
import { photo } from "@/lib/photos";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/destinos/$destId")({
  head: () => pageHead("Destino", "Descubre el destino, su mejor época y planes para tu viaje."),
  component: Destino,
});

const MONTHS = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];

function Destino() {
  const { destId } = Route.useParams();
  const d = destinations.find((x) => x.id === destId);
  const { addMany, createWith, overlay } = useAddToTrip();
  if (!d) return <AppScreen title="Destino"><p className="text-body-14">No encontramos este destino.</p></AppScreen>;
  // Los planes recomendados del destino se guardan en el viaje, tanto si se crea uno nuevo como si se añaden a uno que ya existe.
  const plans = destinationPlans(d.city);
  const items = destinationItems(d);
  const likes = destinationInterests(d.id).join(",");
  const prefill = { ciudad: d.city, pais: d.country, ...(likes ? { intereses: likes } : {}) };
  return (
    <AppScreen title={d.city} className="px-0">
      <img src={photo(d.image)} alt={d.city} className="aspect-[16/10] w-full object-cover" />
      <div className="-mt-6 rounded-t-3xl bg-background px-5 pt-5">
        <div className="flex items-start justify-between gap-3"><h2 className="text-title-24 font-bold text-primary-950">{d.city}</h2><FavoriteButton kind="destino" id={d.id} name={d.city} /></div>
        <p className="text-caption-10 font-semibold uppercase tracking-wide text-accent">{d.country}</p>
        <p className="mt-2 text-body-14 font-bold">{d.title}</p>
        <p className="text-body-14 text-muted-foreground">{d.text}</p>
        <p className="mt-3 flex items-start gap-2 text-xs"><Icon name="calendar_month" size={18} className="text-primary" /> Mejor época: {d.bestMonths.map((m) => MONTHS[m - 1]).join(", ")}</p>
        <div className="mt-3 flex justify-center">
          <Link to="/extra/curiosidades" search={{ destino: d.city }} className={pgButton({ size: "sm" })}><Icon name="add" size={18} /> Curiosidades del país</Link>
        </div>
        {plans.length > 0 && (
          <>
            <SectionTitle>Planes en {d.city}</SectionTitle>
            <ul className="flex flex-col gap-2">
              {plans.map((p) => (
                <li key={p.id} className="pg-card flex items-center gap-3 p-2">
                  <img src={photo(p.image)} alt="" loading="lazy" className="h-12 w-12 rounded-lg object-cover" />
                  <span className="flex-1 text-body-14 font-semibold">{p.name}</span>
                </li>
              ))}
            </ul>
          </>
        )}
        <div className="mt-5 flex flex-col gap-2 pb-4">
          {plans.length > 0 && <p className="text-xs text-muted-foreground">Estos planes se guardan en tu viaje al crearlo o al añadirlos.</p>}
          <PgButton size="lg" block onClick={() => createWith(items, prefill)}>
            <Icon name="add" /> Crear viaje a {d.city}
          </PgButton>
          <PgButton variant="outline" block onClick={() => addMany(items, prefill)}>Añadir a un viaje</PgButton>
        </div>
      </div>
      {overlay}
    </AppScreen>
  );
}

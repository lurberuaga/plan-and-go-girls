import { createFileRoute, notFound, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { AppScreen } from "@/components/app/AppScreen";
import { Icon } from "@/components/app/Icon";
import { PgButton, SectionTitle } from "@/components/app/ui";
import { useAddToTrip } from "@/components/app/AddedOverlay";
import { groupTrips } from "@/lib/data";
import { groupTripItem, groupTripPrefill, groupTripProgram, tripForGroupTrip } from "@/lib/groupTrips";
import { photo } from "@/lib/photos";
import { pageHead } from "@/lib/seo";
import { todayIso, useAppState } from "@/lib/store";

export const Route = createFileRoute("/extra/grupo_/$groupId")({
  loader: ({ params }) => {
    const group = groupTrips.find((trip) => trip.id === params.groupId);
    if (!group) throw notFound();
    return group;
  },
  head: ({ loaderData }) => loaderData
    ? pageHead(`Viaje en grupo a ${loaderData.city}`, `${loaderData.days} días en ${loaderData.city}: descripción, programa y precio por persona.`)
    : pageHead("Viaje en grupo", "Viaje en grupo no disponible."),
  component: GroupTripPage,
});

function GroupTripPage() {
  const group = Route.useLoaderData();
  const trips = useAppState().trips;
  const { createWith, overlay } = useAddToTrip();
  const navigate = useNavigate();
  const program = groupTripProgram(group, todayIso());

  function createTrip() {
    const existing = tripForGroupTrip(trips, group);
    if (existing) {
      toast("Ya tienes este viaje creado.");
      void navigate({ to: "/mis-viajes/$tripId", params: { tripId: existing.id } });
      return;
    }
    createWith([groupTripItem(group)], groupTripPrefill(group, todayIso()));
  }

  return (
    <AppScreen title="Viaje en grupo" className="px-0">
      <img src={photo(group.image)} alt={group.city} fetchPriority="high" width={800} height={500} className="aspect-[16/10] w-full object-cover" />
      <div className="-mt-6 rounded-t-3xl bg-background px-5 pt-5">
        <h2 className="text-title-24 font-bold text-primary-950">{group.city}</h2>
        <p className="mt-1 text-body-14 text-muted-foreground">{group.country} · {group.days} días</p>
        <p className="mt-3 text-body-14">{group.about}</p>

        <ul className="pg-card mt-4 divide-y divide-primary-250 text-body-14">
          <li className="flex items-center gap-3 p-3">
            <Icon name="calendar_month" className="text-accent" />
            <span>{group.dates} · {group.days} días</span>
          </li>
          <li className="flex items-center gap-3 p-3">
            <Icon name="groups" className="text-accent" />
            <span>Grupo de {group.people} personas</span>
          </li>
          <li className="flex items-center gap-3 p-3">
            <Icon name="euro" className="text-accent" />
            <span><strong>{group.price}€</strong> por persona</span>
          </li>
        </ul>

        <SectionTitle>Programa día a día</SectionTitle>
        <ol className="flex flex-col gap-3">
          {program.map((day) => (
            <li key={day.title} className="pg-card p-3">
              <h3 className="text-body-14 font-bold text-primary-950">{day.title}</h3>
              <ul className="mt-2 list-disc pl-4 text-body-14 text-muted-foreground">
                {day.items.map((item) => <li key={item}>{item}</li>)}
              </ul>
            </li>
          ))}
        </ol>
        <p className="mt-3 text-xs text-muted-foreground">Programa orientativo: al crear el viaje queda guardado y puedes cambiarlo. El precio se calcula por persona.</p>
      </div>
      <div className="sticky bottom-[4.5rem] z-10 mt-6 px-5">
        <PgButton variant="accent" size="lg" block onClick={createTrip}>
          <Icon name="add_circle" /> Crear este viaje
        </PgButton>
      </div>
      {overlay}
    </AppScreen>
  );
}

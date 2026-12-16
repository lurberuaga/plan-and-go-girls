import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { AppScreen } from "@/components/app/AppScreen";
import { Icon } from "@/components/app/Icon";
import { packedCount, packingList } from "@/lib/packing";
import { actions, useAppState } from "@/lib/store";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/mis-viajes/$tripId_/preparar")({
  head: () => pageHead("Preparando el viaje", "Lista de todo lo que necesitas llevar en la maleta."),
  component: Preparar,
});

function Preparar() {
  const { tripId } = Route.useParams();
  const trip = useAppState().trips.find((t) => t.id === tripId);
  const [closed, setClosed] = useState<Record<string, boolean>>({});
  if (!trip) return <AppScreen title="Preparando el viaje"><p className="text-body-14">No encontramos este viaje.</p></AppScreen>;
  const checklist = packingList(trip);
  const total = checklist.reduce((n, g) => n + g.items.length, 0);

  return (
    <AppScreen title="Preparando el viaje">
      <p className="text-center text-xs font-semibold text-muted-foreground">
        {trip.city} · {packedCount(checklist, trip.checklist)} de {total} preparados
      </p>
      <div className="mt-4 flex flex-col gap-4">
        {checklist.map((g) => {
          const isOpen = !closed[g.title];
          return (
            <section key={g.title} className="rounded-xl border-2 border-secondary bg-card">
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setClosed((c) => ({ ...c, [g.title]: isOpen }))}
                className="flex w-full items-center justify-between border-b border-secondary px-3 py-2 text-body-14 font-bold text-secondary"
              >
                {g.title}
                <Icon name={isOpen ? "expand_less" : "keyboard_arrow_down"} className="text-primary-950" />
              </button>
              {isOpen && (
                <ul className="flex flex-col gap-1.5 p-3">
                  {g.items.map((item) => {
                    const key = `${g.title}:${item}`;
                    const done = trip.checklist.includes(key);
                    return (
                      <li key={key}>
                        <label className="flex cursor-pointer items-center gap-2 text-xs">
                          <input
                            type="checkbox"
                            checked={done}
                            onChange={() => actions.toggleChecklist(trip.id, key)}
                            className="h-4 w-4 accent-primary"
                          />
                          <span className={done ? "text-muted-foreground line-through" : ""}>{item}</span>
                        </label>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          );
        })}
      </div>
    </AppScreen>
  );
}

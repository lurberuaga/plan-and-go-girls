import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { AppScreen } from "@/components/app/AppScreen";
import { Icon } from "@/components/app/Icon";
import { toast } from "sonner";
import { PgButton } from "@/components/app/ui";
import { OWN_GROUP, addPackItem, packedCount, packingList, removePackItem } from "@/lib/packing";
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
  const [text, setText] = useState("");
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
                      <li key={key} className="flex items-center gap-2">
                        <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 text-xs">
                          <input
                            type="checkbox"
                            checked={done}
                            onChange={() => actions.toggleChecklist(trip.id, key)}
                            className="h-4 w-4 accent-primary"
                          />
                          <span className={done ? "min-w-0 break-words text-muted-foreground line-through" : "min-w-0 break-words"}>{item}</span>
                        </label>
                        {g.title === OWN_GROUP && (
                          <button
                            type="button"
                            aria-label={`Quitar ${item}`}
                            onClick={() => {
                              const next = removePackItem(trip, item);
                              actions.updateTrip(trip.id, { packExtras: next.packExtras ?? [], checklist: next.checklist });
                            }}
                            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-destructive"
                          >
                            <Icon name="delete" size={18} />
                          </button>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          );
        })}
      </div>
      <form
        className="mt-4 rounded-xl border-2 border-dashed border-secondary bg-card p-3"
        onSubmit={(e) => {
          e.preventDefault();
          if (!text.trim()) return;
          const next = addPackItem(trip, text);
          if (next !== trip) {
            actions.updateTrip(trip.id, { packExtras: next.packExtras ?? [] });
            setText("");
            setClosed((c) => ({ ...c, [OWN_GROUP]: false }));
          } else toast("Eso ya está en tu lista.");
        }}
      >
        <label htmlFor="pack-own" className="text-body-14 font-bold text-secondary">Añade tus propias cosas</label>
        <div className="mt-2 flex gap-2">
          <input
            id="pack-own"
            value={text}
            onChange={(e) => setText(e.target.value)}
            maxLength={60}
            placeholder="Ej.: cámara de fotos"
            className="h-10 min-w-0 flex-1 rounded-full border border-input bg-background px-4 text-body-14 outline-hidden focus:border-primary"
          />
          <PgButton type="submit" disabled={!text.trim()}>
            <Icon name="add" /> Añadir
          </PgButton>
        </div>
      </form>
    </AppScreen>
  );
}

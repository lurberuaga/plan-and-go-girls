import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { actions, formatRange, getState, todayIso, tripStatus, type SavedItem } from "@/lib/store";
import { useTripFromSearch } from "@/lib/tripContext";
import { photo } from "@/lib/photos";
import { Icon } from "./Icon";
import { PgButton } from "./ui";

type Added = { tripId: string; itemIds: string[]; city: string; title: string; many: boolean };
type Item = Omit<SavedItem, "id">;
/** Datos con los que se rellena "Crear viaje" cuando lo que se añade ya trae sitio y fechas (una oferta, un destino…). */
export type TripPrefill = {
  ciudad?: string; pais?: string; ida?: string; vuelta?: string;
  /** Detalles de la experiencia que rellenan el resto de pasos: personas, con quién se viaja e intereses (separados por comas). */
  personas?: string; quien?: string; intereses?: string;
};

/** Confirmación "Añadido a tu viaje", común a todas las secciones (Confirmación 1-6 del Figma). */
export function useAddToTrip() {
  const [added, setAdded] = useState<Added | null>(null);
  const [picking, setPicking] = useState<{ items: Item[]; prefill: TripPrefill } | null>(null);
  const navigate = useNavigate();
  const fromTrip = useTripFromSearch();

  /** Crear un viaje nuevo con esto ya guardado dentro (y el destino y las fechas rellenos si se conocen). */
  function createWith(items: Item[], prefill: TripPrefill = {}) {
    setPicking(null);
    actions.setPending(items);
    void navigate({ to: "/mis-viajes/nuevo", search: { ...prefill, guardar: "1" } });
  }

  /** Desde un viaje se guarda en ese viaje; si no, se pregunta en qué viaje guardarlo. */
  function addMany(items: Item[], prefill: TripPrefill = {}, tripId?: string) {
    if (items.length === 0) return;
    const target = tripId ?? fromTrip?.id;
    if (!target) {
      const upcoming = getState().trips.filter((t) => tripStatus(t, todayIso()) === "proximo");
      if (upcoming.length === 0) {
        toast("Crea tu viaje y lo dejamos ya guardado dentro.");
        createWith(items, prefill);
        return;
      }
      setPicking({ items, prefill });
      return;
    }
    save(items, target, prefill);
  }
  function add(item: Item, tripId?: string, prefill: TripPrefill = {}) {
    addMany([item], prefill, tripId);
  }

  function save(items: Item[], tripId: string, prefill: TripPrefill) {
    setPicking(null);
    const itemIds: string[] = [];
    for (const item of items) {
      const r = actions.addItem(item, tripId);
      if (!r) { createWith(items, prefill); return; }
      if (!r.duplicate) itemIds.push(r.itemId);
    }
    if (itemIds.length === 0) {
      toast("Ya lo tienes guardado en este viaje.");
      return;
    }
    const city = getState().trips.find((t) => t.id === tripId)?.city ?? "";
    setAdded({ tripId, itemIds, city, many: itemIds.length > 1, title: itemIds.length > 1 ? `${itemIds.length} planes` : items[0]!.title });
  }

  const upcoming = getState().trips.filter((t) => tripStatus(t, todayIso()) === "proximo").toSorted((a, b) => a.start.localeCompare(b.start));
  const picker = picking ? (
    <div role="dialog" aria-modal="true" aria-labelledby="pick-title" className="fixed inset-0 z-50 flex items-end bg-primary-950/40">
      <button type="button" aria-label="Cerrar" tabIndex={-1} className="absolute inset-0 cursor-default" onClick={() => setPicking(null)} />
      <div className="relative max-h-[80%] w-full overflow-y-auto rounded-t-3xl bg-background p-5">
        <h2 id="pick-title" className="text-title-16 font-bold text-primary-950">¿En qué viaje lo guardo?</h2>
        <p className="text-xs text-muted-foreground">{picking.items.map((i) => i.title).join(" · ")}</p>
        <ul className="mt-3 flex flex-col gap-2">
          {upcoming.map((t) => (
            <li key={t.id}>
              <button type="button" onClick={() => save(picking.items, t.id, picking.prefill)} className="pg-card flex w-full items-center gap-3 overflow-hidden p-2 text-left hover:bg-primary-050">
                <img src={photo(t.image)} alt="" className="h-12 w-16 rounded-lg object-cover" />
                <span className="flex-1">
                  <span className="block text-body-14 font-bold">{t.city}</span>
                  <span className="block text-xs text-muted-foreground">{formatRange(t.start, t.end)}</span>
                </span>
                <Icon name="chevron_right" className="text-accent" />
              </button>
            </li>
          ))}
        </ul>
        <PgButton block variant="outline" className="mt-3" onClick={() => createWith(picking.items, picking.prefill)}>
          <Icon name="add" /> Crear un viaje nuevo
        </PgButton>
      </div>
    </div>
  ) : null;

  const overlay = picker ?? (added ? (
    <AddedOverlay
      city={added.city}
      title={added.title}
      many={added.many}
      onHome={() => navigate({ to: "/inicio" })}
      onTrip={() => navigate({ to: "/mis-viajes/$tripId", params: { tripId: added.tripId } })}
      onUndo={() => {
        added.itemIds.forEach((id) => actions.removeItem(added.tripId, id));
        setAdded(null);
        toast("Se ha quitado de tu viaje.");
      }}
    />
  ) : null);

  return { add, addMany, createWith, overlay };
}

function AddedOverlay({
  city,
  title,
  many,
  onHome,
  onTrip,
  onUndo,
}: {
  city: string;
  title: string;
  many?: boolean;
  onHome: () => void;
  onTrip: () => void;
  onUndo: () => void;
}) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="added-title"
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-background px-8 text-center animate-in fade-in"
    >
      <svg viewBox="0 0 120 120" className="h-36 w-36 animate-pop text-accent" aria-hidden>
        <circle cx="60" cy="60" r="52" fill="none" stroke="currentColor" strokeWidth="8" />
        <path
          d="M38 62 l15 15 l30 -32"
          fill="none"
          stroke="currentColor"
          strokeWidth="9"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="animate-draw"
        />
      </svg>
      <h2 id="added-title" className="mt-8 text-title-24 font-bold text-primary-950">
        ¡Añadido a tu viaje!
      </h2>
      <p className="mt-2 text-body-14 text-muted-foreground">
        <strong className="text-primary-950">{title}</strong> {many ? "ya están" : "ya está"} en tu viaje a {city}.
      </p>
      <div className="mt-10 flex w-full flex-col gap-3">
        <PgButton block size="lg" onClick={onHome}>
          Ir al inicio
        </PgButton>
        <PgButton block variant="outline" onClick={onUndo}>
          Anular
        </PgButton>
        <PgButton block variant="ghost" onClick={onTrip}>
          Ver mi viaje
        </PgButton>
      </div>
    </div>
  );
}

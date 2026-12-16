import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { AppScreen } from "@/components/app/AppScreen";
import { Icon, PlaneIcon } from "@/components/app/Icon";
import { PgButton, PriceTag } from "@/components/app/ui";
import { useAddToTrip } from "@/components/app/AddedOverlay";
import { activityOffers, flashOffers, flightOffers, type Offer } from "@/lib/data";
import { offerSavedItem, offerTripPrefill } from "@/lib/offers";
import { photo } from "@/lib/photos";
import { pageHead } from "@/lib/seo";
import { todayIso } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/ofertas")({
  head: () => pageHead("Ofertas", "Ofertas de vuelos y actividades con descuento para tu próxima escapada."),
  component: Ofertas,
});

function Ofertas() {
  const [tab, setTab] = useState<"vuelos" | "actividades">("vuelos");
  const { add, overlay } = useAddToTrip();
  const list: Offer[] = tab === "vuelos" ? flightOffers : activityOffers;

  return (
    <AppScreen title="Ofertas">
      <div className="flex items-center gap-3 rounded-2xl bg-accent p-4 text-accent-foreground">
        <Icon name="bolt" fill size={32} />
        <div>
          <p className="text-body-14 font-bold">{flashOffers[0]!.title}</p>
          <p className="text-xs">{flashOffers[0]!.text}</p>
        </div>
      </div>

      <div role="tablist" className="mt-4 grid grid-cols-2 rounded-full bg-chip p-1">
        {(["vuelos", "actividades"] as const).map((t) => (
          <button
            key={t}
            role="tab"
            aria-selected={tab === t}
            type="button"
            onClick={() => setTab(t)}
            className={cn("flex items-center justify-center gap-1 rounded-full py-2 text-body-14 font-bold capitalize transition", tab === t ? "bg-primary text-primary-foreground shadow-soft" : "text-primary-950")}
          >
            {t === "vuelos" ? <PlaneIcon size={18} fill={tab === t} /> : <Icon name="local_activity" size={18} fill={tab === t} />} {t}
          </button>
        ))}
      </div>

      <ul className="mt-4 flex flex-col gap-4">
        {list.map((o) => (
          <li key={o.id} className="pg-card relative overflow-hidden">
            <Link to="/ofertas/$offerId" params={{ offerId: o.id }} search={{}} aria-label={`Ver detalle de ${o.title}`} className="absolute inset-0 z-10" />
            <div className="relative">
              <img src={photo(o.image)} alt={o.title} loading="lazy" className="h-32 w-full object-cover" />
              <span className="absolute left-3 top-3 rounded-full bg-accent px-2.5 py-1 text-xs font-bold text-accent-foreground">-{o.discount}%</span>
            </div>
            <div className="p-3">
              <h3 className="text-body-14 font-bold">{o.title}</h3>
              <p className="text-xs text-muted-foreground">{o.subtitle}</p>
              <p className="mt-1 flex items-center gap-1 text-xs font-semibold text-primary"><Icon name="calendar_month" size={14} /> {o.dates}</p>
              <div className="mt-2 flex items-center justify-between">
                <PriceTag now={o.price} before={o.before} />
                <PgButton variant="accent" size="sm" className="relative z-20" onClick={() => {
                  // La tarjeta y la ficha guardan exactamente lo mismo y rellenan el viaje con los datos de la oferta.
                  add(offerSavedItem(o), undefined, offerTripPrefill(o, todayIso()));
                }}>
                  Añadir a mi viaje
                </PgButton>
              </div>
            </div>
          </li>
        ))}
      </ul>
      {overlay}
    </AppScreen>
  );
}

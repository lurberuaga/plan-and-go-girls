import { createFileRoute, notFound } from "@tanstack/react-router";
import { AppScreen } from "@/components/app/AppScreen";
import { Icon } from "@/components/app/Icon";
import { PgButton, PriceTag } from "@/components/app/ui";
import { useAddToTrip } from "@/components/app/AddedOverlay";
import { findOffer, offerSavedItem, offerTripPrefill } from "@/lib/offers";
import { photo } from "@/lib/photos";
import { pageHead } from "@/lib/seo";
import { todayIso } from "@/lib/store";
import { tripSearch } from "@/lib/tripContext";

export const Route = createFileRoute("/ofertas_/$offerId")({
  validateSearch: tripSearch,
  loader: ({ params }) => {
    const offer = findOffer(params.offerId);
    if (!offer) throw notFound();
    return offer;
  },
  head: ({ loaderData }) => loaderData
    ? pageHead(loaderData.title, `${loaderData.title}: descripción, fechas y precio de la oferta.`)
    : pageHead("Oferta", "Oferta no disponible."),
  component: OfferPage,
});

function OfferPage() {
  const offer = Route.useLoaderData();
  const { add, overlay } = useAddToTrip();

  return (
    <AppScreen title={offer.kind === "vuelo" ? "Oferta de vuelo" : "Oferta de actividad"} className="px-0">
      <div className="relative">
        <img src={photo(offer.image)} alt={offer.title} fetchPriority="high" width={800} height={500} className="aspect-[16/10] w-full object-cover" />
        <span className="absolute left-5 top-5 rounded-full bg-accent px-2.5 py-1 text-xs font-bold text-accent-foreground">-{offer.discount}%</span>
      </div>
      <div className="-mt-6 rounded-t-3xl bg-background px-5 pt-5">
        <h2 className="text-title-24 font-bold text-primary-950">{offer.title}</h2>
        <p className="mt-1 text-body-14 text-muted-foreground">{offer.subtitle}</p>
        <p className="mt-3 text-body-14">{offer.description}</p>

        <ul className="pg-card mt-4 divide-y divide-primary-250 text-body-14">
          <li className="flex items-center gap-3 p-3">
            <Icon name={offer.kind === "vuelo" ? "flight" : "local_activity"} className="text-accent" />
            <span>{offer.subtitle}</span>
          </li>
          {offer.city && (
            <li className="flex items-center gap-3 p-3">
              <Icon name="location_on" className="text-accent" />
              <span>{[offer.city, offer.country].filter(Boolean).join(", ")}</span>
            </li>
          )}
          <li className="flex items-center gap-3 p-3">
            <Icon name="calendar_month" className="text-accent" />
            <span>{offer.dates}</span>
          </li>
          <li className="p-3">
            <PriceTag now={offer.price} before={offer.before} />
          </li>
        </ul>
        <p className="mt-3 text-xs text-muted-foreground">Precio orientativo por persona. La disponibilidad, el equipaje y las condiciones definitivas se confirman con el proveedor antes de reservar.</p>
      </div>
      <div className="sticky bottom-[4.5rem] z-10 mt-6 px-5">
        <PgButton variant="accent" size="lg" block onClick={() => add(offerSavedItem(offer), undefined, offerTripPrefill(offer, todayIso()))}>
          <Icon name="add_circle" /> Añadir a mi viaje
        </PgButton>
      </div>
      {overlay}
    </AppScreen>
  );
}

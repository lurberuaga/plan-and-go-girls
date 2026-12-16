import type { TripPrefill } from "@/components/app/AddedOverlay";
import { activityOffers, flightOffers, type Offer } from "./data";
import { nextDates, type SavedItem } from "./store";

export function findOffer(id: string): Offer | undefined {
  return [...flightOffers, ...activityOffers].find((offer) => offer.id === id);
}

/** El mismo elemento se guarda tanto desde la tarjeta como desde su ficha. */
export function offerSavedItem(offer: Offer): Omit<SavedItem, "id"> {
  return {
    kind: offer.kind,
    title: offer.kind === "vuelo" ? `Vuelo ${offer.subtitle.split(" · ")[0]}` : offer.title,
    detail: `${offer.dates} · ${offer.price}€ por persona`,
    price: offer.price,
    pricePerPerson: true,
  };
}

/** Una oferta con destino y fechas rellena esos pasos al crear el viaje. */
export function offerTripPrefill(offer: Offer, today: string): TripPrefill {
  const dates = offer.startMD && offer.endMD ? nextDates(offer.startMD, offer.endMD, today) : null;
  return {
    ...(offer.city ? { ciudad: offer.city } : {}),
    ...(offer.country ? { pais: offer.country } : {}),
    ...(dates ? { ida: dates.start, vuelta: dates.end } : {}),
  };
}

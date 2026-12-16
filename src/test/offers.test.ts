import { describe, expect, it } from "vitest";
import { activityOffers, flightOffers } from "@/lib/data";
import { findOffer, offerSavedItem, offerTripPrefill } from "@/lib/offers";

describe("Fichas de ofertas", () => {
  it("todas las ofertas tienen descripción y se pueden abrir por su id", () => {
    for (const offer of [...flightOffers, ...activityOffers]) {
      expect(offer.description.length, offer.id).toBeGreaterThan(80);
      expect(findOffer(offer.id)).toBe(offer);
    }
    expect(findOffer("oferta-inexistente")).toBeUndefined();
  });

  it("la tarjeta y la ficha guardan el mismo vuelo, con precio por persona", () => {
    const offer = findOffer("of-paris")!;
    expect(offerSavedItem(offer)).toEqual({
      kind: "vuelo",
      title: "Vuelo Madrid → París",
      detail: "5-10 nov · 6 días · 89€ por persona",
      price: 89,
      pricePerPerson: true,
    });
  });

  it("crear un viaje desde un vuelo conserva destino y fechas", () => {
    expect(offerTripPrefill(findOffer("of-paris")!, "2026-12-16")).toEqual({
      ciudad: "París",
      pais: "Francia",
      ida: "2027-11-05",
      vuelta: "2027-11-10",
    });
  });

  it("una actividad en oferta se guarda como actividad ofertada con su destino", () => {
    const offer = findOffer("oa-tapas")!;
    expect(offerSavedItem(offer)).toMatchObject({ kind: "oferta", title: "Ruta de tapas por Madrid", pricePerPerson: true });
    expect(offerTripPrefill(offer, "2026-12-16")).toEqual({ ciudad: "Madrid", pais: "España" });
  });
});

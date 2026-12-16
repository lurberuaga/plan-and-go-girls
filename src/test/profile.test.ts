import { describe, expect, it } from "vitest";
import { formatMoney } from "@/lib/currency";
import { languageForCountry, languages } from "@/lib/languages";
import { photoError, squareCrop } from "@/lib/profilePhoto";
import { travelStats } from "@/lib/stats";

describe("estadísticas del perfil", () => {
  const trips = [
    { city: "Londres", country: "Reino Unido", start: "2026-03-01", end: "2026-03-04" },
    { city: "Edimburgo", country: "reino unido", start: "2026-06-10", end: "2026-06-12" },
    { city: "París", country: "Francia", start: "2026-12-15", end: "2026-12-20" },
    { city: "Roma", country: "Italia", start: "2027-02-01", end: "2027-02-05" },
  ];

  it("cuenta países, ciudades y días solo de lo ya viajado", () => {
    // Pasados: 4 + 3 días; en curso (15 a 16 dic): 2 días; el de 2027 no cuenta.
    expect(travelStats(trips, "2026-12-16")).toEqual({ countries: 2, cities: 3, days: 9 });
  });

  it("sin viajes empezados todo es cero", () => {
    expect(travelStats(trips, "2026-01-01")).toEqual({ countries: 0, cities: 0, days: 0 });
    expect(travelStats([], "2026-12-16")).toEqual({ countries: 0, cities: 0, days: 0 });
  });
});

describe("foto de perfil", () => {
  it("solo acepta imágenes de hasta 10 MB", () => {
    expect(photoError({ type: "image/jpeg", size: 2_000_000 })).toBeNull();
    expect(photoError({ type: "application/pdf", size: 1000 })).toBe("Elige una imagen (JPG, PNG o WebP).");
    expect(photoError({ type: "image/png", size: 11 * 1024 * 1024 })).toBe("La imagen pesa demasiado: elige una de menos de 10 MB.");
  });

  it("recorta un cuadrado centrado", () => {
    expect(squareCrop(400, 300)).toEqual({ x: 50, y: 0, side: 300 });
    expect(squareCrop(300, 500)).toEqual({ x: 0, y: 100, side: 300 });
  });
});

describe("moneda elegida en Ajustes", () => {
  it("en euros no cambia nada y en otra moneda convierte con el cambio", () => {
    expect(formatMoney(120, "EUR")).toBe("120 €");
    expect(formatMoney(100, "USD", 1.1)).toBe("110 US$");
    expect(formatMoney(100, "GBP", 0.8)).toBe("80 £");
  });
});

describe("guía de idiomas", () => {
  it("un viaje a Francia abre el francés; a España, ninguno en especial", () => {
    expect(languageForCountry("Francia")).toBe("Francés");
    expect(languageForCountry("Reino Unido")).toBe("Inglés");
    expect(languageForCountry("Japón")).toBe("Japonés");
    expect(languageForCountry("España")).toBeNull();
  });

  it("todos los idiomas tienen las mismas frases completas", () => {
    expect(Object.keys(languages).length).toBeGreaterThanOrEqual(11);
    for (const [name, lang] of Object.entries(languages)) {
      const phrases = lang.groups.flatMap((g) => g.phrases);
      expect(phrases, name).toHaveLength(18);
      expect(phrases.every((p) => p.tr && p.say), name).toBe(true);
    }
  });
});

describe("idioma de la app", () => {
  it("traduce al idioma elegido y, si falta un texto, lo deja en español", async () => {
    const { translate, localeOf } = await import("@/lib/i18n");
    expect(localeOf("English")).toBe("en");
    expect(localeOf("Klingon")).toBe("es");
    expect(translate("en", "Mis viajes")).toBe("My trips");
    expect(translate("fr", "¡Hola @{user}!", { user: "laura" })).toBe("Bonjour @laura !");
    expect(translate("es", "Mis viajes")).toBe("Mis viajes");
    expect(translate("it", "Texto que aún no está traducido")).toBe("Texto que aún no está traducido");
  });

  it("los tres idiomas tienen exactamente los mismos textos", async () => {
    const { en } = await import("@/lib/i18n/en");
    const { fr } = await import("@/lib/i18n/fr");
    const { it: italian } = await import("@/lib/i18n/it");
    expect(Object.keys(fr)).toEqual(Object.keys(en));
    expect(Object.keys(italian)).toEqual(Object.keys(en));
  });
});

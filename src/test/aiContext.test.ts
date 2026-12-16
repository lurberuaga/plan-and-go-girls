import { describe, expect, it } from "vitest";
import { compareRows, modesInQuestion, partialText, recommendTransport, suggestionsFor } from "@/lib/aiContext";
import { compareModes } from "@/lib/data";

const search = { from: "Madrid", to: "Lisboa", pax: 2 };

describe("IA con el comparador de transporte", () => {
  it("usa las mismas cifras que enseña el comparador y añade el coche repartido entre quienes viajan", () => {
    const rows = compareRows(search);
    for (const c of compareModes("Madrid", "Lisboa")) expect(rows).toContainEqual({ mode: c.mode, hours: c.hours, price: c.price, co2: c.co2 });
    expect(rows.find((r) => r.mode === "Coche")).toEqual({ mode: "Coche", hours: 5, price: 35, co2: 45 });
    expect(compareRows({ ...search, pax: 1 }).find((r) => r.mode === "Coche")?.price).toBe(70);
  });
  it("reconoce los transportes que nombra la pregunta", () => {
    expect(modesInQuestion("¿Tren o coche para ir a Lisboa?")).toEqual(["Tren", "Coche"]);
    expect(modesInQuestion("¿Avión o autobús?")).toEqual(["Avión", "Autobús"]);
    expect(modesInQuestion("Quiero ver museos")).toEqual([]);
  });
  it("compara tren y coche con duración y precio y recomienda con motivo", () => {
    const text = recommendTransport(search, "¿Tren o coche?");
    expect(text).toContain("Madrid → Lisboa, 2 viajeros");
    expect(text).toContain("· Tren: 4 h · desde 45€ · 24 kg CO₂");
    expect(text).toContain("· Coche: 5 h · desde 35€ · 45 kg CO₂");
    expect(text).not.toContain("Avión");
    // El tren gana en duración y CO₂; el coche solo en precio.
    expect(text).toContain("Te recomiendo el tren: es el más rápido y es el que menos contamina.");
    expect(text).toContain("si prefieres gastar menos, mejor el coche");
  });
  it("sin nombrar dos transportes compara todos", () => {
    const text = recommendTransport(search, "¿Qué transporte me recomiendas?");
    for (const mode of ["Avión", "Tren", "Autobús", "Barco", "Coche"]) expect(text).toContain(`· ${mode}:`);
  });
});

describe("Sugerencias del chat según la pantalla", () => {
  it("cambian con la pantalla desde la que se abre", () => {
    expect(suggestionsFor("/transporte", undefined, search)[0]).toBe("¿Tren o coche para ir de Madrid a Lisboa?");
    expect(suggestionsFor("/transporte", undefined, null)).toContain("¿Tren o coche?");
    expect(suggestionsFor("/hoteles", "Roma", null)[0]).toBe("¿En qué zona me alojo en Roma?");
    expect(suggestionsFor("/extra/idiomas", undefined, null)).toContain("¿Cómo pido la cuenta?");
    expect(suggestionsFor("/mis-viajes/abc/preparar", "Roma", null)).toContain("¿Qué llevo en la maleta?");
  });
  it("desde el inicio o un viaje siguen las de siempre", () => {
    expect(suggestionsFor("/inicio", undefined, null)).toEqual(["¿A dónde puedo ir un fin de semana?", "Ideas para viajar con poco dinero", "¿Qué llevo en la maleta en diciembre?"]);
    expect(suggestionsFor(null, "Roma", null)).toEqual(["Hazme el itinerario", "¿Qué transporte me recomiendas?", "Restaurantes en Roma", "¿Qué actividades hacer?", "¿Qué llevo en la maleta?"]);
  });
});

describe("Respuesta de la IA poco a poco", () => {
  it("saca el texto ya escrito aunque la respuesta esté a medias", () => {
    expect(partialText("")).toBe("");
    expect(partialText('{"te')).toBe("");
    expect(partialText('{"text":"Hola, te rec')).toBe("Hola, te rec");
    expect(partialText('{"text":"Línea 1\\nLínea 2 \\"tren\\"\\')).toBe('Línea 1\nLínea 2 "tren"');
    expect(partialText('{"text":"caf\\u00e9 \\u00')).toBe("café ");
    expect(partialText('{"text":"Listo.","days":[{"title":"Día 1"')).toBe("Listo.");
  });
});

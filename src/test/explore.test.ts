import { describe, expect, it } from "vitest";
import { createList, deleteList, deleteReview, listNameError, listsWith, ownReview, ratingWithMine, renameList, reviewError, reviewsWithMine, saveReview, toggleInList } from "@/lib/collections";
import { currencyFor, currencySummary, fromEuros, usesEuro } from "@/lib/currency";
import { destinations } from "@/lib/data";
import { destinationInfo, destinationMoney, findDestination, plugText } from "@/lib/destinationInfo";
import { languages } from "@/lib/languages";
import { pickVoice, speechLang } from "@/lib/speech";
import { initialState, migrateState } from "@/lib/store";

const place = { kind: "restaurante", placeId: "trattoria-la-piazza" } as const;

describe("Opiniones propias", () => {
  it("una opinión necesita de 1 a 5 estrellas y un texto", () => {
    expect(reviewError({ stars: 0, title: "", text: "Muy rico" })).toBe("Elige de 1 a 5 estrellas.");
    expect(reviewError({ stars: 6, title: "", text: "Muy rico" })).toBe("Elige de 1 a 5 estrellas.");
    expect(reviewError({ stars: 4, title: "", text: "   " })).toBe("Cuenta en una frase qué te pareció.");
    expect(reviewError({ stars: 4, title: "", text: "Muy rico" })).toBeNull();
  });

  it("una opinión no válida no se guarda", () => {
    expect(saveReview(initialState, place, { stars: 0, title: "", text: "x" }, "2026-12-16T10:00:00Z").reviews).toHaveLength(0);
  });

  it("solo hay una opinión mía por sitio: guardar otra vez la sustituye", () => {
    const first = saveReview(initialState, place, { stars: 3, title: "Bien", text: "Correcto" }, "2026-12-16T10:00:00Z");
    const second = saveReview(first, place, { stars: 5, title: " Genial ", text: " La mejor pasta " }, "2026-12-17T10:00:00Z");
    expect(second.reviews).toHaveLength(1);
    expect(ownReview(second, "restaurante", "trattoria-la-piazza")).toMatchObject({ stars: 5, title: "Genial", text: "La mejor pasta" });
  });

  it("borrar mi opinión la quita solo de ese sitio", () => {
    const one = saveReview(initialState, place, { stars: 4, title: "", text: "Rico" }, "2026-12-16T10:00:00Z");
    const two = saveReview(one, { kind: "actividad", placeId: "free-tour" }, { stars: 5, title: "", text: "Genial" }, "2026-12-16T10:00:00Z");
    const after = deleteReview(two, place);
    expect(after.reviews.map((r) => r.placeId)).toEqual(["free-tour"]);
  });

  it("mi opinión sale la primera y cuenta en la nota media", () => {
    const mine = { ...place, stars: 2, title: "", text: "Regular", at: "2026-12-16T10:00:00Z" };
    const list = reviewsWithMine([{ name: "Ana", when: "Ayer", stars: 5, title: "Top", text: "Genial" }], mine, "Laura");
    expect(list.map((r) => r.name)).toEqual(["Laura", "Ana"]);
    expect(list[0]?.mine).toBe(true);
    // (5 × 2 opiniones + 2) / 3 = 4
    expect(ratingWithMine(5, 2, mine)).toBe(4);
    expect(ratingWithMine(4.6, 2, undefined)).toBe(4.6);
  });
});

describe("Listas guardadas", () => {
  const item = { kind: "destino", id: "lisboa" } as const;

  it("una lista necesita un nombre que no esté repetido", () => {
    const one = createList(initialState, "l1", " Escapadas ", item);
    expect(one.lists).toEqual([{ id: "l1", name: "Escapadas", items: [item] }]);
    expect(listNameError(one.lists, "escapadas")).toBe("Ya tienes una lista con ese nombre.");
    expect(listNameError(one.lists, "  ")).toBe("Ponle un nombre a la lista.");
    expect(createList(one, "l2", "ESCAPADAS").lists).toHaveLength(1);
  });

  it("se puede cambiar el nombre, pero no al de otra lista", () => {
    const two = createList(createList(initialState, "l1", "Escapadas"), "l2", "Con amigas");
    expect(renameList(two, "l1", "Fines de semana").lists[0]?.name).toBe("Fines de semana");
    expect(renameList(two, "l1", "Con amigas").lists[0]?.name).toBe("Escapadas");
    // Conservar su propio nombre no cuenta como repetido.
    expect(listNameError(two.lists, "Escapadas", "l1")).toBeNull();
  });

  it("meter algo dos veces en una lista lo saca", () => {
    const base = createList(initialState, "l1", "Escapadas");
    const added = toggleInList(base, "l1", item);
    expect(listsWith(added, item).map((l) => l.id)).toEqual(["l1"]);
    expect(toggleInList(added, "l1", item).lists[0]?.items).toEqual([]);
  });

  it("borrar una lista no toca las demás", () => {
    const two = createList(createList(initialState, "l1", "Escapadas"), "l2", "Con amigas");
    expect(deleteList(two, "l1").lists.map((l) => l.id)).toEqual(["l2"]);
  });

  it("los datos guardados antes de existir opiniones y listas siguen cargando", () => {
    const old = migrateState({ loggedIn: true }, "2026-12-16");
    expect(old.reviews).toEqual([]);
    expect(old.lists).toEqual([]);
  });
});

describe("Moneda del destino", () => {
  it("los países del euro no tienen aviso de moneda", () => {
    for (const country of ["España", "Francia", "Italia", "Portugal", "Croacia", "Grecia", "Alemania", ""]) expect(currencyFor(country)).toBeNull();
  });

  it("se distingue un país del euro de uno que no conocemos", () => {
    expect(usesEuro("España")).toBe(true);
    expect(usesEuro("Dubrovnik, Croacia")).toBe(true);
    expect(usesEuro("Reino Unido")).toBe(false);
    expect(usesEuro("Narnia")).toBe(false);
  });

  it("fuera del euro se sabe cómo se llama la moneda", () => {
    expect(currencyFor("Reino Unido")?.name).toBe("libra esterlina");
    expect(currencyFor("República Checa")?.code).toBe("CZK");
    expect(currencyFor("Chequia")?.code).toBe("CZK");
    expect(currencyFor("Marruecos")?.name).toBe("dírham marroquí");
    expect(currencyFor("japón")?.code).toBe("JPY");
    expect(currencyFor("Londres, Reino Unido")?.code).toBe("GBP");
  });

  it("cada moneda explica dónde conseguirla", () => {
    for (const country of ["Reino Unido", "Chequia", "Marruecos", "Estados Unidos", "Brasil", "Japón"]) expect(currencyFor(country)?.where.length).toBeGreaterThan(40);
  });

  it("el cambio se calcula con el del día si lo hay y con el orientativo si no", () => {
    const pound = currencyFor("Reino Unido")!;
    expect(fromEuros(100, pound)).toBeCloseTo(85);
    expect(fromEuros(100, pound, 0.8)).toBeCloseTo(80);
    expect(currencySummary(pound, 0.8)).toEqual({ name: "libra esterlina (GBP)", change: "1 € ≈ 0,8 £", example: "1 £ ≈ 1,25 €" });
  });
});

describe("Ficha de destino", () => {
  it("todos los destinos tienen barrios, seguridad y enchufes", () => {
    for (const d of destinations) {
      const info = destinationInfo(d.id);
      expect(info, d.id).not.toBeNull();
      expect(info!.neighborhoods.length, d.id).toBeGreaterThanOrEqual(3);
      expect(info!.safety.length, d.id).toBeGreaterThan(40);
      expect(info!.plugs.types.length, d.id).toBeGreaterThan(0);
      expect(info!.words.length, d.id).toBeGreaterThanOrEqual(3);
      expect(info!.facts.length, d.id).toBeGreaterThanOrEqual(3);
    }
  });

  it("las curiosidades se encuentran por ciudad o por país, con o sin tildes", () => {
    expect(findDestination("paris")?.id).toBe("paris");
    expect(findDestination("Reino Unido")?.id).toBe("londres");
    expect(findDestination("Dubrovnik, Croacia")?.id).toBe("croacia");
    expect(findDestination("Chequia")?.id).toBe("praga");
    expect(findDestination("Tokio")).toBeUndefined();
    expect(findDestination("")).toBeUndefined();
  });

  it("Londres pide adaptador y Lisboa no", () => {
    expect(plugText(destinationInfo("londres")!.plugs)).toContain("Necesitas adaptador.");
    expect(plugText(destinationInfo("lisboa")!.plugs)).toContain("No necesitas adaptador.");
  });

  it("la moneda del destino es el euro o la local con su cambio", () => {
    expect(destinationMoney("Portugal")).toEqual({ name: "Euro (€)", change: null, where: null });
    expect(destinationMoney("Reino Unido").name).toBe("libra esterlina (GBP)");
    expect(destinationMoney("Reino Unido").change).toContain("1 € ≈");
  });
});

describe("Audio de las frases", () => {
  it("todos los idiomas de la guía tienen voz", () => {
    for (const name of Object.keys(languages)) expect(speechLang(name), name).not.toBeNull();
    expect(speechLang("Inglés")).toBe("en-GB");
    expect(speechLang("Italiano")).toBe("it-IT");
  });

  it("se elige la voz del mismo país y, si no hay, la del mismo idioma", () => {
    const voices = [{ lang: "es-ES" }, { lang: "en_US" }, { lang: "en-GB" }];
    expect(pickVoice(voices, "en-GB")?.lang).toBe("en-GB");
    expect(pickVoice(voices.slice(0, 2), "en-GB")?.lang).toBe("en_US");
    expect(pickVoice(voices, "it-IT")).toBeUndefined();
  });
});

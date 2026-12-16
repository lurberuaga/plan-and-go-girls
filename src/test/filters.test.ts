import { describe, expect, it } from "vitest";
import { activities, friends, restaurants, searchHotels } from "@/lib/data";
import { applyFilters, sortItems } from "@/lib/filters";
import { friendValues, hotelSorts, hotelValues, placeSorts, restaurantValues, activityValues } from "@/lib/filterSets";

const ids = (xs: { id: string }[]) => xs.map((x) => x.id);

describe("Filtros", () => {
  it("restaurantes veganos en Roma: solo Da Enzo", () => {
    expect(ids(applyFilters(restaurants, { dieta: ["Vegano"], ciudad: ["Roma"] }, restaurantValues))).toEqual(["pizzeria-da-enzo"]);
  });

  it("dentro de un mismo filtro vale cualquiera de las opciones", () => {
    const r = applyFilters(restaurants, { ciudad: ["Madrid", "Lisboa"] }, restaurantValues);
    expect(ids(r).toSorted()).toEqual(["taberna-el-sur", "time-out-market", "trattoria-la-piazza"]);
  });

  it("actividades gratis: el free tour de Londres", () => {
    expect(ids(applyFilters(activities, { precio: ["Gratis"] }, activityValues))).toEqual(["free-tour-londres"]);
  });

  it("valoración '4,8 o más' deja fuera las de 4,7", () => {
    const r = applyFilters(activities, { valoracion: ["4,8 o más"] }, activityValues);
    expect(r.every((a) => a.rating >= 4.8)).toBe(true);
    expect(ids(r)).not.toContain("surf-somo");
  });

  it("hoteles pet friendly ordenados por precio más bajo", () => {
    const r = sortItems(applyFilters(searchHotels("Londres", "londres"), { ideal: ["Pet friendly"] }, hotelValues), hotelSorts, "Precio más bajo");
    expect(r.map((h) => h.price)).toEqual([59, 70, 85]);
  });

  it("amig@s: chicas de 18-24 que hablan español", () => {
    expect(ids(applyFilters(friends, { genero: ["Chica"], edad: ["18-24"], idiomas: ["Español"] }, friendValues))).toEqual(["lucie"]);
  });

  it("'Precio más alto' pone primero lo más caro", () => {
    expect(sortItems(restaurants, placeSorts, "Precio más alto")[0]?.id).toBe("sushi-kanpai");
  });
});

import { tripDayTypes, weekendFilter } from "@/lib/filters";
import { searchRoundTrips } from "@/lib/data";
import { activityTypesFor } from "@/lib/tripContext";

describe("Dentro de un viaje", () => {
  it("el filtro de fin de semana no salta al siguiente si hoy es sábado o domingo", () => {
    expect(weekendFilter(new Date(2027, 6, 10))).toEqual({ mode: "range", start: "2027-07-09", end: "2027-07-11" });
    expect(weekendFilter(new Date(2027, 6, 11))).toEqual({ mode: "range", start: "2027-07-09", end: "2027-07-11" });
    expect(weekendFilter(new Date(2027, 6, 12))).toEqual({ mode: "range", start: "2027-07-16", end: "2027-07-18" });
  });
  it("un viaje de lunes a miércoles solo toca días entre semana", () => {
    expect(tripDayTypes("2027-07-12", "2027-07-14")).toEqual(["Entre semana"]);
  });
  it("un viaje de sábado a domingo es de fin de semana, y uno largo toca ambos", () => {
    expect(tripDayTypes("2027-07-10", "2027-07-11")).toEqual(["Fin de semana"]);
    expect(tripDayTypes("2027-07-09", "2027-07-13")).toEqual(["Entre semana", "Fin de semana"]);
  });
  it("los intereses nuevos se traducen a tipos de actividad sin repetir", () => {
    expect(activityTypesFor(["Museos", "Historia", "Playa"])).toEqual(["Cultura", "Playa"]);
  });
  it("un pack de ida y vuelta suma los dos trayectos y la vuelta va en sentido contrario", () => {
    const packs = searchRoundTrips("Tren", "Madrid", "Lisboa");
    expect(packs.length).toBeGreaterThan(0);
    for (const p of packs) {
      expect(p.price).toBe(p.out.price + p.back.price);
      expect([p.back.from, p.back.to]).toEqual(["Lisboa", "Madrid"]);
    }
  });
});

import { meetupPlans as planes, friendValues as fv } from "@/lib/filterSets";
import { friends as gente } from "@/lib/data";
describe("Actividades para conocer gente", () => {
  it("elegir 'Hacer un picnic' deja solo a quien busca compartir comidas", () => {
    const picnic = planes.find((m) => m.title === "Hacer un picnic")!;
    const r = applyFilters(gente, { plan: [picnic.plan] }, fv).map((f) => f.id);
    expect(r).toEqual(["lucie", "marta", "diego"]);
  });
  it("las doce actividades muestran al menos un perfil que busca ese plan", () => {
    expect(planes).toHaveLength(12);
    for (const actividad of planes) {
      const matches = applyFilters(gente, { plan: [actividad.plan] }, fv);
      expect(matches.length, actividad.title).toBeGreaterThan(0);
      expect(matches.every((friend) => friend.facets["plan"]?.includes(actividad.plan))).toBe(true);
    }
  });
});

import { compareModes } from "@/lib/data";
describe("Comparador de transporte", () => {
  it("el avión es el más rápido, el autobús el más barato y el que menos CO₂ emite", () => {
    const r = compareModes("Madrid", "Lisboa");
    const badge = (b: string) => r.find((x) => x.badges.includes(b))!.mode;
    expect(badge("Más rápido")).toBe("Avión");
    expect(badge("Más barato")).toBe("Autobús");
    expect(badge("Menos CO₂")).toBe("Autobús");
    expect(r.find((x) => x.mode === "Tren")!.co2).toBe(24);
  });
});

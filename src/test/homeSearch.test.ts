import { describe, expect, it } from "vitest";
import { activities, restaurants } from "@/lib/data";
import { homeSearch } from "@/lib/homeSearch";
import { sameCity } from "@/lib/tripContext";

describe("buscador del inicio", () => {
  it("con 'londres' sale todo lo relacionado, sin elegir el tipo", () => {
    const sections = homeSearch("londres");
    const kinds = sections.map((s) => s.kind);
    expect(kinds).toEqual(expect.arrayContaining(["destino", "transporte", "hotel", "coche", "restaurante", "actividad"]));
    const names = (kind: string) => sections.find((s) => s.kind === kind)?.results.map((r) => r.name) ?? [];
    expect(names("destino")).toEqual(["Londres"]);
    expect(names("hotel")).toEqual(["Hoteles en Londres"]);
    // Todos los restaurantes y actividades de Londres, no solo los primeros.
    expect(names("restaurante")).toEqual(restaurants.filter((r) => sameCity(r.city, "Londres")).map((r) => r.name));
    expect(names("actividad")).toEqual(activities.filter((a) => sameCity(a.city, "Londres")).map((a) => a.name));
    expect(names("restaurante").length).toBeGreaterThan(0);
  });
  it("no mezcla cosas de otros destinos", () => {
    const subs = homeSearch("londres").flatMap((s) => (s.kind === "restaurante" || s.kind === "actividad" ? s.results.map((r) => r.sub) : []));
    expect(subs.every((city) => sameCity(city, "Londres"))).toBe(true);
  });
  it("encuentra sin tildes, por país y también ofertas y viajes en grupo", () => {
    expect(homeSearch("paris").map((s) => s.kind)).toEqual(expect.arrayContaining(["destino", "oferta", "grupo"]));
    expect(homeSearch("reino unido").find((s) => s.kind === "destino")?.results[0]?.name).toBe("Londres");
  });
  it("sin texto o sin coincidencias no hay resultados", () => {
    expect(homeSearch("  ")).toEqual([]);
    expect(homeSearch("zzzz")).toEqual([]);
  });
});

import { describe, expect, it } from "vitest";
import { OWN_GROUP, addPackItem, packedCount, packingComplete, packingList, removePackItem } from "@/lib/packing";

const base = { city: "Londres", country: "Reino Unido", start: "2026-12-26", people: 2, interests: "Cultura" };
const own: Parameters<typeof packingList>[0] & { checklist: string[] } = { ...base, checklist: [] };
const all = (t: Parameters<typeof packingList>[0]) => packingList(t).flatMap((g) => g.items);

describe("lista de equipaje adaptada", () => {
  it("Londres en diciembre: abrigo, pasaporte y adaptador tipo G", () => {
    const items = all(base);
    expect(items).toContain("Abrigo e impermeable");
    expect(items).toContain("Pasaporte en vigor");
    expect(items).toContain("Adaptador de enchufe tipo G");
    expect(items).not.toContain("Bañador y toalla");
  });
  it("Lisboa en agosto con playa: ropa ligera, bañador y sin adaptador", () => {
    const items = all({ city: "Lisboa", country: "Portugal", start: "2027-08-02", people: 2, interests: "Playa, Gastronomía" });
    expect(items).toContain("Ropa ligera y transpirable");
    expect(items).toContain("Bañador y toalla");
    expect(items).toContain("Pasaporte o DNI");
    expect(items.some((i) => i.startsWith("Adaptador"))).toBe(false);
  });
  it("grupos de 3 o más llevan bote común", () => {
    expect(all({ ...base, people: 4 })).toContain("Bote común o app para repartir gastos");
    expect(all(base)).not.toContain("Bote común o app para repartir gastos");
  });
  it("senderismo y conciertos también adaptan la ropa", () => {
    expect(all({ ...base, interests: "Senderismo" })).toContain("Botas o zapatillas de senderismo");
    expect(all({ ...base, interests: "Música y conciertos" })).toContain("Ropa para salir de noche");
  });
  it("solo cuenta lo marcado de la lista actual", () => {
    const groups = packingList(base);
    expect(packedCount(groups, ["Ropa y clima:Pijama", "Ropa y clima:Bañador y toalla"])).toBe(1);
  });
  it("lo que añade la viajera aparece en 'Mis cosas' y cuenta para completar la maleta", () => {
    const trip = addPackItem(own, "  Cámara   de fotos ");
    expect(packingList(trip).at(-1)).toMatchObject({ title: OWN_GROUP, items: ["Cámara de fotos"] });
    const rest = packingList(base).flatMap((g) => g.items.map((i) => `${g.title}:${i}`));
    expect(packingComplete(trip, rest)).toBe(false);
    expect(packingComplete(trip, [...rest, `${OWN_GROUP}:Cámara de fotos`])).toBe(true);
  });
  it("no añade textos vacíos ni cosas repetidas", () => {
    const trip = addPackItem(own, "Cámara");
    expect(addPackItem(trip, "   ")).toBe(trip);
    expect(addPackItem(trip, "camara")).toBe(trip);
    expect(addPackItem(trip, "Pijama")).toBe(trip);
  });
  it("quitar algo propio también quita su marca", () => {
    const trip = { ...addPackItem(own, "Cámara"), checklist: [`${OWN_GROUP}:Cámara`, "Ropa y clima:Pijama"] };
    const after = removePackItem(trip, "Cámara");
    expect(after.packExtras).toEqual([]);
    expect(after.checklist).toEqual(["Ropa y clima:Pijama"]);
    expect(all(after)).not.toContain("Cámara");
  });
});

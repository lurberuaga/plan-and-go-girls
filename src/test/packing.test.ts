import { describe, expect, it } from "vitest";
import { packedCount, packingList } from "@/lib/packing";

const base = { city: "Londres", country: "Reino Unido", start: "2026-12-26", people: 2, interests: "Cultura" };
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
});

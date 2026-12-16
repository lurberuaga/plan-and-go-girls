import { describe, expect, it } from "vitest";
import { destinations, transportCities } from "@/lib/data";
import { emergencyInfo } from "@/lib/emergency";

describe("cobertura por destino", () => {
  it("todos los destinos recomendados tienen guía de transporte", () => {
    expect(destinations.map((destination) => destination.city)).toEqual(expect.arrayContaining(["Londres", "Lisboa", "Praga", "Dubrovnik", "Marrakech"]));
    for (const destination of destinations) expect(transportCities[destination.city], destination.city).toBeDefined();
  });

  it("todos sus países tienen teléfonos de emergencia confirmados", () => {
    for (const destination of destinations) expect(emergencyInfo(destination.country), destination.country).not.toBeNull();
  });

  it("usa los números específicos fuera de la UE y no inventa países desconocidos", () => {
    expect(emergencyInfo("Marruecos")?.services).toEqual(expect.arrayContaining([{ label: "Policía", number: "190" }, { label: "Ambulancia y bomberos", number: "150" }]));
    expect(emergencyInfo("Japón")?.services).toEqual([{ label: "Policía", number: "110" }, { label: "Ambulancia y bomberos", number: "119" }]);
    expect(emergencyInfo("País inventado")).toBeNull();
  });
});

import { womenHelpline } from "@/lib/emergency";
describe("teléfono de ayuda a mujeres", () => {
  it("da el número nacional de los países confirmados", () => {
    expect(womenHelpline("España")?.number).toBe("016");
    expect(womenHelpline("Francia")?.number).toBe("3919");
    expect(womenHelpline("Italia")?.number).toBe("1522");
    expect(womenHelpline("Alemania")?.number).toBe("116 016");
    expect(womenHelpline("República Checa")?.number).toBe("116 016");
    expect(womenHelpline("Reino Unido")?.number).toBe("+44 808 2000 247");
  });
  it("no inventa ninguno donde no consta", () => {
    expect(womenHelpline("Marruecos")).toBeNull();
    expect(womenHelpline("")).toBeNull();
  });
});

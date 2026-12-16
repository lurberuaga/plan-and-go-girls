import { describe, expect, it } from "vitest";
import { clothingAdvice, summarizeClimate } from "@/lib/weather";

describe("Clima medio del viaje", () => {
  it("calcula temperaturas y lluvia con observaciones históricas reales", () => {
    const summary = summarizeClimate([
      { min: 10, mean: 15, max: 20, precipitation: 0, code: 0 },
      { min: 12, mean: 17, max: 22, precipitation: 2, code: 61 },
      { min: 14, mean: 19, max: 24, precipitation: 0, code: 0 },
    ], "Londres, Reino Unido", [2024, 2025]);
    expect(summary).toMatchObject({ min: 12, mean: 17, max: 22, rainPct: 33, label: "Soleado", days: 3 });
    expect(summary?.clothing).toContain("paraguas");
  });

  it("recomienda ropa según la máxima y no inventa datos si no hay observaciones", () => {
    expect(clothingAdvice(8, 10)).toBe("Abrigo, capas y calzado cerrado.");
    expect(clothingAdvice(30, 10)).toBe("Ropa muy ligera, gorra y protección solar.");
    expect(summarizeClimate([], "Destino", [])).toBeNull();
  });
});

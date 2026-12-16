export type ClimateInput = {
  city: string;
  country: string;
  start: string;
  end: string;
};

export type ClimateSample = {
  min: number;
  mean: number;
  max: number;
  precipitation: number;
  code: number;
};

export type ClimateSummary = {
  location: string;
  years: number[];
  days: number;
  min: number;
  mean: number;
  max: number;
  rainPct: number;
  label: string;
  clothing: string;
};

export type ClimateResult =
  | { ok: true; summary: ClimateSummary }
  | { ok: false; message: string };

function rounded(value: number) {
  return Math.round(value * 10) / 10;
}

function weatherLabel(code: number) {
  if (code === 0) return "Soleado";
  if (code === 1 || code === 2) return "Nubes y claros";
  if (code === 3) return "Nublado";
  if (code === 45 || code === 48) return "Niebla frecuente";
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return "Nieve frecuente";
  if (code >= 95) return "Tormentas frecuentes";
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return "Lluvia frecuente";
  return "Tiempo variable";
}

export function clothingAdvice(max: number, rainPct: number) {
  const base = max < 10
    ? "Abrigo, capas y calzado cerrado."
    : max < 18
      ? "Capas ligeras y una chaqueta."
      : max < 26
        ? "Ropa ligera y una capa para la noche."
        : "Ropa muy ligera, gorra y protección solar.";
  return rainPct >= 30 ? `${base} Lleva paraguas o chubasquero.` : base;
}

/** Resume únicamente observaciones históricas; no es una previsión. */
export function summarizeClimate(samples: ClimateSample[], location: string, years: number[]): ClimateSummary | null {
  if (samples.length === 0) return null;
  const average = (pick: (sample: ClimateSample) => number) => rounded(samples.reduce((sum, sample) => sum + pick(sample), 0) / samples.length);
  const min = average((sample) => sample.min);
  const mean = average((sample) => sample.mean);
  const max = average((sample) => sample.max);
  const rainPct = Math.round((samples.filter((sample) => sample.precipitation >= 1).length / samples.length) * 100);
  const counts = new Map<number, number>();
  for (const sample of samples) counts.set(sample.code, (counts.get(sample.code) ?? 0) + 1);
  const commonCode = [...counts.entries()].toSorted((a, b) => b[1] - a[1])[0]?.[0] ?? 0;
  return {
    location,
    years,
    days: samples.length,
    min,
    mean,
    max,
    rainPct,
    label: weatherLabel(commonCode),
    clothing: clothingAdvice(max, rainPct),
  };
}

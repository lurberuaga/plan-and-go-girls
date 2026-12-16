import { z } from "zod";
import { summarizeClimate, type ClimateInput, type ClimateResult, type ClimateSample } from "./weather";

const geocodeResponse = z.object({
  results: z.array(z.object({
    name: z.string(),
    country: z.string().optional(),
    admin1: z.string().optional(),
    latitude: z.number(),
    longitude: z.number(),
  })).optional(),
});

const archiveResponse = z.object({
  daily: z.object({
    time: z.array(z.string()),
    temperature_2m_min: z.array(z.number().nullable()),
    temperature_2m_mean: z.array(z.number().nullable()),
    temperature_2m_max: z.array(z.number().nullable()),
    precipitation_sum: z.array(z.number().nullable()),
    weather_code: z.array(z.number().nullable()),
  }),
});

function validIsoDate(value: string) {
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function historicalRanges(start: string, end: string, currentYear: number) {
  const startMD = start.slice(5);
  const endMD = end.slice(5);
  const ranges: { start: string; end: string; year: number }[] = [];
  for (let year = currentYear - 5; year < currentYear; year += 1) {
    const rangeStart = `${year}-${startMD}`;
    const rangeEnd = `${endMD < startMD ? year + 1 : year}-${endMD}`;
    if (validIsoDate(rangeStart) && validIsoDate(rangeEnd)) ranges.push({ start: rangeStart, end: rangeEnd, year });
  }
  return ranges;
}

async function fetchJson(url: URL) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Open-Meteo respondió ${response.status}`);
  return response.json() as Promise<unknown>;
}

async function samplesForRange(latitude: number, longitude: number, range: { start: string; end: string }): Promise<ClimateSample[]> {
  const url = new URL("https://archive-api.open-meteo.com/v1/archive");
  url.search = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    start_date: range.start,
    end_date: range.end,
    daily: "temperature_2m_min,temperature_2m_mean,temperature_2m_max,precipitation_sum,weather_code",
    timezone: "UTC",
  }).toString();
  const { daily } = archiveResponse.parse(await fetchJson(url));
  return daily.time.flatMap((_, index): ClimateSample[] => {
    const min = daily.temperature_2m_min[index];
    const mean = daily.temperature_2m_mean[index];
    const max = daily.temperature_2m_max[index];
    const precipitation = daily.precipitation_sum[index];
    const code = daily.weather_code[index];
    if (min == null || mean == null || max == null || precipitation == null || code == null) return [];
    return [{ min, mean, max, precipitation, code }];
  });
}

type GeoPlace = NonNullable<z.infer<typeof geocodeResponse>["results"]>[number];
const plain = (value: string) => value.trim().toLocaleLowerCase("es").normalize("NFD").replace(/[\u0300-\u036f]/g, "");

/** Nombres con los que buscar el destino, del más concreto al más general, sin repetir. */
export function placeCandidates(city: string, country: string): string[] {
  const parts = [city, ...city.split(/\s+y\s+|[,/·&]|\s+-\s+/), ...country.split(/\s+y\s+|[,/·&]|\s+-\s+/)].map((p) => p.trim()).filter((p) => p.length > 1);
  return [...new Set(parts)].slice(0, 6);
}

export async function getHistoricalClimate(input: ClimateInput): Promise<ClimateResult> {
  try {
    // Se prueba con el destino tal cual, con su primer sitio ("Lisboa y Oporto" → "Lisboa") y, si no, con el país.
    let place: GeoPlace | undefined;
    let firstFound: GeoPlace | undefined;
    for (const name of placeCandidates(input.city, input.country)) {
      const geocodeUrl = new URL("https://geocoding-api.open-meteo.com/v1/search");
      geocodeUrl.search = new URLSearchParams({ name, count: "10", language: "es", format: "json" }).toString();
      const geo = geocodeResponse.parse(await fetchJson(geocodeUrl));
      firstFound ??= geo.results?.[0];
      place = geo.results?.find((result) => result.country && plain(input.country).includes(plain(result.country)));
      if (place) break;
    }
    // Si ningún resultado es del país indicado (o no hay país), vale el primer sitio encontrado.
    place ??= firstFound;
    if (!place) return { ok: false, message: "No encontramos el clima histórico de este destino." };

    const ranges = historicalRanges(input.start, input.end, new Date().getUTCFullYear());
    const batches = await Promise.all(ranges.map((range) => samplesForRange(place.latitude, place.longitude, range)));
    const years = ranges.map((range) => range.year);
    const location = [place.name, place.country].filter(Boolean).join(", ");
    const summary = summarizeClimate(batches.flat(), location, years);
    if (!summary) return { ok: false, message: "No hay datos históricos suficientes para estas fechas." };
    return { ok: true, summary };
  } catch {
    return { ok: false, message: "No hemos podido consultar el clima histórico. Inténtalo de nuevo." };
  }
}

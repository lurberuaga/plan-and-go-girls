import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { getHistoricalClimate } from "./weather.server";

const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const input = z.object({
  city: z.string().trim().min(1).max(80),
  country: z.string().trim().max(80),
  start: date,
  end: date,
}).refine((value) => value.end >= value.start, { message: "La vuelta no puede ser anterior a la ida." });

/** Media histórica pública para las fechas del viaje; no devuelve datos privados. */
export const getTripClimate = createServerFn({ method: "GET" })
  .inputValidator((data) => input.parse(data))
  .handler(async ({ data }) => getHistoricalClimate(data));

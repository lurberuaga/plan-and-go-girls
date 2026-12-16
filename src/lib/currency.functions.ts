import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { fetchEuroRate } from "./currency.server";

/** Cambio público del día para una moneda; si no está disponible devuelve `null` y la app usa el orientativo. */
export const getEuroRate = createServerFn({ method: "GET" })
  .inputValidator((data) => z.object({ code: z.string().regex(/^[A-Z]{3}$/) }).parse(data))
  .handler(async ({ data }) => fetchEuroRate(data.code));

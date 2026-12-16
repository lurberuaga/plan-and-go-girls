import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { locateCity, locateStop } from "./geo.server";

const city = z.string().trim().min(1).max(80);

/** Coordenadas públicas del destino, para abrir el mapa del día. */
export const getCityCenter = createServerFn({ method: "POST" })
  .inputValidator((data) => z.object({ city, country: z.string().trim().max(80) }).parse(data))
  .handler(async ({ data }) => locateCity(data.city, data.country));

/** Coordenadas públicas de un plan del día (uno por petición, para que el mapa se vaya llenando). */
export const getStop = createServerFn({ method: "POST" })
  .inputValidator((data) =>
    z.object({ city, item: z.string().max(300), index: z.number().int().min(0).max(50), center: z.object({ lat: z.number().min(-90).max(90), lon: z.number().min(-180).max(180) }) }).parse(data),
  )
  .handler(async ({ data }) => locateStop(data.city, data.center, data.item, data.index));

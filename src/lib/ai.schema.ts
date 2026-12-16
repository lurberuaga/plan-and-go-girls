import { z } from "zod";

const answers = z.array(z.string().max(100)).max(12);
const profile = z.object({
  "con-quien": answers.optional(),
  actividades: answers.optional(),
  presupuesto: answers.optional(),
  alimentacion: answers.optional(),
  ritmo: answers.optional(),
  epoca: answers.optional(),
  transporte: answers.optional(),
  prioridad: answers.optional(),
  logistica: answers.optional(),
});

/** Lo que el chat envía a la IA: conversación, viaje elegido, cuestionario y comparador de transporte abierto. */
export const aiInput = z.object({
  messages: z.array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().min(1).max(4000) })).min(1).max(12),
  trip: z
    .object({
      city: z.string().max(80),
      country: z.string().max(80),
      start: z.string().max(10),
      end: z.string().max(10),
      people: z.number().int().min(1).max(50),
      budget: z.string().max(20),
      interests: z.string().max(200),
      saved: z.array(z.string().max(160)).max(40),
      itinerary: z.array(z.string().max(800)).max(14).optional(),
    })
    .nullable(),
  profile,
  /** Idioma elegido en el perfil: la IA responde en él. */
  language: z.enum(["es", "en", "fr", "it"]).optional(),
  compare: z
    .object({
      from: z.string().max(80),
      to: z.string().max(80),
      pax: z.number().int().min(1).max(50),
      rows: z.array(z.object({ mode: z.string().max(20), hours: z.number().min(0).max(200), price: z.number().min(0).max(100000), co2: z.number().min(0).max(100000) })).max(8),
    })
    .nullable()
    .optional(),
});
export type AiInput = z.infer<typeof aiInput>;

/** Respuesta de la IA tal como llega al chat: se valida antes de enseñarla. */
export const aiAnswer = z.object({
  text: z.string(),
  days: z.array(z.object({ title: z.string(), items: z.array(z.string()) })),
  recs: z.array(z.object({ kind: z.enum(["vuelo", "transporte", "hotel", "restaurante", "actividad"]), title: z.string(), detail: z.string(), price: z.number().nullable() })),
  destinations: z.array(z.object({ city: z.string(), country: z.string(), reason: z.string() })),
});

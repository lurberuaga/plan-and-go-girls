import { GatewayError, PaymentRequiredError, RateLimitError, streamResponse } from "@lovable.dev/ai-gateway";

import type { AiInput } from "./ai.schema";

export type AiRec = { kind: "vuelo" | "transporte" | "hotel" | "restaurante" | "actividad"; title: string; detail: string; price: number | null };
export type AiDestination = { city: string; country: string; reason: string };
/** Respuesta completa: llega como JSON en streaming, con "text" siempre en primer lugar. */
export type AiAnswer = { text: string; days: { title: string; items: string[] }[]; recs: AiRec[]; destinations: AiDestination[] };
export type AiFailure = { ok: false; reason: "credits" | "rate" | "error" };

const schema = {
  type: "object",
  additionalProperties: false,
  required: ["text", "days", "recs", "destinations"],
  properties: {
    text: { type: "string", description: "Respuesta breve en español, texto plano sin markdown." },
    days: {
      type: "array",
      description: "Itinerario día a día. Vacío si no se pide un itinerario.",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["title", "items"],
        properties: { title: { type: "string", description: "Día 1, Día 2…" }, items: { type: "array", items: { type: "string" } } },
      },
    },
    recs: {
      type: "array",
      description: "Recomendaciones concretas que se pueden guardar en el viaje. Vacío si no aplica.",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["kind", "title", "detail", "price"],
        properties: {
          kind: { type: "string", enum: ["vuelo", "transporte", "hotel", "restaurante", "actividad"] },
          title: { type: "string" },
          detail: { type: "string" },
          price: { type: ["number", "null"], description: "Precio aproximado en euros por persona, o null." },
        },
      },
    },
    destinations: {
      type: "array",
      description: "Destinos recomendados para crear un viaje. Vacío si no se piden ideas de destino.",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["city", "country", "reason"],
        properties: {
          city: { type: "string" },
          country: { type: "string" },
          reason: { type: "string", description: "Motivo breve ligado a los gustos del cuestionario." },
        },
      },
    },
  },
} as const;

const SYSTEM = `Eres la asistente de viajes de la app Plan & Go. Respondes siempre en español, con tono cercano y breve, en texto plano (sin markdown).
- Si te piden un itinerario o plan del viaje, rellena "days" con un día por cada día del viaje (máximo 7), con 3 a 5 planes por día con hora aproximada, adaptados al destino, las fechas, las personas, el presupuesto y los intereses. En "text" pon solo una frase de introducción.
- Si el viaje ya tiene cosas guardadas (transporte, alojamiento, actividades, restaurantes, ofertas), el itinerario DEBE incluirlas todas en el día y la hora que mejor encajen: llegada y salida con el transporte guardado, check-in en el alojamiento guardado, y cada actividad o restaurante guardado al menos una vez. Completa el resto con planes cercanos entre sí.
- Si te piden transporte, restaurantes, alojamiento o actividades, rellena "recs" con 3 o 4 opciones reales y concretas del destino, con un detalle corto y precio aproximado en euros.
- Si no hay viaje elegido y te piden consejo sobre a dónde ir o qué viaje crear, rellena "destinations" con 3 destinos concretos que encajen con las respuestas del cuestionario. Explica en "reason" el gusto que justifica cada uno. No rellenes "recs" para estos destinos.
- Si no hay viaje elegido, ayuda igualmente y anima a crear uno.
- Los horarios deben ser realistas: deja tiempo para los desplazamientos, una pausa para comer y algún descanso, y agrupa en el mismo día los sitios que están cerca.
- Termina cada día del itinerario con un elemento que empiece por "Plan B (lluvia o cansancio):" con una alternativa a cubierto o más tranquila.
- Si te piden cambiar el itinerario ("hazlo más tranquilo", "cambia la cena del día 2", "añade algo gratis"), parte del itinerario actual y devuelve en "days" el itinerario completo ya cambiado, tocando solo lo que te piden. En "text" explica en una frase qué has cambiado.
- Ya conoces el destino, las fechas, las personas, el presupuesto, los intereses y lo guardado: no vuelvas a preguntarlos.
- Si hay un comparador de transporte activo y te piden comparar o recomendar transporte (tren o coche, avión o tren, el más barato, el que menos contamina…), usa exactamente sus cifras de duración, precio y CO₂: cítalas en "text", compara las opciones que te piden y termina con una recomendación razonada según las personas, el presupuesto y los gustos del cuestionario. No inventes otras cifras ni rellenes "recs" para esa comparación. Si no hay comparador activo, dilo y propón buscar el trayecto en Transporte para comparar con datos.
- Los precios son siempre aproximados: dilo así.
- No inventes reservas ni digas que has reservado nada: solo recomiendas.`;

/** Pregunta a la IA real (Lovable AI) y devuelve su respuesta según se va escribiendo. La clave nunca sale del servidor. */
const LANGUAGE_NAMES = { es: "español", en: "inglés", fr: "francés", it: "italiano" } as const;

export async function streamTravelAi({ messages, trip, profile, compare, language }: AiInput): Promise<Response> {
  const tripContext = trip
    ? `Viaje elegido: ${trip.city}${trip.country ? `, ${trip.country}` : ""}. Fechas: ${trip.start} a ${trip.end}. Personas: ${trip.people}. Presupuesto: ${trip.budget}. Intereses: ${trip.interests || "sin indicar"}. Ya guardado: ${trip.saved.join("; ") || "nada"}. Itinerario actual: ${trip.itinerary?.length ? trip.itinerary.join(" | ") : "todavía no tiene"}.`
    : "No hay ningún viaje elegido.";
  const profileContext = Object.entries(profile).map(([key, answers]) => `${key}: ${(answers ?? []).join(", ") || "sin indicar"}`).join("\n");
  const compareContext = compare?.rows.length
    ? `Comparador de transporte activo (${compare.from} → ${compare.to}, ${compare.pax} ${compare.pax === 1 ? "viajero" : "viajeros"}; datos aproximados por persona y trayecto; el coche reparte su gasto entre quienes viajan): ${compare.rows.map((r) => `${r.mode}: ${r.hours} h, desde ${r.price} €, ${r.co2} kg de CO₂`).join("; ")}.`
    : "No hay ningún comparador de transporte activo.";
  const languageRule = language && language !== "es" ? `\nIdioma de la persona: ${LANGUAGE_NAMES[language]}. Escribe TODA la respuesta en ${LANGUAGE_NAMES[language]} (texto, títulos de los días, planes, detalles y motivos), aunque estas instrucciones y el contexto estén en español. Los títulos de los días empiezan por la palabra equivalente a "Día" y su número.` : "";
  const context = `${tripContext}\n${compareContext}\nCuestionario de la persona:\n${profileContext || "Sin respuestas todavía."}${languageRule}`;
  try {
    const stream = await streamResponse({
      model: "openai/gpt-6-astra",
      instructions: `${SYSTEM}\n\n${context}`,
      input: messages.map((m) => ({ role: m.role, content: m.content })),
      reasoning: { effort: "low" },
      text: { format: { type: "json_schema", name: "respuesta_viaje", schema, strict: true } },
    });
    const events = stream[Symbol.asyncIterator]();
    // El primer evento se espera aquí: si la IA rechaza la petición, todavía se puede responder con el motivo.
    let current = await events.next();
    const encoder = new TextEncoder();
    const body = new ReadableStream<Uint8Array>({
      start(controller) {
        void (async () => {
          try {
            while (!current.done) {
              const event = current.value;
              if (event.type === "response.output_text.delta") controller.enqueue(encoder.encode(event.delta));
              current = await events.next();
            }
          } catch (e) {
            // A medias ya no se puede cambiar el estado: se corta y el chat usa su respuesta de reserva.
            logAiError(e);
          } finally {
            controller.close();
          }
        })();
      },
    });
    return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } });
  } catch (e) {
    logAiError(e);
    const failure: AiFailure = { ok: false, reason: e instanceof PaymentRequiredError ? "credits" : e instanceof RateLimitError ? "rate" : "error" };
    return Response.json(failure, { status: e instanceof PaymentRequiredError ? 402 : e instanceof RateLimitError ? 429 : 502 });
  }
}

function logAiError(e: unknown) {
  if (e instanceof GatewayError) console.error("AI gateway error", e.code, e.httpStatus);
  else console.error("AI error", e);
}

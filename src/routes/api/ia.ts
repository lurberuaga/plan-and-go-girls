import { createFileRoute } from "@tanstack/react-router";
import { aiInput } from "@/lib/ai.schema";
import { streamTravelAi } from "@/lib/ai.server";

/** Chat con la IA en streaming: lo llama la pantalla "Chat con IA" y devuelve el texto según se escribe. */
export const Route = createFileRoute("/api/ia")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        let body: unknown;
        try { body = await request.json(); } catch { return Response.json({ ok: false, reason: "error" }, { status: 400 }); }
        const input = aiInput.safeParse(body);
        if (!input.success) return Response.json({ ok: false, reason: "error" }, { status: 400 });
        return streamTravelAi(input.data);
      },
    },
  },
});

import { useEffect, useRef, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { AppScreen } from "@/components/app/AppScreen";
import { Icon } from "@/components/app/Icon";
import { pgButton } from "@/components/app/ui";
import { pageHead } from "@/lib/seo";
import { actions, useAppState } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/mensajes_/$tripId")({
  head: () => pageHead("Chat del grupo", "Habla con el grupo del viaje y consulta los cambios de planes."),
  component: GroupChat,
});

function GroupChat() {
  const { tripId } = Route.useParams();
  const state = useAppState();
  const trip = state.trips.find((item) => item.id === tripId);
  const messages = state.groupChats[tripId] ?? [];
  const [text, setText] = useState("");
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { end.current?.scrollIntoView({ block: "end" }); }, [messages.length]);

  if (!trip) {
    return <AppScreen title="Chat del grupo"><p role="alert" className="rounded-xl bg-muted p-6 text-center text-body-14">No encontramos este viaje.</p></AppScreen>;
  }
  if (!trip.group) {
    return (
      <AppScreen title="Chat del grupo">
        <p className="rounded-xl bg-muted p-6 text-center text-body-14 text-muted-foreground">Activa «Viaje en grupo» en el detalle para abrir este chat.</p>
        <Link to="/mis-viajes/$tripId" params={{ tripId: trip.id }} className={cn(pgButton({ block: true }), "mt-4")}>Volver al viaje</Link>
      </AppScreen>
    );
  }

  const me = state.user.name || state.user.username || "Tú";
  function send() {
    const value = text.trim();
    if (!value || !trip) return;
    actions.appendGroupMessage(trip.id, {
      id: `mensaje-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      memberId: "yo",
      name: me,
      text: value,
      at: new Date().toISOString(),
    });
    setText("");
  }

  return (
    <AppScreen title={`Grupo · ${trip.city}`} footer={
      <form className="sticky bottom-[5rem] flex gap-2 bg-background px-5 py-3" onSubmit={(event) => { event.preventDefault(); send(); }}>
        <input value={text} onChange={(event) => setText(event.target.value)} maxLength={500} placeholder="Escribe un mensaje…" aria-label="Escribe un mensaje al grupo" className="pg-input flex-1 rounded-full" />
        <button type="submit" aria-label="Enviar al grupo" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground"><Icon name="send" /></button>
      </form>
    }>
      <p className="rounded-xl bg-muted px-3 py-2 text-center text-caption-10 text-muted-foreground">Este chat se guarda en este dispositivo; todavía no se sincroniza con otros móviles.</p>
      <div className="mt-3 flex flex-col gap-3" aria-live="polite">
        {messages.length === 0 && <p className="self-center rounded-xl bg-muted px-4 py-3 text-center text-xs text-muted-foreground">Todavía no hay mensajes. Saluda al grupo y contad qué os apetece hacer.</p>}
        {messages.map((message) => (
          <p key={message.id} className={cn("max-w-[85%] rounded-xl border px-3 py-2 text-xs", message.system ? "self-center border-secondary bg-muted text-center text-muted-foreground" : message.memberId === "yo" ? "self-end border-accent bg-bubble" : "self-start border-secondary bg-card")}>
            {!message.system && <span className="mb-0.5 block font-bold">{message.name}</span>}
            {message.text}
          </p>
        ))}
        <div ref={end} />
      </div>
      <Link to="/mis-viajes/$tripId" params={{ tripId: trip.id }} className={cn(pgButton({ variant: "ghost", size: "sm" }), "mt-4")}>Ver el viaje</Link>
    </AppScreen>
  );
}

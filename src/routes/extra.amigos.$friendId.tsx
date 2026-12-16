import { useEffect, useRef, useState } from "react";
import { createFileRoute, useRouter } from "@tanstack/react-router";
import { BottomNav } from "@/components/app/BottomNav";
import { Icon } from "@/components/app/Icon";
import { friends } from "@/lib/data";
import { photo } from "@/lib/photos";
import { pageHead } from "@/lib/seo";
import { actions, useAppState, type FriendChatMessage } from "@/lib/store";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/extra/amigos/$friendId")({
  head: () => pageHead("Chat con amigos", "Habla con otros viajeros y organizad planes juntos."),
  component: FriendChat,
});

type Msg = FriendChatMessage;

const replies = [
  "¡Genial! ¿Qué días te vienen mejor?",
  "Me parece perfecto. Podemos quedar en la entrada principal 😊",
  "¡Qué ganas! Te paso mi plan del día por aquí.",
];

function FriendChat() {
  const { friendId } = Route.useParams();
  const router = useRouter();
  const friend = friends.find((f) => f.id === friendId) ?? friends[0]!;
  const state = useAppState();
  const isFriend = state.friends.includes(friend.id);
  const saved = state.friendChats[friend.id] ?? [];
  // El saludo solo lo envía alguien que ya es tu amig@; con gente nueva la conversación empieza vacía.
  const msgs: Msg[] = isFriend ? [
    { from: "amigo", text: `¡Hola! Estaba pensando en organizar un viaje pronto para desconectar un poco. ¿Te animas? Dime si te apetece la idea y miramos fechas y destinos que nos vengan bien a los dos.`, at: "" },
    ...saved,
  ] : saved;
  const [typing, setTyping] = useState(false);
  const [text, setText] = useState("");
  const end = useRef<HTMLDivElement>(null);
  // Con llaves: en navegadores nuevos scrollIntoView devuelve una promesa y un efecto no puede devolverla.
  useEffect(() => { end.current?.scrollIntoView({ block: "end" }); }, [msgs.length, typing]);

  function send() {
    const value = text.trim();
    if (!value) return;
    const replyIndex = msgs.length % replies.length;
    actions.appendFriendMessage(friend.id, { from: "yo", text: value, at: new Date().toISOString() });
    setText("");
    setTyping(true);
    window.setTimeout(() => {
      actions.appendFriendMessage(friend.id, { from: "amigo", text: replies[replyIndex]!, at: new Date().toISOString() });
      setTyping(false);
    }, 1100);
  }

  return (
    <div className="flex min-h-[inherit] flex-1 flex-col">
      <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-primary-250 bg-background/95 px-3 pb-2 pt-[max(1rem,env(safe-area-inset-top))] backdrop-blur">
        <button type="button" onClick={() => (router.history.canGoBack() ? router.history.back() : router.navigate({ to: "/extra/amigos" }))} aria-label="Volver" className="flex h-10 w-10 items-center justify-center rounded-full text-accent hover:bg-muted">
          <Icon name="arrow_back" size={26} />
        </button>
        <img src={photo(friend.avatar)} alt="" className="h-9 w-9 rounded-full bg-chip object-cover" />
        <h1 className="flex-1 text-title-16 font-bold">{friend.name}</h1>
        <button
          type="button"
          aria-pressed={isFriend}
          aria-label={isFriend ? `Quitar a ${friend.name} de mis amig@s` : `Añadir a ${friend.name} a mis amig@s`}
          onClick={() => { actions.toggleFriend(friend.id); toast(isFriend ? `${friend.name} ya no está en tus amig@s.` : `${friend.name} ya es tu amig@. Lo verás en Mensajes.`); }}
          className="flex h-10 w-10 items-center justify-center rounded-full text-primary-950 hover:bg-muted"
        >
          <Icon name={isFriend ? "person_remove" : "person_add"} />
        </button>
      </header>
      <main className="flex flex-1 flex-col gap-3 px-5 py-4">
        {msgs.length === 0 && <p className="self-center rounded-xl bg-muted px-4 py-3 text-center text-xs text-muted-foreground">Todavía no habéis hablado. Preséntate y cuéntale tu plan, o añade a {friend.name} a tus amig@s con el botón de arriba.</p>}
        {msgs.map((m, i) => (
          <p key={`${m.at}-${i}`} className={cn("max-w-[78%] rounded-xl border px-3 py-2 text-xs", m.from === "amigo" ? "self-start border-secondary bg-card" : "self-end border-accent bg-bubble")}>
            {m.text}
          </p>
        ))}
        {typing && <p className="self-start rounded-xl border border-secondary bg-card px-3 py-2 text-xs" aria-label={`${friend.name} está escribiendo`}>···</p>}
        <div ref={end} />
      </main>
      <form className="sticky bottom-[5rem] flex gap-2 bg-background px-5 py-3" onSubmit={(e) => { e.preventDefault(); send(); }}>
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Escribe un mensaje…" aria-label="Escribe un mensaje" className="pg-input flex-1 rounded-full" />
        <button type="submit" aria-label="Enviar" className="flex h-10 w-10 items-center justify-center rounded-full bg-accent text-accent-foreground"><Icon name="send" /></button>
      </form>
      <BottomNav />
    </div>
  );
}

import { createFileRoute, Link } from "@tanstack/react-router";
import { AppScreen } from "@/components/app/AppScreen";
import { Icon } from "@/components/app/Icon";
import { pgButton } from "@/components/app/ui";
import { friends } from "@/lib/data";
import { photo } from "@/lib/photos";
import { pageHead } from "@/lib/seo";
import { getLocale } from "@/lib/i18n";
import { todayIso, useAppState } from "@/lib/store";

export const Route = createFileRoute("/mensajes")({
  head: () => pageHead("Mensajes", "Tus conversaciones con otros viajeros."),
  component: Mensajes,
});

function messageTime(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return todayIso(date) === todayIso()
    ? new Intl.DateTimeFormat(getLocale(), { hour: "2-digit", minute: "2-digit" }).format(date)
    : new Intl.DateTimeFormat(getLocale(), { day: "numeric", month: "short" }).format(date);
}

function Mensajes() {
  // Solo salen las personas que has añadido como amig@s: una cuenta nueva no tiene ninguna.
  const state = useAppState();
  const mine = state.friends;
  const list = friends.filter((f) => mine.includes(f.id));
  const groupTrips = state.trips.filter((trip) => trip.group);
  return (
    <AppScreen title="Mensajes" back={false}>
      <ul className="flex flex-col divide-y divide-primary-250">
        {groupTrips.map((trip) => {
          const last = state.groupChats[trip.id]?.at(-1);
          const time = last ? messageTime(last.at) : "";
          const text = last?.text ?? "El grupo todavía no ha hablado. ¡Saluda!";
          return (
            <li key={trip.id}>
              <Link to="/mensajes/$tripId" params={{ tripId: trip.id }} className="flex items-center gap-3 py-3">
                <img src={photo(trip.image)} alt="" loading="lazy" className="h-12 w-12 shrink-0 rounded-full bg-chip object-cover" />
                <span className="min-w-0 flex-1">
                  <span className="flex items-center justify-between gap-2">
                    <span className="truncate text-title-16 font-bold text-primary-950">Grupo · {trip.city}</span>
                    <span className="shrink-0 text-caption-10 text-muted-foreground">{time}</span>
                  </span>
                  <span className="block truncate text-xs text-muted-foreground">{text}</span>
                </span>
              </Link>
            </li>
          );
        })}
        {list.map((f) => {
          const last = state.friendChats[f.id]?.at(-1);
          const time = last ? messageTime(last.at) : "";
          const text = last?.text ?? "Todavía no habéis hablado. ¡Preséntate!";
          return (
            <li key={f.id}>
              <Link to="/extra/amigos/$friendId" params={{ friendId: f.id }} className="flex items-center gap-3 py-3">
                <img src={photo(f.avatar)} alt="" loading="lazy" className="h-12 w-12 shrink-0 rounded-full bg-chip object-cover" />
                <span className="min-w-0 flex-1">
                  <span className="flex items-center justify-between">
                    <span className="text-title-16 font-bold text-primary-950">{f.name}</span>
                    <span className="text-caption-10 text-muted-foreground">{time}</span>
                  </span>
                  <span className="block truncate text-xs text-muted-foreground">{text}</span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
      {list.length === 0 && groupTrips.length === 0 && (
        <p className="rounded-xl bg-muted p-6 text-center text-body-14 text-muted-foreground">Aún no tienes amig@s. Busca a gente que viaja a tu destino, añádela y podréis hablar por aquí.</p>
      )}
      <div className="mt-4 flex justify-center">
        <Link to="/extra/amigos" className={pgButton({ size: "sm" })}><Icon name="add" size={18} /> Buscar amigo</Link>
      </div>
    </AppScreen>
  );
}

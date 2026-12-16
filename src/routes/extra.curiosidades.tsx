import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { AppScreen } from "@/components/app/AppScreen";
import { Icon } from "@/components/app/Icon";
import { SearchBar } from "@/components/app/ui";
import { destinations } from "@/lib/data";
import { destinationInfo, destinationMoney, findDestination, plugText } from "@/lib/destinationInfo";
import { pageHead } from "@/lib/seo";
import { tripSearch, useTripFromSearch } from "@/lib/tripContext";

export const Route = createFileRoute("/extra/curiosidades")({
  validateSearch: tripSearch,
  head: () => pageHead("Curiosidades del país", "Enchufes, barrios, seguridad, palabras con gracia y costumbres de tu destino."),
  component: Curiosidades,
});

function Curiosidades() {
  const trip = useTripFromSearch();
  const search = Route.useSearch();
  const [q, setQ] = useState("");
  const typed = q.trim() || (trip ? [trip.city, trip.country].filter(Boolean).join(", ") : (search.destino ?? ""));
  const dest = findDestination(typed);
  const info = dest ? destinationInfo(dest.id) : null;
  const money = dest ? destinationMoney(dest.country) : null;

  return (
    <AppScreen title="Curiosidades del país">
      <p className="mb-3 text-xs text-muted-foreground">Lo que conviene saber antes de llegar: enchufes, barrios, seguridad, palabras con gracia y costumbres.</p>
      <SearchBar value={q} onChange={setQ} placeholder="Introduce destino" />
      {dest && info && money ? (
        <>
          <h2 className="mt-5 text-title-16 font-bold uppercase text-primary-950">{dest.city} · {dest.country}</h2>
          <div className="pg-card mt-2 flex flex-col gap-3 p-4 text-body-14">
            <p className="flex gap-2"><Icon name="bolt" className="text-primary" /> <span><strong>Enchufes:</strong> {plugText(info.plugs)}</span></p>
            <p className="flex gap-2"><Icon name="payments" className="text-primary" /> <span><strong>Moneda:</strong> {money.name}{money.change ? `. ${money.change}.` : ": no necesitas cambiar dinero."}</span></p>
            <p className="flex gap-2"><Icon name="warning" className="text-primary" /> <span><strong>Seguridad:</strong> {info.safety}</span></p>
          </div>
          {money.change && (
            <div className="mt-2 flex justify-center">
              <Link to="/extra/moneda" search={search} className="flex items-center text-xs font-semibold"><Icon name="chevron_right" size={18} /> Ver la guía de moneda</Link>
            </div>
          )}

          <section className="mt-5">
            <h3 className="mb-2 text-body-14 font-bold">Palabras con gracia:</h3>
            <ul className="flex flex-col gap-2">
              {info.words.map((w) => (
                <li key={w.word} className="rounded-2xl border border-secondary bg-card px-4 py-2 text-xs">
                  <strong>{w.word}</strong> → {w.meaning}
                </li>
              ))}
            </ul>
          </section>

          <section className="mt-5">
            <h3 className="mb-2 text-body-14 font-bold">¿Sabías que…?</h3>
            <ul className="flex flex-col gap-3">
              {info.facts.map((f) => (
                <li key={f} className="pg-card flex items-start gap-3 p-3 text-body-14">
                  <Icon name="auto_awesome" className="shrink-0 text-accent" /> <span>{f}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="mt-5">
            <h3 className="mb-2 text-body-14 font-bold">Barrios para situarte:</h3>
            <ul className="flex flex-col gap-3">
              {info.neighborhoods.map((n) => (
                <li key={n.name} className="pg-card flex items-center gap-3 p-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-chip text-primary"><Icon name="location_on" fill /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-body-14 font-bold">{n.name}</span>
                    <span className="block text-xs text-muted-foreground">{n.text}</span>
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </>
      ) : (
        <p className="mt-6 rounded-xl bg-muted p-6 text-center text-body-14 text-muted-foreground">
          Aún no tenemos curiosidades de ese destino. Prueba con {destinations.map((d) => d.city).join(", ")}.
        </p>
      )}
    </AppScreen>
  );
}

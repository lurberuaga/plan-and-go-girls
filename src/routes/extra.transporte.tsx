import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { AppScreen } from "@/components/app/AppScreen";
import { Icon } from "@/components/app/Icon";
import { SearchBar } from "@/components/app/ui";
import { TransitMap } from "@/components/app/TransitMap";
import { transportCities } from "@/lib/data";
import { norm, tripSearch, useTripFromSearch } from "@/lib/tripContext";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/extra/transporte")({
  validateSearch: tripSearch,
  head: () => pageHead("Guía de transporte público", "Cómo moverte en tu destino: tarjetas, horarios y mapa de metro y bus."),
  component: Guia,
});

/** Cómo llegar del aeropuerto al centro (tiempos y precios orientativos). */
const AIRPORT: Record<string, string> = {
  Londres: "desde Heathrow, Elizabeth Line a Paddington en 30 min (unas 13 £) o metro Piccadilly en 50 min (unas 6 £)",
  París: "desde Charles de Gaulle, RER B a Gare du Nord en 35 min (unos 12 €)",
  Roma: "desde Fiumicino, tren Leonardo Express a Termini en 32 min (14 €)",
  Madrid: "desde Barajas, metro línea 8 a Nuevos Ministerios en 20 min (unos 5 €) o autobús exprés a Atocha (5 €)",
  Lisboa: "metro desde el aeropuerto a Saldanha en unos 18 min (1,92 €)",
  Praga: "trolleybus 59 hasta Nádraží Veleslavín y metro A; unos 35 min al centro (50 CZK)",
  Dubrovnik: "shuttle oficial hasta Ploče y la estación de Gruž, coordinado con los vuelos (10 €)",
  Marrakech: "bus 19 al centro, cada 20 min de 6:00 a 21:30 (30 MAD)",
};

function Guia() {
  const trip = useTripFromSearch();
  const [q, setQ] = useState("");
  const city = useMemo(() => {
    const query = norm(q || trip?.city || "Londres");
    return Object.keys(transportCities).find((c) => norm(c).startsWith(query) || query.startsWith(norm(c)));
  }, [q, trip]);
  const info = city ? transportCities[city] : undefined;

  return (
    <AppScreen title="Guía de transporte">
      <p className="mb-3 text-xs text-muted-foreground">Todo lo que necesitas para moverte por tu destino. Precios y horarios orientativos: compruébalos con el operador antes de viajar.</p>
      <SearchBar value={q} onChange={setQ} placeholder="Introduce destino" />
      {info && city ? (
        <>
          <h2 className="mt-5 text-title-16 font-bold uppercase text-primary-950">{city}</h2>
          <div className="pg-card mt-2 flex flex-col gap-3 p-4 text-body-14">
            <p className="flex gap-2"><Icon name="credit_card" className="text-primary" /> <span><strong>Tarjeta de transporte:</strong> {info.card}.</span></p>
            <p className="flex gap-2"><Icon name="schedule" className="text-primary" /> <span><strong>Horario:</strong> {info.hours}.</span></p>
            {AIRPORT[city] && <p className="flex gap-2"><Icon name="flight_land" className="text-primary" /> <span><strong>Del aeropuerto al centro:</strong> {AIRPORT[city]}.</span></p>}
          </div>
          {info.center && info.lines && (
            <section className="pg-card mt-3 p-3">
              <h3 className="mb-2 text-body-14 font-bold">Ruta de metro y autobús</h3>
              <TransitMap center={info.center} lines={info.lines} />
              <ul className="mt-2 flex flex-wrap gap-2">
                {info.lines.map((l) => (
                  <li key={l.name} className="flex items-center gap-1 text-xs font-semibold">
                    <span className="h-2.5 w-5 rounded-full" style={{ background: l.color }} aria-hidden /> {l.name}
                  </li>
                ))}
              </ul>
            </section>
          )}
          <ul className="mt-4 flex flex-col gap-3">
            {info.options.map((o) => (
              <li key={o.name} className="pg-card flex items-center gap-3 p-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-chip text-primary"><Icon name={o.icon} fill /></span>
                <span className="min-w-0 flex-1">
                  <span className="block text-body-14 font-bold">{o.name}</span>
                  <span className="block text-xs text-muted-foreground">{o.text}</span>
                </span>
                <span className="shrink-0 text-xs font-bold text-primary">{o.price}</span>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p className="mt-6 rounded-xl bg-muted p-6 text-center text-body-14 text-muted-foreground">
          Aún no tenemos guía para ese destino. Prueba con {Object.keys(transportCities).join(", ")}.
        </p>
      )}
    </AppScreen>
  );
}

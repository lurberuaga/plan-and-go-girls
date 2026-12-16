import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { AppScreen } from "@/components/app/AppScreen";
import { Icon } from "@/components/app/Icon";
import { SearchBar } from "@/components/app/ui";
import { currencyFor, currencySummary, formatAmount, fromEuros, usesEuro } from "@/lib/currency";
import { getEuroRate } from "@/lib/currency.functions";
import { findDestination } from "@/lib/destinationInfo";
import { pageHead } from "@/lib/seo";
import { tripSearch, useTripFromSearch } from "@/lib/tripContext";

export const Route = createFileRoute("/extra/moneda")({
  validateSearch: tripSearch,
  head: () => pageHead("Guía de moneda", "Qué moneda se usa en tu destino, a cuánto está el cambio y dónde conseguirla."),
  component: Moneda,
});

const EXAMPLES = ["Reino Unido", "Chequia", "Marruecos", "Estados Unidos", "Japón"];

function Moneda() {
  const trip = useTripFromSearch();
  const search = Route.useSearch();
  const [q, setQ] = useState("");
  const [euros, setEuros] = useState("50");
  const typed = q.trim() || (trip ? [trip.city, trip.country].filter(Boolean).join(", ") : (search.destino ?? ""));
  // Se puede buscar por país o por una ciudad conocida ("Londres" → Reino Unido).
  const place = currencyFor(typed) || usesEuro(typed) ? typed : (findDestination(typed)?.country ?? typed);
  const currency = currencyFor(place);
  const code = currency?.code ?? "";

  const fetchRate = useServerFn(getEuroRate);
  const live = useQuery({ queryKey: ["cambio", code], queryFn: () => fetchRate({ data: { code } }), enabled: !!code, staleTime: 60 * 60 * 1000, retry: false });
  const rate = live.data?.rate ?? currency?.perEuro ?? 1;
  const summary = currency ? currencySummary(currency, rate) : null;
  const amount = Number(euros.replace(",", "."));

  return (
    <AppScreen title="Guía de moneda">
      <p className="mb-3 text-xs text-muted-foreground">Cómo se llama la moneda de tu destino, a cuánto está el cambio y dónde conseguirla sin pagar de más.</p>
      <SearchBar value={q} onChange={setQ} placeholder="Introduce país" />
      {currency && summary ? (
        <>
          <h2 className="mt-5 text-title-16 font-bold uppercase text-primary-950">{place}</h2>
          <div className="pg-card mt-2 flex flex-col gap-3 p-4 text-body-14">
            <p className="flex gap-2"><Icon name="payments" className="text-primary" /> <span><strong>Moneda:</strong> {summary.name}, símbolo {currency.symbol}.</span></p>
            <p className="flex gap-2"><Icon name="swap_horiz" className="text-primary" /> <span><strong>Cambio:</strong> {summary.change} · {summary.example}.</span></p>
            <p className="text-xs text-muted-foreground">
              {live.data ? `Cambio oficial del Banco Central Europeo del ${live.data.date.split("-").toReversed().join("/")}. Tu banco o la casa de cambio pueden aplicar comisión.` : live.isLoading ? "Consultando el cambio de hoy…" : "Cambio orientativo: compruébalo antes de viajar."}
            </p>
          </div>
          <section className="pg-card mt-3 p-4">
            <h3 className="mb-2 text-body-14 font-bold">¿Cuánto es?</h3>
            <label className="flex items-center gap-2 text-body-14">
              <input value={euros} onChange={(e) => setEuros(e.target.value)} inputMode="decimal" aria-label="Cantidad en euros" className="pg-input w-24 py-1 text-center" />
              <span>€ son</span>
              <strong className="text-primary">{Number.isFinite(amount) && amount >= 0 ? formatAmount(fromEuros(amount, currency, rate), currency) : "—"}</strong>
            </label>
          </section>
          <section className="pg-card mt-3 p-4">
            <h3 className="mb-2 flex items-center gap-2 text-body-14 font-bold"><Icon name="location_on" className="text-primary" /> Dónde conseguirla</h3>
            <p className="text-body-14">{currency.where}</p>
          </section>
        </>
      ) : usesEuro(place) ? (
        <div className="pg-card mt-5 flex gap-2 p-4 text-body-14">
          <Icon name="euro" className="text-primary" />
          <span><strong>{place}:</strong> se paga en euros, así que no necesitas cambiar dinero. Lleva una tarjeta y algo de efectivo para sitios pequeños.</span>
        </div>
      ) : (
        <p className="mt-6 rounded-xl bg-muted p-6 text-center text-body-14 text-muted-foreground">
          {typed ? "Aún no tenemos la moneda de ese país." : "Escribe un país para ver su moneda."} Prueba con {EXAMPLES.join(", ")}.
        </p>
      )}
    </AppScreen>
  );
}

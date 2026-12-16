import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { AppScreen } from "@/components/app/AppScreen";
import { Icon } from "@/components/app/Icon";
import { SearchBar } from "@/components/app/ui";
import { languages } from "@/lib/data";
import { speak, stopSpeaking } from "@/lib/speech";
import { pageHead } from "@/lib/seo";
import { tripSearch, useTripFromSearch } from "@/lib/tripContext";
import { languageForCountry } from "@/lib/languages";
import { findDestination } from "@/lib/destinationInfo";

export const Route = createFileRoute("/extra/idiomas")({
  validateSearch: tripSearch,
  head: () => pageHead("Guía de idiomas", "Frases útiles, avisos y carteles para entenderte en cualquier país."),
  component: Idiomas,
});

const names = Object.keys(languages);

function Idiomas() {
  const trip = useTripFromSearch();
  const search = Route.useSearch();
  // Dentro de un viaje sale ya el idioma de su país; se puede cambiar con el selector.
  const country = trip ? trip.country || (findDestination(trip.city)?.country ?? "") : (findDestination(search.destino ?? "")?.country ?? search.destino ?? "");
  const [chosen, setLang] = useState<string | null>(null);
  const lang = chosen ?? languageForCountry(country) ?? names[0]!;
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const [said, setSaid] = useState<string | null>(null);
  const data = languages[lang]!;
  const query = q.trim().toLowerCase();
  // Al salir de la pantalla se corta la frase que esté sonando.
  useEffect(() => {
    return () => stopSpeaking();
  }, []);

  return (
    <AppScreen title="Guía de idiomas">
      <label className="pg-input relative">
        <span aria-hidden>{data.flag}</span>
        <select
          aria-label="Seleccionar idioma"
          value={lang}
          onChange={(e) => { setLang(e.target.value); setSaid(null); stopSpeaking(); }}
          className="w-full appearance-none bg-transparent text-center font-semibold focus:outline-hidden"
        >
          {names.map((n) => <option key={n} value={n}>{n}</option>)}
        </select>
        <Icon name="keyboard_arrow_down" className="pointer-events-none text-primary" />
      </label>
      <div className="mt-3"><SearchBar value={q} onChange={setQ} placeholder="Busca una palabra…" /></div>

      {data.groups.map((g) => {
        const phrases = g.phrases.filter((p) => !query || `${p.es} ${p.tr}`.toLowerCase().includes(query));
        if (phrases.length === 0) return null;
        const shown = open[g.title] || query ? phrases : phrases.slice(0, 3);
        return (
          <section key={g.title} className="mt-5">
            <h2 className="mb-2 text-body-14 font-bold">{g.title === "Frases útiles" ? "Frases útiles imprescindibles:" : g.title === "Carteles" ? "Carteles y señales comunes:" : `${g.title}:`}</h2>
            <ul className="flex flex-col gap-2">
              {shown.map((p) => {
                const key = `${g.title}-${p.es}`;
                return (
                  <li key={key}>
                    <button
                      type="button"
                      onClick={() => {
                        // Al abrir una frase se escucha en su idioma; al cerrarla se calla.
                        if (said === key) { setSaid(null); stopSpeaking(); }
                        else { setSaid(key); speak(p.tr, lang); }
                      }}
                      className="w-full rounded-full border border-secondary bg-card px-4 py-1.5 text-center text-xs transition hover:bg-primary-050"
                    >
                      {p.es} → <strong>{p.tr}</strong>
                      {said === key && (
                        <span className="mt-0.5 flex items-center justify-center gap-1 text-caption-10 font-semibold text-accent">
                          <Icon name="volume_up" size={14} /> Se dice: «{p.say}»
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
            {!query && phrases.length > 3 && (
              <button type="button" onClick={() => setOpen((o) => ({ ...o, [g.title]: !o[g.title] }))} className="mt-1 flex items-center text-xs font-semibold">
                <Icon name="chevron_right" size={18} /> {open[g.title] ? "Ver menos" : "Ver más"}
              </button>
            )}
          </section>
        );
      })}

    </AppScreen>
  );
}

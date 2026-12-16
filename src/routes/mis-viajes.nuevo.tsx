import { newId } from "@/lib/ids";
import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { AppScreen } from "@/components/app/AppScreen";
import { Icon } from "@/components/app/Icon";
import { Chip, Field, PgButton } from "@/components/app/ui";
import { activities, destinations, friends, restaurants } from "@/lib/data";
import type { IconName } from "@/lib/icons";
import { photo, photoForPlace } from "@/lib/photos";
import { actions, formatRange, useAppState, type Trip, type TripWho } from "@/lib/store";
import { buildItinerary, tripLength } from "@/lib/itinerary";
import { norm, toTripInterests, TRIP_INTERESTS } from "@/lib/tripContext";
import { pageHead } from "@/lib/seo";
import { cn } from "@/lib/utils";

type NewTripSearch = { ciudad?: string; pais?: string; ida?: string; vuelta?: string; guardar?: string; personas?: string; quien?: string; intereses?: string };
const str = (v: unknown) => (typeof v === "string" && v ? v : undefined);

export const Route = createFileRoute("/mis-viajes/nuevo")({
  validateSearch: (s: Record<string, unknown>): NewTripSearch => {
    const out: NewTripSearch = {};
    for (const k of ["ciudad", "pais", "ida", "vuelta", "guardar", "personas", "quien", "intereses"] as const) { const v = str(s[k]); if (v) out[k] = v; }
    return out;
  },
  head: () => pageHead("Crear viaje", "Crea un viaje paso a paso: destino, fechas, con quién viajas, presupuesto e intereses."),
  component: NuevoViaje,
});

const STEPS = ["Destino", "Fechas", "Quién viaja", "Presupuesto", "Intereses", "Resumen"];
const who: { id: TripWho; label: string; icon: IconName }[] = [
  { id: "solo", label: "Solo/a", icon: "person" },
  { id: "pareja", label: "En pareja", icon: "favorite" },
  { id: "familia", label: "En familia", icon: "family_restroom" },
  { id: "grupo", label: "En grupo", icon: "groups" },
];
const budgets: { id: string; text: string }[] = [
  { id: "Bajo", text: "Hostales, transporte público y planes gratis" },
  { id: "Medio", text: "Hoteles de 3-4★ y alguna cena especial" },
  { id: "Alto", text: "Hoteles de lujo y experiencias exclusivas" },
];

function NuevoViaje() {
  const s = Route.useSearch();
  const [step, setStep] = useState(0);
  const [city, setCity] = useState(s.ciudad ?? "");
  const [country, setCountry] = useState(s.pais ?? "");
  const [start, setStart] = useState(s.ida ?? "");
  const [end, setEnd] = useState(s.vuelta ?? "");
  // Si se viene de una experiencia, un destino o un viaje organizado, sus detalles ya salen puestos en cada paso.
  const givenPeople = Math.min(50, Math.max(0, Math.round(Number(s.personas) || 0)));
  const givenMode = who.find((w) => w.id === s.quien)?.id;
  const [mode, setMode] = useState<TripWho>(givenMode ?? (givenPeople === 1 ? "solo" : givenPeople > 2 ? "grupo" : "pareja"));
  const [people, setPeople] = useState(givenPeople > 2 ? givenPeople : 4);
  const [invited, setInvited] = useState<string[]>([]);
  const [budget, setBudget] = useState("Medio");
  const [interests, setInterests] = useState<string[]>(() => toTripInterests((s.intereses ?? "").split(",").map((x) => x.trim())));
  const [error, setError] = useState("");
  const [friendQ, setFriendQ] = useState("");
  const navigate = useNavigate();
  const app = useAppState();
  const me = app.user;
  const myFriends = friends.filter((f) => (app.friends ?? []).includes(f.id));
  // Lo que se quería añadir antes de tener viaje (una oferta, planes recomendados…) se guarda al crearlo.
  const pending = s.guardar ? (app.pending ?? []) : [];
  const many = mode === "grupo" || mode === "familia";

  const suggestions = city.trim() && !destinations.some((d) => d.city === city)
    ? destinations.filter((d) => norm(`${d.city} ${d.country}`).includes(norm(city))).slice(0, 4)
    : [];
  const total = mode === "solo" ? 1 : mode === "pareja" ? 2 : mode === "familia" ? Math.max(2, people) : Math.max(3, people, invited.length + 1);

  function next() {
    if (step === 0) {
      if (!city.trim()) return setError("¿A dónde quieres ir? Escribe un destino.");
    }
    if (step === 1) {
      if (!start || !end) return setError("Elige la fecha de ida y la de vuelta.");
      if (end < start) return setError("La vuelta no puede ser antes de la ida.");
    }
    if (step === 4 && interests.length === 0) return setError("Elige al menos un interés para recomendarte planes.");
    setError("");
    setStep(step + 1);
  }

  const savedRow: [IconName, string][] = pending.length ? [["check_circle", `Ya guardado en el viaje: ${pending.map((p) => p.title).join(", ")}`]] : [];
  const summary: [IconName, string][] = [
    ["location_on", [city, country].filter(Boolean).join(", ")],
    ["calendar_month", formatRange(start, end)],
    ["group", `${total} ${total === 1 ? "persona" : "personas"}${mode === "grupo" ? ` · ${invited.length} invitad@s` : mode === "familia" ? " · en familia" : ""}`],
    ["payments", `Presupuesto ${budget.toLowerCase()}`],
    ["local_activity", interests.join(", ")],
    ...savedRow,
  ];

  function create() {
    const id = newId(norm(city).replace(/[^a-z0-9]+/g, "-"));
    const trip: Trip = {
      id, city: city.trim(), country: country.trim(), image: photoForPlace(`${city} ${country}`), start, end,
      people: total, budget, interests: interests.join(", "), status: "proximo", days: [], saved: [], checklist: [],
      group: mode === "grupo", completed: false, docs: [], who: mode,
      members: mode === "grupo"
        ? [{ id: "yo", name: me.name || me.username || "Tú", role: "organizador" }, ...myFriends.filter((f) => invited.includes(f.id)).map((f) => ({ id: f.id, name: f.name, role: "participante" as const }))]
        : [],
    };
    // Un viaje organizado ya trae su programa: los días quedan guardados y se pueden editar o rehacer con la IA.
    if (pending.some((p) => p.kind === "grupo")) trip.days = buildItinerary(trip, activities, restaurants);
    actions.addTrip(trip, pending.length > 0);
    toast.success("¡Viaje creado!");
    // Tras crearlo se abre directamente la pantalla del viaje, donde está todo para reservar.
    void navigate({ to: "/mis-viajes/$tripId", params: { tripId: id }, replace: true });
  }

  return (
    <AppScreen title="Crear viaje">
      <ol className="mb-4 grid grid-cols-6 gap-1" aria-label={`Paso ${step + 1} de ${STEPS.length}`}>
        {STEPS.map((l, i) => (
          <li key={l} className="flex flex-col items-center gap-1">
            <span className={cn("h-1.5 w-full rounded-full transition", i <= step ? "bg-accent" : "bg-primary-250")} />
            <span className={cn("text-caption-10", i === step ? "font-bold text-primary" : "text-muted-foreground")}>{l}</span>
          </li>
        ))}
      </ol>

      {step === 0 && (
        <div className="flex flex-col gap-3">
          <div className="relative">
            <Field label="Destino" name="city" icon="location_on" placeholder="Lisboa" value={city} onChange={(e) => setCity(e.target.value)} autoComplete="off" />
            {suggestions.length > 0 && (
              <ul className="pg-card absolute inset-x-0 top-full z-20 mt-1 p-1">
                {suggestions.map((d) => (
                  <li key={d.id}>
                    <button type="button" onClick={() => { setCity(d.city); setCountry(d.country); }} className="flex w-full items-center gap-2 rounded-lg p-2 text-left hover:bg-muted">
                      <img src={photo(d.image)} alt="" className="h-8 w-8 rounded-md object-cover" />
                      <span className="text-body-14 font-semibold">{d.city}</span><span className="text-xs text-muted-foreground">{d.country}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <Field label="País" name="country" placeholder="Portugal" value={country} onChange={(e) => setCountry(e.target.value)} />
        </div>
      )}

      {step === 1 && (
        <div className="flex flex-col gap-3">
          <p className="text-body-14">¿Cuándo vais a {city.trim()}?</p>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Ida" name="start" type="date" value={start} onChange={(e) => setStart(e.target.value)} />
            <Field label="Vuelta" name="end" type="date" value={end} min={start} onChange={(e) => setEnd(e.target.value)} />
          </div>
          {start && end && end >= start && <p className="text-xs font-semibold text-primary">{formatRange(start, end)} · {tripLength(start, end)} {tripLength(start, end) === 1 ? "día" : "días"}</p>}
        </div>
      )}

      {step === 2 && (
        <div className="flex flex-col gap-3">
          <div className="grid grid-cols-4 gap-2">
            {who.map((w) => (
              <button key={w.id} type="button" aria-pressed={mode === w.id} onClick={() => { setMode(w.id); if (w.id === "familia" && !interests.includes("Planes en familia")) setInterests([...interests, "Planes en familia"]); }}
                className={cn("flex flex-col items-center gap-1 rounded-xl border-2 py-3 text-xs font-bold", mode === w.id ? "border-accent bg-accent text-accent-foreground" : "border-secondary bg-card text-primary")}>
                <Icon name={w.icon} size={30} fill={mode === w.id} /> {w.label}
              </button>
            ))}
          </div>
          {many && (
            <Field label="¿Cuántas personas sois?" name="people" type="number" icon="group" min={mode === "familia" ? 2 : 3} value={people} onChange={(e) => setPeople(Math.max(mode === "familia" ? 2 : 3, Number(e.target.value) || 3))} />
          )}
          {mode === "familia" && <p className="text-xs text-muted-foreground">Contad a los peques también. Te enseñaremos primero los planes en familia.</p>}
          {mode === "grupo" && (
            <>
              <p className="pg-label">Invita a tus amig@s</p>
              {myFriends.length === 0 && <p className="rounded-xl bg-muted p-3 text-body-14 text-muted-foreground">Todavía no tienes amig@s añadidos. Añádelos desde Mensajes › Buscar amigo y podrás invitarles a tus viajes.</p>}
              {myFriends.length > 0 && <Field label="Buscar por nombre" name="friend" icon="person_search" placeholder="Nombre de tu amig@" value={friendQ} onChange={(e) => setFriendQ(e.target.value)} autoComplete="off" />}
              <p className="text-xs text-muted-foreground">Tú eres la organizadora; a quien invites entra como participante.</p>
              <ul className="flex flex-col gap-2">
                {myFriends.filter((f) => invited.includes(f.id) || norm(f.name).includes(norm(friendQ))).map((f) => {
                  const on = invited.includes(f.id);
                  return (
                    <li key={f.id} className="pg-card flex items-center gap-3 p-2">
                      <img src={photo(f.avatar)} alt="" loading="lazy" className="h-10 w-10 rounded-full bg-chip object-cover" />
                      <span className="flex-1 text-body-14 font-semibold">{f.name}<span className="block text-caption-10 font-normal text-muted-foreground">{f.from}</span></span>
                      <Chip active={on} onClick={() => setInvited(on ? invited.filter((x) => x !== f.id) : [...invited, f.id])}>{on ? "Invitad@" : "Invitar"}</Chip>
                    </li>
                  );
                })}
              </ul>
              <p className="text-xs text-muted-foreground">Al crear el viaje podréis hacer la encuesta de grupo para encontrar un itinerario común.</p>
            </>
          )}
        </div>
      )}

      {step === 3 && (
        <div className="flex flex-col gap-2">
          {budgets.map((b) => (
            <button key={b.id} type="button" aria-pressed={budget === b.id} onClick={() => setBudget(b.id)}
              className={cn("rounded-xl border-2 p-3 text-left", budget === b.id ? "border-accent bg-chip" : "border-secondary bg-card")}>
              <span className="block text-body-14 font-bold text-primary-950">{b.id}</span>
              <span className="block text-xs text-muted-foreground">{b.text}</span>
            </button>
          ))}
        </div>
      )}

      {step === 4 && (
        <div>
          <p className="mb-2 text-body-14">¿Qué os gusta hacer? Usaremos esto para filtrar las actividades.</p>
          <div className="flex flex-wrap gap-2">
            {TRIP_INTERESTS.map((i) => (
              <Chip key={i} active={interests.includes(i)} onClick={() => setInterests(interests.includes(i) ? interests.filter((x) => x !== i) : [...interests, i])}>{i}</Chip>
            ))}
          </div>
        </div>
      )}

      {step === 5 && (
        <ul className="divide-y divide-primary-250">
          {summary.map(([icon, text]) => (
            <li key={icon} className="flex items-center gap-3 py-2.5 text-body-14"><Icon name={icon} className="text-primary-950" /> {text}</li>
          ))}
        </ul>
      )}

      {error && <p role="alert" className="mt-3 text-xs font-semibold text-destructive">{error}</p>}
      <div className="mt-6 flex gap-2">
        {step > 0 && <PgButton variant="outline" onClick={() => { setError(""); setStep(step - 1); }}>Atrás</PgButton>}
        {step < STEPS.length - 1 ? (
          <PgButton block size="lg" onClick={next}>Siguiente</PgButton>
        ) : (
          <PgButton block size="lg" onClick={create}>Crear viaje</PgButton>
        )}
      </div>
    </AppScreen>
  );
}

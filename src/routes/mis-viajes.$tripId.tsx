import { newId } from "@/lib/ids";
import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { AppScreen } from "@/components/app/AppScreen";
import { Icon } from "@/components/app/Icon";
import { Field, PgButton, pgButton } from "@/components/app/ui";
import { ProgressBar } from "@/components/app/ProgressBar";
import { ItineraryMap } from "@/components/app/ItineraryMap";
import { TripClimate } from "@/components/app/TripClimate";
import { EmergencyPhones } from "@/components/app/EmergencyPhones";
import type { IconName } from "@/lib/icons";
import { actions, budgetLines, daysUntil, DOC_KINDS, formatRange, PROGRESS_STEPS, todayIso, tripPhase, tripProgress, tripSpent, useAppState, type ItemKind } from "@/lib/store";
import { pageHead } from "@/lib/seo";
import { useMoney } from "@/lib/useMoney";
import { notifyGroup } from "@/lib/groupChat";
import { itineraryText, reconcileDays } from "@/lib/itinerary";
import { photoForPlace } from "@/lib/photos";
import { cn } from "@/lib/utils";
import { dayConflicts, settleExpenses, tripReminders } from "@/lib/planning";
import { encodeSharedTrip } from "@/lib/share";

export const Route = createFileRoute("/mis-viajes/$tripId")({
  head: () => pageHead("Detalle del viaje", "Organiza tu viaje: transporte, alojamiento, actividades, restaurantes e itinerario."),
  component: TripPage,
});

type SectionTo = "/transporte" | "/hoteles" | "/actividades" | "/restaurantes" | "/extra/coches";
const sections: { title: string; kinds: ItemKind[]; empty: string; add: string; to: SectionTo; icon: IconName }[] = [
  { title: "Transporte", kinds: ["vuelo", "transporte"], empty: "Todavía no has reservado ningún transporte.", add: "Añadir transporte", to: "/transporte", icon: "flight_takeoff" },
  { title: "Alojamiento", kinds: ["hotel"], empty: "Todavía no has reservado ningún hotel.", add: "Añadir hotel", to: "/hoteles", icon: "apartment" },
  { title: "Actividades", kinds: ["actividad", "oferta", "plan", "grupo"], empty: "Todavía no has reservado ninguna actividad.", add: "Añadir actividad", to: "/actividades", icon: "local_activity" },
  { title: "Restaurantes", kinds: ["restaurante"], empty: "Todavía no has reservado ningún restaurante.", add: "Añadir restaurante", to: "/restaurantes", icon: "restaurant" },
  { title: "Alquilar coches", kinds: ["coche"], empty: "Todavía no has reservado ningún coche.", add: "Añadir coche", to: "/extra/coches", icon: "directions_car" },
];


function TripPage() {
  const { tripId } = Route.useParams();
  const navigate = useNavigate();
  const trip = useAppState().trips.find((t) => t.id === tripId);
  const [editing, setEditing] = useState(false);
  const [drafts, setDrafts] = useState<Record<number, string>>({});
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [celebrate, setCelebrate] = useState(false);
  const [edit, setEdit] = useState<{ city: string; country: string; start: string; end: string; people: number } | null>(null);
  const [editError, setEditError] = useState("");
  const [exp, setExp] = useState({ title: "", amount: "", paidBy: "" });
  const [doc, setDoc] = useState<{ kind: string; title: string; note: string }>({ kind: DOC_KINDS[0], title: "", note: "" });
  const trips = useAppState().trips;
  const showReminders = useAppState().settings.reminders;
  const moneyView = useMoney();
  if (!trip) {
    return (
      <AppScreen title="Mis viajes">
        <p className="rounded-xl bg-muted p-6 text-center text-body-14 text-muted-foreground">No encontramos este viaje.</p>
        <Link to="/mis-viajes" className={cn(pgButton({ block: true }), "mt-4")}>Ver mis viajes</Link>
      </AppScreen>
    );
  }
  const progress = tripProgress(trip);
  const left = daysUntil(trip.start, todayIso());
  const search = { viaje: trip.id };
  const spent = tripSpent(trip);
  const { money, code: currencyCode, live: liveRate } = moneyView;
  const amount = trip.budgetAmount ?? 0;
  const phase = tripPhase(trip, todayIso());
  const byCategory = budgetLines(trip);
  const docs = trip.docs ?? [];
  const members = trip.members ?? [];
  const reminders = tripReminders(trip, todayIso());
  const expenses = trip.expenses ?? [];
  const payers = members.length ? members.map((m) => m.name) : ["Yo"];
  const balances = settleExpenses(expenses, payers);

  function saveEdit() {
    if (!edit) return;
    if (!edit.city.trim()) return setEditError("Escribe el destino.");
    if (!edit.start || !edit.end) return setEditError("Elige la fecha de ida y la de vuelta.");
    if (edit.end < edit.start) return setEditError("La vuelta no puede ser antes de la ida.");
    const city = edit.city.trim();
    const country = edit.country.trim();
    actions.updateTrip(trip!.id, { city, country, image: photoForPlace(`${city} ${country}`), start: edit.start, end: edit.end, days: reconcileDays(trip!.days, edit.start, edit.end), people: Math.max(1, Math.round(edit.people)), status: edit.end < todayIso() ? "pasado" : "proximo" });
    setEdit(null); setEditError("");
    toast.success("Viaje actualizado");
  }
  function removeTrip() {
    const copy = trip!;
    const index = trips.findIndex((t) => t.id === copy.id);
    actions.deleteTrip(copy.id);
    toast("Viaje borrado", { duration: 8000, action: { label: "Deshacer", onClick: () => actions.restoreTrip(copy, index) } });
    void navigate({ to: "/mis-viajes", replace: true });
  }

  /** Enlace de solo lectura con la organización del viaje, para pasarlo al grupo. */
  async function copyOrganization() {
    const url = `${window.location.origin}/compartir?datos=${encodeURIComponent(encodeSharedTrip(trip!, { organization: true }))}`;
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Enlace copiado: envíaselo a tu grupo para que vean la organización");
    } catch {
      try { await navigator.share({ title: `Viaje a ${trip!.city}`, url }); }
      catch (error) { if (!(error instanceof DOMException && error.name === "AbortError")) toast.error("No se pudo copiar el enlace. Inténtalo de nuevo."); }
    }
  }

  async function share() {
    const text = itineraryText(trip!);
    const datos = encodeSharedTrip(trip!);
    const url = `${window.location.origin}/compartir?datos=${encodeURIComponent(datos)}`;
    try {
      if (navigator.share) await navigator.share({ title: `Viaje a ${trip!.city}`, text, url });
      else {
        await navigator.clipboard.writeText(url);
        toast.success("Enlace de solo lectura copiado");
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      toast.error("No se pudo compartir. Inténtalo de nuevo.");
    }
  }

  return (
    <AppScreen title="Mis viajes">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-title-24 font-bold uppercase text-primary-950">{trip.city}</h2>
          <p className="text-xs font-semibold text-primary">{formatRange(trip.start, trip.end)}</p>
          {phase !== "pasado" && (
            <p className="mt-1 flex items-center gap-1 text-xs font-bold text-accent"><Icon name="hourglass_top" size={16} /> {phase === "en_curso" ? "¡Estás de viaje!" : left === 0 ? "¡Es hoy!" : `Faltan ${left} ${left === 1 ? "día" : "días"}`}</p>
          )}
        </div>
        <div className="flex flex-col items-center gap-1 text-caption-10">
          <button type="button" role="switch" aria-checked={!!trip.group} aria-label="Viaje en grupo" onClick={() => actions.updateTrip(trip.id, { group: !trip.group })}
            className={cn("relative h-6 w-12 rounded-full transition", trip.group ? "bg-accent" : "bg-primary-250")}>
            <span className={cn("absolute top-0.5 h-5 w-5 rounded-full bg-card transition-all", trip.group ? "left-6.5" : "left-0.5")} />
          </button>
          Viaje en grupo
        </div>
      </div>

      {trip.group && (
        <PgButton block variant="outline" className="mt-3" onClick={copyOrganization}>
          <Icon name="content_copy" /> Copiar enlace de la organización
        </PgButton>
      )}

      <div className="mt-3"><ProgressBar value={progress} label={trip.completed ? "Organización completada" : `Organizado al ${progress}%`} /></div>
      <ul aria-label="Pasos de la organización" className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-caption-10 font-semibold">
        {PROGRESS_STEPS.map((p) => {
          const done = trip.completed || p.done(trip);
          return <li key={p.id} className={cn("flex items-center gap-0.5", done ? "text-primary" : "text-muted-foreground")}><Icon name={done ? "check_circle" : "schedule"} size={14} fill={done} /> {p.label}<span className="sr-only">{done ? " (hecho)" : " (pendiente)"}</span></li>;
        })}
      </ul>

      {showReminders && reminders.length > 0 && (
        <ul aria-label="Recordatorios" className="mt-2 flex flex-col gap-1 text-xs font-semibold text-accent">
          {reminders.map((r) => <li key={r} className="flex items-start gap-1"><Icon name="notifications" size={16} /> {r}</li>)}
        </ul>
      )}

      <section className="pg-card mt-3 p-3" aria-label="Presupuesto del viaje">
        <h3 className="flex items-center justify-between border-b border-primary-950 pb-1 text-body-14 font-bold text-primary">
          Presupuesto <span className="text-xs font-semibold text-muted-foreground">Nivel {trip.budget.toLowerCase()}</span>
        </h3>
        <div className="mt-2 flex items-end justify-between gap-3">
          <p className="text-xs">Gastado (aprox.)<span className={cn("block text-title-16 font-bold", amount > 0 && spent > amount ? "text-destructive" : "text-primary-950")}>{money(spent)}</span></p>
          <label className="text-xs">
            Mi presupuesto (€)
            <input type="number" min={0} inputMode="numeric" value={amount || ""} placeholder="Sin límite"
              onChange={(e) => { const v = Math.max(0, Math.round(Number(e.target.value) || 0)); actions.updateTrip(trip.id, { budgetAmount: v }); }}
              className="pg-input mt-1 block w-28 py-1 text-right text-xs" />
          </label>
        </div>
        {amount > 0 && (
          <div className="mt-2"><ProgressBar value={Math.min(100, Math.round((spent / amount) * 100))} label={spent > amount ? `Te has pasado ${money(spent - amount)}` : `Te quedan ${money(amount - spent)}`} /></div>
        )}
        {byCategory.length > 0 && (
          <ul className="mt-2 flex flex-col gap-0.5 text-xs" aria-label="Gasto por apartado">
            {byCategory.map((c) => (
              <li key={c.label}>
                <div className="flex justify-between"><span>{c.label}</span><span className="font-semibold">{money(c.amount)}</span></div>
                <ul className="text-caption-10 text-muted-foreground">
                  {c.items.map((i) => <li key={i.id} className="flex justify-between gap-2 pl-2"><span className="min-w-0 flex-1 truncate">{i.title}{i.formula && ` · ${i.formula}`}</span><span>{money(i.amount)}</span></li>)}
                </ul>
              </li>
            ))}
            <li className="flex justify-between border-t border-primary-250 pt-0.5 font-bold"><span>Total del viaje</span><span>{money(spent)}</span></li>
            {trip.people > 1 && <li className="flex justify-between font-bold"><span>Por persona ({trip.people})</span><span>{money(Math.round(spent / trip.people))}</span></li>}
          </ul>
        )}
        <p className="mt-1 text-caption-10 text-muted-foreground">Suma los precios orientativos de lo que has guardado.{currencyCode !== "EUR" && ` Convertido de euros a ${currencyCode} con el cambio ${liveRate ? "del día" : "orientativo"}.`}</p>
      </section>

      {trip.group && (
        <section className="pg-card mt-3 border-accent p-3">
          <h3 className="text-body-14 font-bold text-primary">Viaje en grupo</h3>
          <p className="text-xs text-muted-foreground">Haced la encuesta entre todos para un itinerario común o busca compañeros de viaje.</p>
          {members.length > 0 && (
            <ul className="mt-2 flex flex-col gap-1 text-xs" aria-label="Personas del viaje">
              {members.map((m) => <li key={m.id} className="flex justify-between"><span className="font-semibold">{m.name}</span><span className="text-muted-foreground">{m.role === "organizador" ? "Organiza" : "Participa"}</span></li>)}
            </ul>
          )}
          <h4 className="mt-3 text-xs font-bold">Gastos compartidos</h4>
          {expenses.length === 0 ? <p className="text-xs text-muted-foreground">Apunta lo que paga cada uno y te decimos cómo quedáis.</p> : (
            <>
              <ul className="mt-1 flex flex-col gap-1 text-xs" aria-label="Gastos">
                {expenses.map((e) => (
                  <li key={e.id} className="flex items-center gap-2">
                    <span className="flex-1">{e.title} · paga {e.paidBy}</span><span className="font-semibold">{e.amount} €</span>
                    <button type="button" aria-label={`Quitar gasto ${e.title}`} onClick={() => actions.updateTrip(trip.id, { expenses: expenses.filter((x) => x.id !== e.id) })} className="text-muted-foreground hover:text-destructive"><Icon name="close" size={16} /></button>
                  </li>
                ))}
              </ul>
              <ul className="mt-1 flex flex-col gap-0.5 border-t border-primary-250 pt-1 text-xs" aria-label="Cuentas del grupo">
                {balances.map((b) => <li key={b.name} className="flex justify-between"><span className="font-semibold">{b.name}</span><span>{b.balance > 0 ? `le deben ${b.balance} €` : b.balance < 0 ? `debe ${-b.balance} €` : "en paz"}</span></li>)}
              </ul>
            </>
          )}
          <form className="mt-2 flex flex-wrap items-end gap-2" aria-label="Añadir gasto" onSubmit={(e) => {
            e.preventDefault();
            const amount = Math.round(Number(exp.amount.replace(",", ".")) * 100) / 100;
            if (!exp.title.trim() || !Number.isFinite(amount) || !(amount > 0)) return;
            const paidBy = payers.includes(exp.paidBy) ? exp.paidBy : payers[0]!;
            actions.updateTrip(trip.id, { expenses: [...expenses, { id: newId("g"), title: exp.title.trim(), amount, paidBy }] });
            notifyGroup(trip.id, `Nuevo gasto: ${exp.title.trim()}, ${amount} € (paga ${paidBy}).`);
            setExp({ title: "", amount: "", paidBy: exp.paidBy });
          }}>
            <input aria-label="Concepto del gasto" placeholder="Cena, taxi…" maxLength={60} value={exp.title} onChange={(e) => setExp({ ...exp, title: e.target.value })} className="pg-input min-w-0 flex-1 py-1 text-xs" />
            <input aria-label="Importe en euros" placeholder="€" inputMode="decimal" value={exp.amount} onChange={(e) => setExp({ ...exp, amount: e.target.value })} className="pg-input w-16 py-1 text-right text-xs" />
            {payers.length > 1 && (
              <select aria-label="Quién paga" value={payers.includes(exp.paidBy) ? exp.paidBy : payers[0]} onChange={(e) => setExp({ ...exp, paidBy: e.target.value })} className="pg-input py-1 text-xs">
                {payers.map((p) => <option key={p}>{p}</option>)}
              </select>
            )}
            <button type="submit" aria-label="Añadir gasto" className="rounded-md bg-primary px-2 py-1 text-primary-foreground"><Icon name="add" size={18} /></button>
          </form>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <Link to="/extra/grupo/encuesta" search={search} className={pgButton({ size: "sm" })}><Icon name="groups" size={18} /> Encuesta</Link>
            <Link to="/extra/amigos" search={search} className={pgButton({ size: "sm", variant: "outline" })}><Icon name="person_search" size={18} /> Buscar amig@</Link>
            <Link to="/mis-viajes/$tripId/votaciones" params={{ tripId: trip.id }} className={pgButton({ size: "sm" })}><Icon name="task_alt" size={18} /> Votaciones</Link>
            <Link to="/mensajes/$tripId" params={{ tripId: trip.id }} className={pgButton({ size: "sm", variant: "outline" })}><Icon name="chat" size={18} /> Chat del grupo</Link>
          </div>
        </section>
      )}

      <div className="mt-3 flex flex-col gap-3">
        {sections.map((sec) => {
          const items = trip.saved.filter((s) => sec.kinds.includes(s.kind));
          return (
            <section key={sec.title} className="pg-card p-3">
              <h3 className="border-b border-primary-950 pb-1 text-body-14 font-bold text-primary">{sec.title}</h3>
              {items.length === 0 ? (
                <p className="mt-2 text-center text-xs">{sec.empty}</p>
              ) : (
                <ul className="mt-2 flex flex-col gap-2">
                  {items.map((s) => (
                    <li key={s.id} className="flex items-center gap-2 rounded-full border border-primary bg-chip px-4 py-2 text-xs">
                      <span className="flex-1"><strong>{s.title}</strong>{s.detail && <> · {s.detail}</>}</span>
                      <button type="button" aria-label={`Quitar ${s.title}`} onClick={() => { actions.removeItem(trip.id, s.id); toast("Quitado del viaje"); }} className="text-muted-foreground hover:text-destructive">
                        <Icon name="close" size={18} />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              <div className="mt-2 flex justify-center">
                <Link to={sec.to} search={search} className={pgButton({ size: "sm" })}><Icon name="add" size={18} /> {sec.add}</Link>
              </div>
            </section>
          );
        })}

        <section className="pg-card p-3">
          <h3 className="flex items-center justify-between border-b border-primary-950 pb-1 text-body-14 font-bold text-primary">
            Itinerario
            {trip.days.length > 0 && (
              <span className="flex gap-1">
                <button type="button" onClick={share} aria-label="Compartir itinerario" className="rounded-full p-1 hover:bg-muted"><Icon name="share" size={18} /></button>
                <button type="button" onClick={() => setEditing((v) => !v)} aria-label={editing ? "Terminar de editar" : "Editar itinerario"} className="rounded-full p-1 hover:bg-muted"><Icon name={editing ? "check" : "edit"} size={18} /></button>
              </span>
            )}
          </h3>
          {trip.days.length === 0 && <p className="mt-2 text-center text-xs">La IA te organizará una guía de viaje dividida por días según las opciones que hayas elegido, completando el resto del día con consejos y actividades gratuitas.</p>}
          <div className="mt-2 flex flex-col gap-2">
            {trip.days.map((d, di) => (
              <div key={d.title} className="rounded-xl border border-secondary p-2">
                <h4 className="text-xs font-bold">{d.title}</h4>
                {dayConflicts(d.items).length > 0 && <p role="alert" className="mt-1 flex items-start gap-1 text-caption-10 font-semibold text-destructive"><Icon name="warning" size={14} /> Hay planes a la misma hora: {dayConflicts(d.items).join(" / ")}</p>}
                <ul className="mt-1 flex flex-col gap-1 text-xs">
                  {d.items.map((it, ii) => (
                    <li key={`${ii}-${it}`} className="flex items-center gap-1">
                      <span className="flex-1">• {it}</span>
                      {editing && (
                        <>
                          <button type="button" aria-label="Subir" disabled={ii === 0} onClick={() => actions.editDay(trip.id, di, { type: "move", index: ii, dir: -1 })} className="disabled:opacity-30"><Icon name="arrow_upward" size={16} /></button>
                          <button type="button" aria-label="Bajar" disabled={ii === d.items.length - 1} onClick={() => actions.editDay(trip.id, di, { type: "move", index: ii, dir: 1 })} className="disabled:opacity-30"><Icon name="arrow_downward" size={16} /></button>
                          <button type="button" aria-label="Borrar" onClick={() => actions.editDay(trip.id, di, { type: "remove", index: ii })} className="text-destructive"><Icon name="close" size={16} /></button>
                        </>
                      )}
                    </li>
                  ))}
                </ul>
                {!editing && d.items.length > 0 && <ItineraryMap city={trip.city} country={trip.country} day={d.title} items={d.items} />}
                {editing && (
                  <form className="mt-1 flex gap-1" onSubmit={(e) => { e.preventDefault(); actions.editDay(trip.id, di, { type: "add", text: drafts[di] ?? "" }); setDrafts({ ...drafts, [di]: "" }); }}>
                    <input value={drafts[di] ?? ""} onChange={(e) => setDrafts({ ...drafts, [di]: e.target.value })} placeholder="Añadir plan…" aria-label={`Añadir plan al ${d.title}`} className="pg-input flex-1 py-1 text-xs" />
                    <button type="submit" aria-label="Añadir" className="rounded-md bg-primary px-2 text-primary-foreground"><Icon name="add" size={18} /></button>
                  </form>
                )}
              </div>
            ))}
          </div>
          <div className="mt-2 flex justify-center">
            <Link to="/ia" search={search} className={pgButton({ size: "sm", variant: "accent" })}><Icon name="auto_awesome" size={18} /> {trip.days.length ? "Rehacer itinerario con la IA" : "Crear itinerario con la IA"}</Link>
          </div>
        </section>

        <section className="pg-card p-3">
          <h3 className="border-b border-primary-950 pb-1 text-body-14 font-bold text-primary">Para llegar listo:</h3>
          {phase !== "pasado" && (
            <Link to="/mis-viajes/$tripId/preparar" params={{ tripId: trip.id }} className={cn(pgButton({ block: true }), "mt-2 rounded-md")}>¿Qué necesito llevar para este viaje?</Link>
          )}
          <p className="mt-3 text-xs font-bold">Guía idiomas:</p>
          <p className="text-xs">Si no sabes el idioma, consulta nuestra guía para descubrir las palabras básicas y entender los carteles.</p>
          <div className="mt-1 flex justify-center"><Link to="/extra/idiomas" search={search} className={pgButton({ size: "sm" })}><Icon name="add" size={18} /> Guía idiomas</Link></div>
          <p className="mt-3 text-xs font-bold">Guía de transporte:</p>
          <p className="text-xs">Para utilizar el transporte público y saber más sobre los abonos, consulta nuestra guía.</p>
          <div className="mt-1 flex justify-center"><Link to="/extra/transporte" search={search} className={pgButton({ size: "sm" })}><Icon name="add" size={18} /> Guía de transporte</Link></div>
          <p className="mt-3 text-xs font-bold">Guía de moneda:</p>
          <p className="text-xs">Descubre qué moneda se usa en tu destino, a cuánto está el cambio y dónde conseguirla.</p>
          <div className="mt-1 flex justify-center"><Link to="/extra/moneda" search={search} className={pgButton({ size: "sm" })}><Icon name="add" size={18} /> Guía de moneda</Link></div>
          <p className="mt-3 text-xs font-bold">Curiosidades del país:</p>
          <p className="text-xs">Enchufes, barrios, seguridad, palabras con gracia y costumbres para ir sobre aviso.</p>
          <div className="mt-1 flex justify-center"><Link to="/extra/curiosidades" search={search} className={pgButton({ size: "sm" })}><Icon name="add" size={18} /> Curiosidades del país</Link></div>
        </section>

        <section className="pg-card p-3" aria-label="Notas">
          <h3 className="border-b border-primary-950 pb-1 text-body-14 font-bold text-primary">Mis notas</h3>
          <textarea aria-label="Notas del viaje" rows={3} maxLength={1000} value={trip.notes ?? ""} onChange={(e) => actions.updateTrip(trip.id, { notes: e.target.value })} placeholder="Apunta ideas, direcciones o cosas que no quieres olvidar…" className="pg-input mt-2 w-full text-xs" />
        </section>

        <section className="pg-card p-3" aria-label="Documentos">
          <h3 className="border-b border-primary-950 pb-1 text-body-14 font-bold text-primary">Documentos</h3>
          {docs.length === 0 ? (
            <p className="mt-2 text-center text-xs">Guarda aquí reservas, billetes, el seguro y contactos de emergencia.</p>
          ) : (
            <ul className="mt-2 flex flex-col gap-2">
              {docs.map((d) => (
                <li key={d.id} className="flex items-center gap-2 rounded-full border border-primary bg-chip px-4 py-2 text-xs">
                  <span className="flex-1"><strong>{d.kind}: {d.title}</strong>{d.note && <> · {d.note}</>}</span>
                  <button type="button" aria-label={`Quitar ${d.title}`} onClick={() => { actions.removeDoc(trip.id, d.id); toast("Documento quitado"); }} className="text-muted-foreground hover:text-destructive"><Icon name="close" size={18} /></button>
                </li>
              ))}
            </ul>
          )}
          <form className="mt-3 flex flex-col gap-2" onSubmit={(e) => { e.preventDefault(); if (!doc.title.trim()) return; actions.addDoc(trip.id, doc); setDoc({ ...doc, title: "", note: "" }); toast.success("Documento guardado"); }}>
            <label className="text-xs">
              <span className="pg-label">Tipo</span>
              <select value={doc.kind} onChange={(e) => setDoc({ ...doc, kind: e.target.value })} className="pg-input w-full text-xs">
                {DOC_KINDS.map((k) => <option key={k}>{k}</option>)}
              </select>
            </label>
            <Field label="Nombre" name="doc-title" placeholder="Hotel, vuelo de ida, seguro…" maxLength={80} value={doc.title} onChange={(e) => setDoc({ ...doc, title: e.target.value })} />
            <Field label="Código o nota" name="doc-note" placeholder="Localizador, teléfono…" maxLength={200} value={doc.note} onChange={(e) => setDoc({ ...doc, note: e.target.value })} />
            <div className="flex justify-center"><PgButton type="submit" size="sm" disabled={!doc.title.trim()}><Icon name="add" size={18} /> Añadir documento</PgButton></div>
          </form>
        </section>

        <TripClimate city={trip.city} country={trip.country} start={trip.start} end={trip.end} />
        <EmergencyPhones country={trip.country} city={trip.city} />

        <PgButton block variant={trip.completed ? "outline" : "accent"} onClick={() => { actions.updateTrip(trip.id, { completed: !trip.completed }); if (!trip.completed) setCelebrate(true); }}>
          <Icon name="task_alt" /> {trip.completed ? "Seguir organizando" : "Marcar organización como completada"}
        </PgButton>
        {confirmDelete ? (
          <div role="alertdialog" aria-label="Confirmar borrado" className="rounded-xl border-2 border-destructive p-3 text-center">
            <p className="text-body-14 font-bold">¿Borrar el viaje a {trip.city}?</p>
            <p className="text-xs text-muted-foreground">Se perderá todo lo que has guardado.</p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <PgButton variant="outline" onClick={() => setConfirmDelete(false)}>Cancelar</PgButton>
              <PgButton onClick={removeTrip} className="bg-destructive">Borrar</PgButton>
            </div>
          </div>
        ) : (
          <>
            {edit ? (
              <form className="pg-card flex flex-col gap-2 p-3" aria-label="Editar viaje" onSubmit={(e) => { e.preventDefault(); saveEdit(); }}>
                <Field label="Destino" name="edit-city" icon="location_on" value={edit.city} onChange={(e) => setEdit({ ...edit, city: e.target.value })} />
                <Field label="País" name="edit-country" value={edit.country} onChange={(e) => setEdit({ ...edit, country: e.target.value })} />
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Ida" name="edit-start" type="date" value={edit.start} onChange={(e) => setEdit({ ...edit, start: e.target.value })} />
                  <Field label="Vuelta" name="edit-end" type="date" min={edit.start} value={edit.end} onChange={(e) => setEdit({ ...edit, end: e.target.value })} />
                </div>
                <Field label="Personas" name="edit-people" type="number" icon="group" min={1} value={edit.people} onChange={(e) => setEdit({ ...edit, people: Math.max(1, Number(e.target.value) || 1) })} />
                {editError && <p role="alert" className="text-xs font-semibold text-destructive">{editError}</p>}
                <div className="grid grid-cols-2 gap-2">
                  <PgButton type="button" variant="outline" onClick={() => { setEdit(null); setEditError(""); }}>Cancelar</PgButton>
                  <PgButton type="submit">Guardar</PgButton>
                </div>
              </form>
            ) : (
              <div className="flex justify-center gap-5">
                <button type="button" onClick={() => setEdit({ city: trip.city, country: trip.country, start: trip.start, end: trip.end, people: trip.people })} className="flex items-center gap-1 py-2 text-body-14 font-semibold text-primary"><Icon name="edit" size={20} /> Editar viaje</button>
                <button type="button" onClick={() => { const id = actions.duplicateTrip(trip.id); toast.success("Viaje duplicado"); void navigate({ to: "/mis-viajes/$tripId", params: { tripId: id }, replace: true }); }} className="flex items-center gap-1 py-2 text-body-14 font-semibold text-primary"><Icon name="content_copy" size={20} /> Duplicar</button>
              </div>
            )}
            <button type="button" onClick={() => setConfirmDelete(true)} className="flex items-center justify-center gap-1 py-2 text-body-14 font-semibold text-destructive"><Icon name="delete" size={20} /> Borrar viaje</button>
          </>
        )}
      </div>
      {celebrate && (
        <div role="dialog" aria-modal="true" aria-labelledby="done-title" className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-background px-8 text-center animate-in fade-in">
          <svg viewBox="0 0 120 120" className="h-36 w-36 animate-pop text-accent" aria-hidden>
            <circle cx="60" cy="60" r="52" fill="none" stroke="currentColor" strokeWidth="8" />
            <path d="M38 62 l15 15 l30 -32" fill="none" stroke="currentColor" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" className="animate-draw" />
          </svg>
          <h2 id="done-title" className="mt-8 text-title-24 font-bold text-primary-950">¡Organización completada!</h2>
          <p className="mt-2 text-body-14 text-muted-foreground">Tu viaje a <strong className="text-primary-950">{trip.city}</strong> está listo. ¡A disfrutar!</p>
          <PgButton block size="lg" className="mt-10" onClick={() => setCelebrate(false)}>Ver mi viaje</PgButton>
        </div>
      )}
    </AppScreen>
  );
}

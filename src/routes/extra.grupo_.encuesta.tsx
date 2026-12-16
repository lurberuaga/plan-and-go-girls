import { newId } from "@/lib/ids";
import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { AppScreen } from "@/components/app/AppScreen";
import { Icon } from "@/components/app/Icon";
import { Chip, Field, PgButton, SectionTitle } from "@/components/app/ui";
import { commonPlan, groupDestinations, groupPlanDates, hasAnswered, questionsFor, type Destination, type Member } from "@/lib/groupPlan";
import { photo, photoForPlace } from "@/lib/photos";
import { actions, formatRange, todayIso, useAppState } from "@/lib/store";
import { pageHead } from "@/lib/seo";
import { sameCity, tripSearch, useTripFromSearch } from "@/lib/tripContext";
import { tripDays } from "@/lib/itinerary";

export const Route = createFileRoute("/extra/grupo_/encuesta")({
  validateSearch: tripSearch,
  head: () => pageHead("Encuesta de grupo", "Que todo el grupo responda una encuesta y Plan & Go encuentra un itinerario común."),
  component: GroupSurvey,
});

function GroupSurvey() {
  const state = useAppState();
  const fromTrip = useTripFromSearch();
  const navigate = useNavigate();
  const [groupName, setGroupName] = useState(fromTrip?.groupSurvey?.name ?? (fromTrip ? `Grupo a ${fromTrip.city}` : "Escapada con amigos"));
  const [members, setMembers] = useState<Member[]>(() => {
    if (fromTrip?.groupSurvey) return fromTrip.groupSurvey.members;
    const existing = fromTrip?.members ?? [];
    return existing.length
      ? existing.map((m) => ({ id: m.id, name: m.name, answers: {} }))
      : [{ id: "yo", name: state.user.name || "Tú", answers: {} }];
  });
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState<Record<string, string[]>>({});
  const [newName, setNewName] = useState("");
  const [showPlan, setShowPlan] = useState(false);

  // Dentro de un viaje ya creado no se pregunta por el destino ni por los días: ya están decididos.
  const inTrip = !!fromTrip;
  const questions = questionsFor(inTrip);
  const answered = members.filter((m) => hasAnswered(m, inTrip)).length;
  const me = state.user.name || "Tú";
  const fixedDestination: Destination | null = fromTrip ? (() => {
    const known = groupDestinations.find((d) => sameCity(d.city, fromTrip.city));
    const savedSpots = fromTrip.saved.filter((s) => s.kind === "actividad" || s.kind === "restaurante" || s.kind === "oferta" || s.kind === "plan").map((s) => s.title);
    return {
      city: fromTrip.city,
      country: fromTrip.country,
      image: photoForPlace(`${fromTrip.city} ${fromTrip.country}`),
      type: known?.type ?? "Ciudad",
      budget: fromTrip.budget,
      interests: known?.interests ?? [],
      spots: [...new Set([...savedSpots, ...(known?.spots ?? ["Paseo por el centro", "Mercado local", "Mirador o parque", "Barrio principal", "Museo principal"])])],
    };
  })() : null;
  const plan = commonPlan(members, fixedDestination && fromTrip ? { destination: fixedDestination, dayCount: tripDays(fromTrip.start, fromTrip.end) } : undefined);

  function tripMembers(list: Member[]) {
    return list.map((m) => ({ id: m.id, name: m.id === "yo" ? me : m.name, role: m.id === "yo" ? ("organizador" as const) : ("participante" as const) }));
  }

  function persistMembers(next: Member[]) {
    setMembers(next);
    setShowPlan(false);
    if (fromTrip) actions.updateTrip(fromTrip.id, { group: true, who: "grupo", people: next.length, members: tripMembers(next), groupSurvey: { name: groupName, members: next } });
  }

  function startEditing(m: Member) {
    setEditing(m.id);
    setDraft(m.answers);
    setShowPlan(false);
  }

  function toggle(qid: string, option: string, multi?: boolean) {
    setDraft((d) => {
      const cur = d[qid] ?? [];
      const next = multi ? (cur.includes(option) ? cur.filter((o) => o !== option) : [...cur, option]) : [option];
      return { ...d, [qid]: next };
    });
  }

  function saveAnswers() {
    persistMembers(members.map((m) => (m.id === editing ? { ...m, answers: draft } : m)));
    setEditing(null);
  }

  function createTrip() {
    if (!plan) return;
    const dates = fromTrip
      ? { start: fromTrip.start, end: fromTrip.end }
      : groupPlanDates(plan.picks.find((p) => p.id === "mes")?.option ?? "Enero", plan.days.length, todayIso());
    const id = fromTrip?.id ?? newId("grupo");
    if (fromTrip) {
      actions.updateTrip(fromTrip.id, { days: plan.days, group: true, who: "grupo", people: members.length, members: tripMembers(members), groupSurvey: { name: groupName, members } });
      toast.success("Itinerario guardado en tu viaje");
    } else {
      actions.addTrip({
        id,
        city: plan.destination.city,
        country: `${plan.destination.country} · ${groupName}`,
        image: plan.destination.image,
        ...dates,
        people: members.length,
        budget: plan.picks.find((p) => p.id === "presupuesto")?.option ?? "Medio",
        interests: plan.interests.join(", "),
        status: "proximo",
        days: plan.days,
        saved: [],
        checklist: [],
        group: true,
        who: "grupo",
        members: tripMembers(members),
        groupSurvey: { name: groupName, members },
      });
      toast.success("Viaje en grupo creado");
    }
    void navigate({ to: "/mis-viajes/$tripId", params: { tripId: id }, replace: !fromTrip });
  }

  const editingMember = members.find((m) => m.id === editing);

  if (editingMember) {
    const complete = questions.every((q) => (draft[q.id] ?? []).length > 0);
    return (
      <AppScreen title="Encuesta de grupo">
        <p className="text-center text-body-14 font-semibold text-secondary">
          Respuestas de {editingMember.id === "yo" ? me : editingMember.name}
        </p>
        {fromTrip && <p className="mt-1 text-center text-xs text-muted-foreground">{fromTrip.city} · {formatRange(fromTrip.start, fromTrip.end)}</p>}
        {questions.map((q, i) => (
          <section key={q.id} className="pg-card mt-3 p-4">
            <h2 className="text-body-14 font-bold text-primary-950">
              {i + 1}. {q.label}
            </h2>
            {q.multi && <p className="text-caption-10 text-muted-foreground">Puedes elegir varias</p>}
            <div className="mt-2 flex flex-wrap gap-2">
              {q.options.map((o) => (
                <Chip key={o} active={(draft[q.id] ?? []).includes(o)} onClick={() => toggle(q.id, o, q.multi)}>
                  {o}
                </Chip>
              ))}
            </div>
          </section>
        ))}
        <div className="mt-5 flex gap-3">
          <PgButton variant="outline" className="flex-1" onClick={() => setEditing(null)}>
            Cancelar
          </PgButton>
          <PgButton className="flex-[2]" disabled={!complete} onClick={saveAnswers}>
            <Icon name="check" /> Guardar respuestas
          </PgButton>
        </div>
      </AppScreen>
    );
  }

  return (
    <AppScreen title="Encuesta de grupo">
      <p className="text-center text-body-14 font-semibold text-secondary">Que todo el grupo responda y os proponemos un plan común</p>
      {fromTrip && <p className="mt-1 text-center text-xs text-muted-foreground">Para vuestro viaje a {fromTrip.city} · {formatRange(fromTrip.start, fromTrip.end)}</p>}

      <section className="pg-card mt-4 flex flex-col gap-3 p-4">
        <Field label="Nombre del grupo" name="group" icon="groups" value={groupName} onChange={(e) => {
          const name = e.target.value;
          setGroupName(name);
          if (fromTrip) actions.updateTrip(fromTrip.id, { groupSurvey: { name, members } });
        }} />
        <div>
          <div className="flex items-center justify-between text-xs font-semibold">
            <span>Han respondido</span>
            <span>
              {answered} de {members.length}
            </span>
          </div>
          <div className="mt-1 h-2 overflow-hidden rounded-full bg-primary-150">
            <div className="h-full rounded-full bg-accent transition-all" style={{ width: `${(answered / Math.max(members.length, 1)) * 100}%` }} />
          </div>
        </div>
        <ul className="flex flex-col divide-y divide-primary-150">
          {members.map((m) => {
            const done = hasAnswered(m, inTrip);
            const avatar = m.id === "marta" ? "avatarMarta" : m.id === "luca" ? "avatarLuca" : m.id === "aiko" ? "avatarAiko" : null;
            return (
              <li key={m.id} className="flex items-center gap-3 py-2">
                {avatar ? (
                  <img src={photo(avatar)} alt="" className="h-10 w-10 rounded-full object-cover" />
                ) : (
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-chip text-body-14 font-bold text-chip-foreground">
                    {(m.id === "yo" ? me : m.name).charAt(0).toUpperCase()}
                  </span>
                )}
                <div className="min-w-0 flex-1">
                  <p className="text-body-14 font-bold">{m.id === "yo" ? (state.user.name ? `${state.user.name} (tú)` : "Tú") : m.name}</p>
                  <p className={done ? "flex items-center gap-1 text-xs font-semibold text-tertiary-700" : "text-xs text-muted-foreground"}>
                    {done ? (
                      <>
                        <Icon name="check_circle" size={14} fill /> Encuesta respondida
                      </>
                    ) : (
                      "Pendiente de responder"
                    )}
                  </p>
                </div>
                <PgButton size="sm" variant={done ? "ghost" : "accent"} onClick={() => startEditing(m)}>
                  {done ? "Editar" : "Responder"}
                </PgButton>
                {m.id !== "yo" && (
                  <button
                    type="button"
                    aria-label={`Quitar a ${m.name}`}
                    onClick={() => persistMembers(members.filter((x) => x.id !== m.id))}
                    className="flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground hover:bg-muted"
                  >
                    <Icon name="close" size={18} />
                  </button>
                )}
              </li>
            );
          })}
        </ul>
        <form
          className="flex items-end gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            const name = newName.trim();
            if (!name) return;
            persistMembers([...members, { id: `m-${Date.now().toString(36)}`, name, answers: {} }]);
            setNewName("");
          }}
        >
          <Field label="Añadir integrante" name="member" icon="person" placeholder="Nombre" value={newName} onChange={(e) => setNewName(e.target.value)} className="flex-1" />
          <PgButton type="submit" variant="soft" aria-label="Añadir integrante">
            <Icon name="add" />
          </PgButton>
        </form>
        <PgButton
          variant="outline"
          block
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(window.location.href);
              toast.success("Enlace copiado: compártelo con tu grupo");
            } catch {
              toast.error("No se pudo copiar el enlace. Inténtalo de nuevo.");
            }
          }}
        >
          <Icon name="share" /> Compartir encuesta con el grupo
        </PgButton>
      </section>

      <PgButton size="lg" block className="mt-4" disabled={!plan} onClick={() => setShowPlan(true)}>
        <Icon name="auto_awesome" /> Buscar itinerario común
      </PgButton>
      {!plan && <p className="mt-2 text-center text-xs text-muted-foreground">Necesitamos al menos 2 respuestas.</p>}

      {showPlan && plan && (
        <section aria-label="Itinerario común">
          <SectionTitle>Vuestro plan en común</SectionTitle>
          <div className="pg-card overflow-hidden">
            <img src={photo(plan.destination.image)} alt={plan.destination.city} className="h-36 w-full object-cover" />
            <div className="p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-title-24 font-bold text-primary-950">{plan.destination.city}</h3>
                  <p className="text-body-14 text-muted-foreground">{plan.destination.country}</p>
                </div>
                <span className="rounded-full bg-tertiary-150 px-3 py-1 text-xs font-bold text-tertiary-950">{plan.agreement}% de acuerdo</span>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                Basado en {plan.answered} de {plan.total} respuestas
              </p>
              <ul className="mt-3 grid grid-cols-2 gap-2 text-xs">
                {plan.picks.filter((p) => !fromTrip || !["destino", "duracion", "mes"].includes(p.id)).map((p) => (
                  <li key={p.id} className="rounded-lg bg-muted p-2">
                    <span className="block text-caption-10 text-muted-foreground">{p.label}</span>
                    <span className="font-bold">{p.option}</span>
                    <span className="text-muted-foreground">
                      {" "}
                      · {p.votes}/{plan.answered}
                    </span>
                  </li>
                ))}
              </ul>
              {plan.interests.length > 0 && (
                <p className="mt-3 text-xs">
                  <strong>Lo que más os apetece:</strong> {plan.interests.join(", ")}
                </p>
              )}
            </div>
          </div>

          <ol className="mt-3 flex flex-col gap-3">
            {plan.days.map((d) => (
              <li key={d.title} className="pg-card p-4">
                <h4 className="text-body-14 font-bold text-accent">{d.title}</h4>
                <ul className="mt-1 flex flex-col gap-1 text-body-14">
                  {d.items.map((it) => (
                    <li key={it} className="flex gap-2">
                      <Icon name="location_on" size={16} className="mt-0.5 text-primary" /> {it}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
          <PgButton variant="accent" size="lg" block className="mt-4" onClick={createTrip}>
            <Icon name="add_circle" /> {fromTrip ? "Guardar itinerario en este viaje" : "Crear viaje con este itinerario"}
          </PgButton>
        </section>
      )}
    </AppScreen>
  );
}

import { newId, nowIso } from "@/lib/ids";
import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { AppScreen } from "@/components/app/AppScreen";
import { Icon } from "@/components/app/Icon";
import { Chip, Field, PgButton } from "@/components/app/ui";
import { castVote, makePoll, pollWinners, setPollClosed } from "@/lib/groupPolls";
import { pageHead } from "@/lib/seo";
import { notifyGroup } from "@/lib/groupChat";
import { actions, useAppState, type TripMember } from "@/lib/store";

export const Route = createFileRoute("/mis-viajes/$tripId_/votaciones")({
  head: () => pageHead("Votaciones del grupo", "El grupo vota actividades y restaurantes, con resultados visibles."),
  component: GroupPolls,
});

const themes = ["Actividades", "Restaurantes"] as const;
const QUESTIONS: Record<(typeof themes)[number], string> = { Actividades: "¿Qué actividad hacemos?", Restaurantes: "¿Dónde comemos?" };
type Theme = (typeof themes)[number];

function GroupPolls() {
  const { tripId } = Route.useParams();
  const state = useAppState();
  const trip = state.trips.find((item) => item.id === tripId);
  const [theme, setTheme] = useState<Theme>("Actividades");
  const [question, setQuestion] = useState("¿Qué actividad hacemos?");
  const [options, setOptions] = useState("");
  const [voter, setVoter] = useState("yo");
  const [error, setError] = useState("");

  if (!trip) {
    return <AppScreen title="Votaciones"><p role="alert" className="rounded-xl bg-muted p-6 text-center text-body-14">No encontramos este viaje.</p></AppScreen>;
  }

  const polls = trip.polls ?? [];
  const members: TripMember[] = trip.members?.length
    ? trip.members
    : [{ id: "yo", name: state.user.name || state.user.username || "Tú", role: "organizador" }];
  const voterId = members.some((member) => member.id === voter) ? voter : members[0]!.id;

  function chooseTheme(next: Theme) {
    setTheme(next);
    setQuestion(QUESTIONS[next]);
    if (!trip) return;
    const kinds = next === "Actividades" ? ["actividad", "oferta", "plan", "grupo"] : ["restaurante"];
    const saved = trip.saved.filter((item) => kinds.includes(item.kind)).map((item) => item.title);
    if (saved.length >= 2) setOptions([...new Set(saved)].join(", "));
  }

  function createPoll() {
    if (!trip) return;
    const poll = makePoll(newId("votacion"), question, options.split(/[,\n]/), nowIso());
    if (!poll) {
      setError("Escribe una pregunta y al menos dos opciones distintas.");
      return;
    }
    actions.updateTrip(trip.id, { polls: [poll, ...polls] });
    notifyGroup(trip.id, `${state.user.name || state.user.username || "Tú"} ha abierto la votación «${poll.question}».`);
    setQuestion(QUESTIONS[theme]);
    setOptions("");
    setError("");
  }

  return (
    <AppScreen title="Votaciones">
      <p className="text-center text-body-14 font-semibold text-secondary">Un voto por persona. Podéis cambiarlo hasta cerrar la votación.</p>

      <section className="pg-card mt-4 p-4" aria-label="Nueva votación">
        <h2 className="text-body-14 font-bold text-primary">Nueva votación</h2>
        <div className="mt-2 flex flex-wrap gap-2" aria-label="Tema">
          {themes.map((item) => <Chip key={item} active={theme === item} onClick={() => chooseTheme(item)}>{item}</Chip>)}
        </div>
        <form className="mt-3 flex flex-col gap-3" onSubmit={(event) => { event.preventDefault(); createPoll(); }}>
          <Field label="Pregunta" name="poll-question" value={question} maxLength={100} onChange={(event) => setQuestion(event.target.value)} />
          <Field label="Opciones separadas por comas" name="poll-options" placeholder="Museo, Parque, Paseo" value={options} maxLength={300} onChange={(event) => setOptions(event.target.value)} />
          {error && <p role="alert" className="text-xs font-semibold text-destructive">{error}</p>}
          <PgButton type="submit" size="sm"><Icon name="add" size={18} /> Crear votación</PgButton>
        </form>
      </section>

      {polls.length > 0 && (
        <label className="mt-4 block text-xs font-semibold">
          ¿Quién vota?
          <select aria-label="Quién vota" value={voterId} onChange={(event) => setVoter(event.target.value)} className="pg-input mt-1 w-full text-xs">
            {members.map((member) => <option key={member.id} value={member.id}>{member.name}</option>)}
          </select>
        </label>
      )}

      <div className="mt-3 flex flex-col gap-3">
        {polls.map((poll) => {
          const winners = pollWinners(poll);
          const voterCount = new Set(poll.options.flatMap((option) => option.votes)).size;
          return (
            <section key={poll.id} className="pg-card p-4" aria-label={`Votación: ${poll.question}`}>
              <h2 className="text-body-14 font-bold text-primary-950">{poll.question}</h2>
              <p className="text-xs text-muted-foreground">{poll.closed ? "Votación cerrada" : `${voterCount} de ${members.length} han votado`}</p>
              <ul className="mt-2 flex flex-col gap-2">
                {poll.options.map((option) => {
                  const selected = option.votes.includes(voterId);
                  return (
                    <li key={option.id}>
                      <button type="button" aria-pressed={selected} aria-label={`Votar ${option.text}`} disabled={poll.closed}
                        onClick={() => actions.updateTrip(trip.id, { polls: polls.map((item) => item.id === poll.id ? castVote(item, voterId, option.id) : item) })}
                        className="flex w-full items-center gap-2 rounded-full border border-primary bg-chip px-4 py-2 text-left text-xs disabled:opacity-70">
                        <span className="flex-1 font-semibold">{option.text}</span>
                        <span>{option.votes.length} {option.votes.length === 1 ? "voto" : "votos"}</span>
                        {selected && <Icon name="check_circle" size={16} className="text-primary" />}
                      </button>
                    </li>
                  );
                })}
              </ul>
              {poll.closed && winners.length > 0 && (
                <p className="mt-2 text-xs font-bold text-primary">{winners.length > 1 ? "Empate" : "Ganadora"}: {winners.map((option) => option.text).join(" · ")}</p>
              )}
              <PgButton size="sm" variant="outline" className="mt-3"
                aria-label={`${poll.closed ? "Reabrir" : "Cerrar"} votación ${poll.question}`}
                onClick={() => {
                  actions.updateTrip(trip.id, { polls: polls.map((item) => item.id === poll.id ? setPollClosed(item, !item.closed) : item) });
                  const result = winners.length ? ` ${winners.length > 1 ? "Empate" : "Gana"}: ${winners.map((option) => option.text).join(" · ")}.` : " Nadie ha votado.";
                  notifyGroup(trip.id, poll.closed ? `Se ha reabierto la votación «${poll.question}».` : `Votación cerrada: «${poll.question}».${result}`);
                }}>
                {poll.closed ? "Reabrir votación" : "Cerrar votación"}
              </PgButton>
            </section>
          );
        })}
      </div>
      {polls.length === 0 && <p className="mt-4 rounded-xl bg-muted p-4 text-center text-xs text-muted-foreground">Todavía no hay votaciones. Crea la primera con las opciones que queráis decidir.</p>}
    </AppScreen>
  );
}

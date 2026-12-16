export type GroupPollOption = { id: string; text: string; votes: string[] };
export type GroupPoll = {
  id: string;
  question: string;
  options: GroupPollOption[];
  closed: boolean;
  createdAt: string;
};

/** Crea una votación con al menos dos opciones distintas. */
export function makePoll(id: string, question: string, options: string[], createdAt: string): GroupPoll | null {
  const labels = [...new Set(options.map((option) => option.trim()).filter(Boolean))];
  if (!question.trim() || labels.length < 2) return null;
  return {
    id,
    question: question.trim(),
    options: labels.map((text, index) => ({ id: `opcion-${index + 1}`, text, votes: [] })),
    closed: false,
    createdAt,
  };
}

/** Cada integrante tiene un voto; votar otra opción cambia el voto anterior. */
export function castVote(poll: GroupPoll, memberId: string, optionId: string): GroupPoll {
  if (poll.closed || !memberId || !poll.options.some((option) => option.id === optionId)) return poll;
  return {
    ...poll,
    options: poll.options.map((option) => ({
      ...option,
      votes: option.id === optionId
        ? [...option.votes.filter((id) => id !== memberId), memberId]
        : option.votes.filter((id) => id !== memberId),
    })),
  };
}

export function setPollClosed(poll: GroupPoll, closed: boolean): GroupPoll {
  return { ...poll, closed };
}

/** Ganadora o ganadoras: si hay empate, se devuelven todas las opciones empatadas. */
export function pollWinners(poll: GroupPoll): GroupPollOption[] {
  const highest = Math.max(0, ...poll.options.map((option) => option.votes.length));
  return highest === 0 ? [] : poll.options.filter((option) => option.votes.length === highest);
}

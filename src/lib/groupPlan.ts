import type { PhotoKey } from "./photos";
import type { TripDay } from "./store";

/** Encuesta que responde cada integrante del grupo para encontrar un itinerario común. */
export const groupQuestions: { id: string; label: string; options: string[]; multi?: boolean }[] = [
  { id: "destino", label: "¿Qué tipo de destino os apetece?", options: ["Ciudad", "Playa", "Montaña"] },
  { id: "presupuesto", label: "Presupuesto por persona", options: ["Menos de 300€", "300-600€", "Más de 600€"] },
  { id: "duracion", label: "¿Cuántos días?", options: ["Fin de semana", "4-5 días", "Una semana"] },
  { id: "mes", label: "¿Cuándo os viene bien?", options: ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio"], multi: true },
  { id: "intereses", label: "¿Qué queréis hacer?", options: ["Cultura", "Museos", "Historia", "Arte", "Gastronomía", "Mercados", "Ocio nocturno", "Música en directo", "Naturaleza", "Senderismo", "Playa", "Deporte", "Compras", "Aventura", "Excursiones de un día", "Miradores y fotos", "Parques temáticos", "Relax"], multi: true },
  { id: "ritmo", label: "Ritmo del viaje", options: ["Tranquilo", "Equilibrado", "Intenso"] },
  { id: "alojamiento", label: "¿Dónde dormimos?", options: ["Hotel", "Apartamento", "Hostal"] },
  { id: "horario", label: "¿A qué hora arrancamos el día?", options: ["Temprano", "A media mañana", "Sin prisa"] },
  { id: "moverse", label: "¿Cómo preferís moveros?", options: ["A pie", "Transporte público", "Coche de alquiler", "Bici"] },
  { id: "comidas", label: "¿Dónde comemos?", options: ["Restaurantes locales", "Comida callejera", "Cocinar en el alojamiento", "Algún sitio especial"], multi: true },
  { id: "dieta", label: "¿Alguna necesidad con la comida?", options: ["Sin restricciones", "Vegetariana", "Vegana", "Sin gluten", "Sin lactosa", "Halal"], multi: true },
  { id: "noches", label: "¿Y por la noche?", options: ["Cena tranquila", "Salir de fiesta", "Descansar pronto"] },
  { id: "juntos", label: "¿Todo juntos o con tiempo libre?", options: ["Todo juntos", "Algo de tiempo libre", "Cada uno a su aire"] },
];

export type Member = { id: string; name: string; answers: Record<string, string[]> };

/** Preguntas que no se hacen cuando la encuesta es de un viaje ya creado: su destino y sus fechas ya están decididos. */
export const TRIP_FIXED_QUESTIONS = ["destino", "duracion", "mes"];
export const questionsFor = (fixedTrip: boolean) => (fixedTrip ? groupQuestions.filter((q) => !TRIP_FIXED_QUESTIONS.includes(q.id)) : groupQuestions);

export const hasAnswered = (m: Member, fixedTrip = false) => questionsFor(fixedTrip).every((q) => (m.answers[q.id] ?? []).length > 0);

export type Tally = { option: string; votes: number };
/** Votos por opción entre quienes han respondido, de más a menos (empates: orden de la encuesta). */
export function tally(members: Member[], questionId: string): Tally[] {
  const q = groupQuestions.find((x) => x.id === questionId);
  if (!q) return [];
  return q.options
    .map((option) => ({ option, votes: members.filter((m) => (m.answers[questionId] ?? []).includes(option)).length }))
    .filter((t) => t.votes > 0)
    .toSorted((a, b) => b.votes - a.votes);
}

export type Destination = { city: string; country: string; image: PhotoKey; type: string; budget: string; interests: string[]; spots: string[] };
export const groupDestinations: Destination[] = [
  { city: "Lisboa", country: "Portugal", image: "lisboa", type: "Ciudad", budget: "Menos de 300€", interests: ["Gastronomía", "Cultura", "Ocio nocturno"], spots: ["Tranvía 28 por Alfama", "Torre de Belém", "Miradouro da Senhora do Monte", "LX Factory", "Cena con fado en el Barrio Alto"] },
  { city: "Praga", country: "Chequia", image: "praga", type: "Ciudad", budget: "Menos de 300€", interests: ["Cultura", "Ocio nocturno", "Gastronomía"], spots: ["Puente de Carlos", "Castillo de Praga", "Reloj astronómico", "Cervecería tradicional", "Barrio de Malá Strana"] },
  { city: "París", country: "Francia", image: "paris", type: "Ciudad", budget: "300-600€", interests: ["Cultura", "Gastronomía", "Compras"], spots: ["Museo del Louvre", "Torre Eiffel al atardecer", "Montmartre", "Crucero por el Sena", "Galerías Lafayette"] },
  { city: "Berlín", country: "Alemania", image: "berlin", type: "Ciudad", budget: "300-600€", interests: ["Ocio nocturno", "Cultura", "Compras"], spots: ["Puerta de Brandeburgo", "East Side Gallery", "Isla de los Museos", "Mercado de Kreuzberg", "Club en Friedrichshain"] },
  { city: "Atenas", country: "Grecia", image: "atenas", type: "Playa", budget: "300-600€", interests: ["Cultura", "Playa", "Gastronomía"], spots: ["Acrópolis", "Barrio de Plaka", "Playa de Vouliagmeni", "Cabo Sunión al atardecer", "Taberna en Psiri"] },
  { city: "Split", country: "Croacia", image: "croacia", type: "Playa", budget: "300-600€", interests: ["Playa", "Naturaleza", "Aventura", "Relax"], spots: ["Palacio de Diocleciano", "Excursión en barco a Hvar", "Kayak por la costa", "Parque Nacional de Krka", "Playa de Bačvice"] },
  { city: "Río de Janeiro", country: "Brasil", image: "rio", type: "Playa", budget: "Más de 600€", interests: ["Playa", "Ocio nocturno", "Naturaleza", "Aventura"], spots: ["Cristo Redentor", "Pan de Azúcar", "Playa de Ipanema", "Samba en Lapa", "Ruta por la Tijuca"] },
  { city: "Las Vegas", country: "Estados Unidos", image: "vegas", type: "Ciudad", budget: "Más de 600€", interests: ["Ocio nocturno", "Compras", "Aventura"], spots: ["Paseo por el Strip", "Espectáculo del Cirque du Soleil", "Excursión al Gran Cañón", "Fremont Street", "Outlets del sur"] },
  { city: "Cantabria", country: "España", image: "actSurf", type: "Montaña", budget: "Menos de 300€", interests: ["Naturaleza", "Aventura", "Gastronomía", "Relax"], spots: ["Picos de Europa en teleférico", "Clase de surf en Somo", "Santillana del Mar", "Cuevas de El Castillo", "Cocido montañés en Potes"] },
];

const interestPlans: Record<string, string[]> = {
  Cultura: ["Free tour por el casco antiguo", "Visita al museo principal"],
  Gastronomía: ["Ruta de tapas por el mercado", "Clase de cocina local"],
  "Ocio nocturno": ["Cena y copas en el barrio de moda", "Concierto en directo"],
  Naturaleza: ["Ruta a pie por el parque natural", "Picnic con vistas"],
  Playa: ["Mañana de playa", "Chiringuito al atardecer"],
  Compras: ["Tiendas locales y mercadillo", "Tarde de compras en el centro"],
  Aventura: ["Excursión en kayak", "Actividad de aventura en grupo"],
  Relax: ["Spa o baños termales", "Tarde libre para descansar"],
  Museos: ["Museo imprescindible de la ciudad", "Exposición temporal"],
  Historia: ["Visita guiada por el barrio histórico", "Monumento principal"],
  Arte: ["Galerías y arte urbano", "Museo de arte"],
  Mercados: ["Mercado local a primera hora", "Mercadillo de segunda mano"],
  "Música en directo": ["Concierto en una sala pequeña", "Bar con música en directo"],
  Senderismo: ["Ruta de senderismo cercana", "Paseo largo con vistas"],
  Deporte: ["Ruta en bici por la ciudad", "Partido o actividad deportiva"],
  "Excursiones de un día": ["Excursión a un pueblo cercano", "Salida de día completo a los alrededores"],
  "Miradores y fotos": ["Mirador al atardecer", "Paseo de fotos por los rincones más bonitos"],
  "Parques temáticos": ["Día de parque temático", "Atracción para todo el grupo"],
};

const daysFor: Record<string, number> = { "Fin de semana": 3, "4-5 días": 5, "Una semana": 7 };
const perDay: Record<string, number> = { Tranquilo: 2, Equilibrado: 3, Intenso: 4 };
const HOURS = ["10:00", "13:30", "17:00", "21:00"];
/** La hora a la que el grupo quiere arrancar mueve todo el día. */
const HOURS_BY_START: Record<string, string[]> = { Temprano: ["9:00", "13:00", "16:30", "20:30"], "A media mañana": HOURS, "Sin prisa": ["11:30", "14:30", "18:00", "21:30"] };
const NIGHT_PLAN: Record<string, string> = { "Cena tranquila": "Cena tranquila todos juntos", "Salir de fiesta": "Cena y salir de fiesta", "Descansar pronto": "Cena ligera y a descansar" };

export type GroupPlan = {
  answered: number;
  total: number;
  /** Ganadora de cada pregunta, con cuántos la votaron. */
  picks: { id: string; label: string; option: string; votes: number }[];
  interests: string[];
  /** Porcentaje medio de acuerdo del grupo. */
  agreement: number;
  destination: Destination;
  days: TripDay[];
};

/** Fechas de una propuesta nueva: el día 10 de la próxima vez que cae el mes elegido. */
export function groupPlanDates(monthName: string, dayCount: number, today: string): { start: string; end: string } {
  const options = groupQuestions.find((q) => q.id === "mes")?.options ?? [];
  const month = Math.max(0, options.indexOf(monthName));
  let year = Number(today.slice(0, 4));
  if (`${year}-${String(month + 1).padStart(2, "0")}-10` < today) year += 1;
  const start = new Date(Date.UTC(year, month, 10));
  const end = new Date(start);
  end.setUTCDate(start.getUTCDate() + Math.max(1, dayCount) - 1);
  return { start: start.toISOString().slice(0, 10), end: end.toISOString().slice(0, 10) };
}

/** Calcula el itinerario común; desde un viaje existente, su destino y duración son fijos. */
export function commonPlan(members: Member[], fixed?: { destination?: Destination; dayCount?: number }): GroupPlan | null {
  const fixedTrip = !!fixed?.destination && fixed.dayCount !== undefined;
  const voters = members.filter((m) => hasAnswered(m, fixedTrip));
  if (voters.length < 2) return null;
  const pick = (id: string) => tally(voters, id)[0]?.option ?? groupQuestions.find((q) => q.id === id)!.options[0]!;
  const picks = questionsFor(fixedTrip)
    .filter((q) => !q.multi)
    .map((q) => {
      const top = tally(voters, q.id)[0];
      return { id: q.id, label: q.label, option: top?.option ?? q.options[0]!, votes: top?.votes ?? 0 };
    });
  const month = tally(voters, "mes")[0];
  if (!fixedTrip) picks.push({ id: "mes", label: "Mes", option: month?.option ?? "Enero", votes: month?.votes ?? 0 });
  const interestTally = tally(voters, "intereses");
  const interests = interestTally.slice(0, 4).map((t) => t.option);
  const agreement = Math.round((picks.reduce((s, p) => s + p.votes, 0) / (picks.length * voters.length)) * 100);

  const type = pick("destino");
  const budget = pick("presupuesto");
  const score = (d: Destination) =>
    (d.type === type ? 6 : 0) +
    (d.budget === budget ? 3 : 0) +
    interestTally.reduce((s, t) => s + (d.interests.includes(t.option) ? t.votes : 0), 0);
  const destination = fixed?.destination ?? [...groupDestinations].toSorted((a, b) => score(b) - score(a))[0]!;

  const nDays = fixed?.dayCount ?? daysFor[pick("duracion")] ?? 3;
  const n = perDay[pick("ritmo")] ?? 3;
  const pool: string[] = [];
  destination.spots.forEach((spot, i) => {
    pool.push(spot);
    const interest = interests[i % Math.max(interests.length, 1)];
    const extra = interest ? interestPlans[interest]?.[Math.floor(i / Math.max(interests.length, 1)) % 2] : undefined;
    if (extra) pool.push(extra);
  });
  const hours = HOURS_BY_START[pick("horario")] ?? HOURS;
  const night = NIGHT_PLAN[pick("noches")];
  // La noche votada cierra el día cuando queda hueco (los días intensos ya llegan hasta la noche).
  const withNight = (items: string[]) => (night && n < 4 ? [...items, `${hours[3]} ${night}`] : items);
  const days: TripDay[] = Array.from({ length: nDays }, (_, d) => {
    if (d === 0) return { title: "Día 1", items: withNight([`Llegada a ${destination.city} y check-in`, ...pool.slice(0, n - 1).map((p, i) => `${hours[i + 1]} ${p}`)]) };
    if (d === nDays - 1) return { title: `Día ${d + 1}`, items: [`${hours[0]} Desayuno todos juntos`, "Vuelta a casa"] };
    const start = n - 1 + (d - 1) * n;
    const items = Array.from({ length: n }, (_, i) => `${hours[i]} ${pool[(start + i) % pool.length]}`);
    return { title: `Día ${d + 1}`, items: withNight(items) };
  });

  return { answered: voters.length, total: members.length, picks, interests, agreement, destination, days };
}

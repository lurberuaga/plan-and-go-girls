import type { IconName } from "./icons";
import type { Car, Friend, Hotel, Place } from "./data";
import { ageBand, priceBand, ratingOptions, ratingValues, type FilterGroup, type SortOption } from "./filters";

const cityOf = (city: string) => city.split(",")[0]?.trim() ?? city;

// ---------- Restaurantes ----------
const restPrice: [string, number][] = [["€ · hasta 20€", 20], ["€€ · 20-35€", 35], ["€€€ · más de 35€", Infinity]];
export const restaurantGroups: FilterGroup[] = [
  { id: "dieta", label: "Dieta y alergias", icon: "eco", options: ["Vegetariano", "Vegano", "Sin gluten", "Sin lactosa", "Halal"] },
  { id: "alergenos", label: "Alérgenos (sin…)", icon: "no_food", options: ["Sin frutos secos", "Sin marisco", "Sin pescado", "Sin huevo", "Sin soja", "Sin sésamo", "Sin mostaza"] },
  { id: "ciudad", label: "Ciudad", icon: "location_on", options: ["Madrid", "Londres", "París", "Roma", "Lisboa"] },
  { id: "cocina", label: "Tipo de cocina", icon: "restaurant", options: ["Española", "Italiana", "Pizzería", "Francesa", "Británica", "Portuguesa", "Asiática"] },
  { id: "precio", label: "Precio por persona", icon: "euro", options: restPrice.map(([l]) => l) },
  { id: "valoracion", label: "Valoración", icon: "star", options: ratingOptions, single: true },
  { id: "comida", label: "Momento del día", icon: "schedule", options: ["Desayuno", "Brunch", "Comida", "Tardeo", "Cena"] },
  { id: "ambiente", label: "Ambiente", icon: "favorite", options: ["Romántico", "Familiar", "Con amigos", "Tranquilo", "Animado"] },
  { id: "servicios", label: "Servicios", icon: "check_circle", options: ["Terraza", "Reserva online", "Para llevar", "Pet friendly", "Accesible", "Wifi", "Menú infantil"] },
];
export function restaurantValues(p: Place, group: string): string[] {
  if (group === "ciudad") return [cityOf(p.city)];
  if (group === "precio") return [priceBand(p.price, restPrice)];
  if (group === "valoracion") return ratingValues(p.rating);
  return p.facets[group] ?? [];
}

// ---------- Actividades ----------
const actPrice: [string, number][] = [["Gratis", 0], ["Hasta 25€", 25], ["25-40€", 40], ["Más de 40€", Infinity]];
export const activityGroups: FilterGroup[] = [
  { id: "tipo", label: "Tipo de plan", icon: "local_activity", options: ["Cultura", "Aventura", "Gastronomía", "Naturaleza", "Deporte", "Ocio nocturno", "Familias"] },
  { id: "ciudad", label: "Ciudad", icon: "location_on", options: ["Madrid", "Barcelona", "Londres", "Lisboa", "Roma", "París", "Praga", "Marrakech", "Dubrovnik", "Berlín", "Atenas", "Cantabria"] },
  { id: "precio", label: "Precio", icon: "euro", options: actPrice.map(([l]) => l) },
  { id: "duracion", label: "Duración", icon: "schedule", options: ["Menos de 2 h", "2-4 h", "Día completo"] },
  { id: "momento", label: "Momento del día", icon: "sunny", options: ["Mañana", "Tarde", "Noche"] },
  { id: "dias", label: "Días", icon: "calendar_month", options: ["Entre semana", "Fin de semana"] },
  { id: "para", label: "Ideal para", icon: "group", options: ["Solo/a", "En pareja", "Familias con niños", "Grupos"] },
  { id: "idioma", label: "Idioma del guía", icon: "translate", options: ["Español", "Inglés", "Francés", "Italiano"] },
  { id: "valoracion", label: "Valoración", icon: "star", options: ratingOptions, single: true },
  { id: "extras", label: "Incluye", icon: "check_circle", options: ["Cancelación gratuita", "Sin colas", "Material incluido", "Comida incluida", "Recogida en hotel", "Accesible"] },
];
export function activityValues(p: Place, group: string): string[] {
  if (group === "ciudad") return [cityOf(p.city)];
  if (group === "precio") return [priceBand(p.price, actPrice)];
  if (group === "valoracion") return ratingValues(p.rating);
  return p.facets[group] ?? [];
}

export const placeSorts: SortOption<Place>[] = [
  { label: "Recomendados" },
  { label: "Mejor valorados", compare: (a, b) => b.rating - a.rating },
  { label: "Precio más bajo", compare: (a, b) => a.price - b.price },
  { label: "Precio más alto", compare: (a, b) => b.price - a.price },
];

// ---------- Hoteles ----------
const hotelPrice: [string, number][] = [["Hasta 60€", 60], ["60-120€", 120], ["120-200€", 200], ["Más de 200€", Infinity]];
export const hotelGroups: FilterGroup[] = [
  { id: "ideal", label: "Ideal para", icon: "favorite", options: ["Pet friendly", "Kids friendly", "Adults only", "Parejas", "Viajeros solos"] },
  { id: "precio", label: "Precio por noche", icon: "euro", options: hotelPrice.map(([l]) => l) },
  { id: "estrellas", label: "Estrellas", icon: "star", options: ["2 ★", "3 ★", "4 ★", "5 ★"] },
  { id: "valoracion", label: "Valoración de huéspedes", icon: "star", options: ratingOptions, single: true },
  { id: "tipo", label: "Tipo de alojamiento", icon: "apartment", options: ["Hotel", "Apartamento", "Hostal", "Resort", "Boutique"] },
  { id: "regimen", label: "Régimen", icon: "restaurant", options: ["Solo alojamiento", "Desayuno incluido", "Media pensión", "Todo incluido"] },
  { id: "servicios", label: "Servicios", icon: "spa", options: ["Piscina", "Spa", "Gimnasio", "Wifi gratis", "Parking", "Aire acondicionado", "Cocina", "Accesible"] },
  { id: "zona", label: "Ubicación", icon: "map", options: ["Centro", "Cerca del metro", "Primera línea", "Tranquila"] },
  { id: "politica", label: "Reserva", icon: "credit_card", options: ["Cancelación gratuita", "Pago en el hotel"] },
];
export function hotelValues(h: Hotel, group: string): string[] {
  if (group === "precio") return [priceBand(h.price, hotelPrice)];
  if (group === "estrellas") return [`${h.stars} ★`];
  if (group === "valoracion") return ratingValues(h.rating);
  return h.facets[group] ?? [];
}
export const hotelSorts: SortOption<Hotel>[] = [
  { label: "Recomendados" },
  { label: "Precio más bajo", compare: (a, b) => a.price - b.price },
  { label: "Precio más alto", compare: (a, b) => b.price - a.price },
  { label: "Mejor valorados", compare: (a, b) => b.rating - a.rating },
  { label: "Más estrellas", compare: (a, b) => b.stars - a.stars },
];

// ---------- Buscar amig@ ----------
export const friendGroups: FilterGroup[] = [
  { id: "fechas", label: "Fechas", icon: "calendar_month", options: ["Mismas fechas", "± 3 días", "Otras fechas"] },
  { id: "edad", label: "Edad", icon: "cake", options: ["18-24", "25-34", "35-44", "45 o más"] },
  { id: "genero", label: "Género", icon: "person", options: ["Chica", "Chico", "No binario"] },
  { id: "viaja", label: "Viaja", icon: "group", options: ["Sola/o", "En pareja", "Con amigos"] },
  { id: "intereses", label: "Intereses", icon: "favorite", options: ["Museos", "Gastronomía", "Vida nocturna", "Música", "Naturaleza", "Deporte", "Fotografía", "Compras", "Mercadillos", "Fútbol"] },
  { id: "idiomas", label: "Idiomas que habla", icon: "translate", options: ["Español", "Inglés", "Francés", "Italiano", "Japonés"] },
  { id: "plan", label: "Busca", icon: "person_search", options: ["Hacer turismo", "Compartir comidas", "Salir de fiesta", "Hacer deporte", "Compartir alojamiento"] },
  { id: "estilo", label: "Estilo de viaje", icon: "backpack", options: ["Mochilero", "Cómodo", "Lujo"] },
  { id: "ritmo", label: "Ritmo", icon: "bolt", options: ["Tranquilo", "Equilibrado", "Intenso"] },
  { id: "perfil", label: "Perfil", icon: "badge", options: ["Verificado", "Con foto"] },
];
/** "Actividades para conocer gente": cada plan filtra a quien busca ese tipo de plan (no se añade al viaje). */
export const meetupPlans: { icon: IconName; title: string; plan: string }[] = [
  { icon: "park", title: "Hacer un picnic", plan: "Compartir comidas" },
  { icon: "tour", title: "Hacer un free tour", plan: "Hacer turismo" },
  { icon: "museum", title: "Ruta de museos", plan: "Hacer turismo" },
  { icon: "photo_camera", title: "Fotografía urbana", plan: "Hacer turismo" },
  { icon: "restaurant", title: "Cena internacional", plan: "Compartir comidas" },
  { icon: "local_cafe", title: "Brunch en grupo", plan: "Compartir comidas" },
  { icon: "music_note", title: "Concierto en directo", plan: "Salir de fiesta" },
  { icon: "sports_bar", title: "Ruta de bares", plan: "Salir de fiesta" },
  { icon: "sports_soccer", title: "Partido de fútbol", plan: "Hacer deporte" },
  { icon: "hiking", title: "Senderismo en grupo", plan: "Hacer deporte" },
  { icon: "fitness_center", title: "Entrenamiento al aire libre", plan: "Hacer deporte" },
  { icon: "apartment", title: "Compartir alojamiento", plan: "Compartir alojamiento" },
];
export function friendValues(f: Friend, group: string): string[] {
  if (group === "edad") return [ageBand(f.age)];
  if (group === "intereses") return f.tags;
  return f.facets[group] ?? [];
}
export const friendSorts: SortOption<Friend>[] = [
  { label: "Más afines" },
  { label: "Más jóvenes", compare: (a, b) => a.age - b.age },
  { label: "Mayores", compare: (a, b) => b.age - a.age },
];

// ---------- Coches ----------
const carPrice: [string, number][] = [["Hasta 30€", 30], ["30-60€", 60], ["Más de 60€", Infinity]];
export const carGroups: FilterGroup[] = [
  { id: "categoria", label: "Tipo de coche", icon: "directions_car", options: ["Pequeño", "Compacto", "Berlina", "Familiar", "SUV", "Furgoneta", "Descapotable"] },
  { id: "cambio", label: "Cambio", icon: "settings", options: ["Automático", "Manual"] },
  { id: "combustible", label: "Combustible", icon: "eco", options: ["Gasolina", "Diésel", "Híbrido", "Eléctrico"] },
  { id: "plazas", label: "Plazas", icon: "group", options: ["4 o menos", "5", "7 o más"] },
  { id: "precio", label: "Precio por día", icon: "euro", options: carPrice.map(([l]) => l) },
  { id: "recogida", label: "Recogida", icon: "location_on", options: ["Aeropuerto", "Estación de tren", "Centro ciudad"] },
  { id: "extras", label: "Incluye", icon: "check_circle", options: ["Kilometraje ilimitado", "Cancelación gratuita", "GPS incluido", "Silla para niños", "Segundo conductor gratis"] },
  { id: "valoracion", label: "Valoración", icon: "star", options: ratingOptions, single: true },
];
export function carValues(c: Car, group: string): string[] {
  switch (group) {
    case "categoria": return [c.category];
    case "cambio": return [c.transmission];
    case "combustible": return [c.fuel];
    case "plazas": return [c.seats <= 4 ? "4 o menos" : c.seats >= 7 ? "7 o más" : "5"];
    case "precio": return [priceBand(c.price, carPrice)];
    case "recogida": return [c.pickup];
    case "extras": return c.extras;
    case "valoracion": return ratingValues(c.rating);
    default: return [];
  }
}
export const carSorts: SortOption<Car>[] = [
  { label: "Recomendados" },
  { label: "Precio más bajo", compare: (a, b) => a.price - b.price },
  { label: "Mejor valorados", compare: (a, b) => b.rating - a.rating },
  { label: "Más plazas", compare: (a, b) => b.seats - a.seats },
];

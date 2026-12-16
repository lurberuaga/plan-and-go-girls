import type { IconName } from "./icons";

export type TransitLine = { name: string; color: string; stops: { name: string; at: [number, number] }[] };
export const transportCities: Record<string, { card: string; hours: string; options: { icon: IconName; name: string; text: string; price: string }[]; center?: [number, number]; lines?: TransitLine[] }> = {
  Londres: {
    card: "Tarjeta Oyster o pago contactless",
    hours: "Metro de 5:00 a 00:30 · Night Tube viernes y sábados",
    center: [51.5074, -0.1278],
    lines: [
      { name: "Central", color: "#dc241f", stops: [{ name: "Notting Hill Gate", at: [51.509, -0.1967] }, { name: "Marble Arch", at: [51.5136, -0.1586] }, { name: "Oxford Circus", at: [51.515, -0.1415] }, { name: "Tottenham Court Rd", at: [51.5165, -0.131] }, { name: "Holborn", at: [51.5174, -0.12] }, { name: "Bank", at: [51.5133, -0.0886] }, { name: "Liverpool Street", at: [51.5178, -0.0823] }] },
      { name: "Jubilee", color: "#868f98", stops: [{ name: "Baker Street", at: [51.5226, -0.1571] }, { name: "Bond Street", at: [51.5142, -0.1494] }, { name: "Green Park", at: [51.5067, -0.1428] }, { name: "Westminster", at: [51.501, -0.1254] }, { name: "Waterloo", at: [51.5036, -0.1143] }, { name: "London Bridge", at: [51.5049, -0.0863] }] },
      { name: "Piccadilly", color: "#0019a8", stops: [{ name: "South Kensington", at: [51.4941, -0.1738] }, { name: "Knightsbridge", at: [51.5015, -0.1607] }, { name: "Green Park", at: [51.5067, -0.1428] }, { name: "Piccadilly Circus", at: [51.5098, -0.1342] }, { name: "Covent Garden", at: [51.5129, -0.1243] }, { name: "King's Cross", at: [51.5308, -0.1238] }] },
    ],
    options: [
      { icon: "subway", name: "Metro (Underground)", text: "11 líneas, la forma más rápida de moverte.", price: "desde 2,80 £" },
      { icon: "directions_bus", name: "Autobús rojo", text: "Ideal para ver la ciudad desde el piso de arriba.", price: "1,75 £" },
      { icon: "train", name: "Heathrow Express", text: "Del aeropuerto a Paddington en 15 minutos.", price: "25 £" },
    ],
  },
  París: {
    card: "Pase Navigo Easy o billete t+",
    hours: "Metro de 5:30 a 1:15 · hasta las 2:15 en fin de semana",
    center: [48.8566, 2.3522],
    lines: [
      { name: "Línea 1", color: "#ffbe00", stops: [{ name: "Charles de Gaulle–Étoile", at: [48.8738, 2.295] }, { name: "Champs-Élysées", at: [48.8677, 2.3138] }, { name: "Concorde", at: [48.8656, 2.3212] }, { name: "Louvre–Rivoli", at: [48.8609, 2.3409] }, { name: "Hôtel de Ville", at: [48.8573, 2.3514] }, { name: "Bastille", at: [48.8532, 2.3691] }] },
      { name: "Línea 4", color: "#a0006e", stops: [{ name: "Gare du Nord", at: [48.8797, 2.3557] }, { name: "Châtelet", at: [48.8587, 2.347] }, { name: "Saint-Michel", at: [48.8535, 2.3441] }, { name: "Saint-Germain-des-Prés", at: [48.8539, 2.3337] }, { name: "Montparnasse", at: [48.8421, 2.3219] }] },
    ],
    options: [
      { icon: "subway", name: "Metro", text: "16 líneas que cubren toda la ciudad.", price: "2,15 €" },
      { icon: "train", name: "RER", text: "Conecta con Versalles, Disneyland y los aeropuertos.", price: "desde 4 €" },
      { icon: "directions_bus", name: "Autobús", text: "Más de 60 líneas por el centro.", price: "2,15 €" },
    ],
  },
  Roma: {
    card: "Roma Pass o billete BIT",
    hours: "Metro de 5:30 a 23:30 · hasta 1:30 los sábados",
    center: [41.9028, 12.4964],
    lines: [
      { name: "Línea A", color: "#f7941d", stops: [{ name: "Ottaviano (Vaticano)", at: [41.9094, 12.4583] }, { name: "Flaminio", at: [41.9119, 12.4762] }, { name: "Spagna", at: [41.9065, 12.4823] }, { name: "Barberini", at: [41.9038, 12.4886] }, { name: "Termini", at: [41.9009, 12.5016] }] },
      { name: "Línea B", color: "#0066b3", stops: [{ name: "Termini", at: [41.9009, 12.5016] }, { name: "Cavour", at: [41.8946, 12.4936] }, { name: "Colosseo", at: [41.8913, 12.4922] }, { name: "Circo Massimo", at: [41.8839, 12.4889] }, { name: "Piramide", at: [41.8763, 12.4815] }] },
    ],
    options: [
      { icon: "subway", name: "Metro", text: "3 líneas: A, B y C.", price: "1,50 €" },
      { icon: "directions_bus", name: "Autobús y tranvía", text: "Llegan a Trastevere y al Vaticano.", price: "1,50 €" },
      { icon: "directions_walk", name: "A pie", text: "El centro histórico se recorre andando.", price: "gratis" },
    ],
  },
  Madrid: {
    card: "Tarjeta Multi o pago con móvil",
    hours: "Metro de 6:00 a 1:30",
    center: [40.4168, -3.7038],
    lines: [
      { name: "Línea 1", color: "#2ba5e0", stops: [{ name: "Tribunal", at: [40.4262, -3.7012] }, { name: "Gran Vía", at: [40.4199, -3.7016] }, { name: "Sol", at: [40.4169, -3.7035] }, { name: "Tirso de Molina", at: [40.4124, -3.7046] }, { name: "Atocha", at: [40.4065, -3.6907] }] },
      { name: "Línea 2", color: "#e3001b", stops: [{ name: "Ópera", at: [40.418, -3.7092] }, { name: "Sol", at: [40.4169, -3.7035] }, { name: "Sevilla", at: [40.4177, -3.6994] }, { name: "Banco de España", at: [40.4194, -3.6955] }, { name: "Retiro", at: [40.4205, -3.6862] }] },
    ],
    options: [
      { icon: "subway", name: "Metro", text: "13 líneas y conexión al aeropuerto.", price: "desde 1,50 €" },
      { icon: "directions_bus", name: "EMT", text: "Autobuses por toda la ciudad, también búhos nocturnos.", price: "1,50 €" },
      { icon: "train", name: "Cercanías", text: "Para ir a Toledo, El Escorial o Alcalá.", price: "desde 1,70 €" },
    ],
  },
  Lisboa: {
    card: "Pago contactless en metro o tarjeta Viva Viagem",
    hours: "Metro de 6:30 a 1:00",
    options: [
      { icon: "subway", name: "Metro", text: "Cuatro líneas; la roja conecta con el aeropuerto.", price: "1,92 €" },
      { icon: "directions_bus", name: "Bus y tranvía", text: "Carris llega a los barrios y miradores.", price: "según billete" },
      { icon: "train", name: "Tren", text: "Conexiones a Sintra y Cascais.", price: "según trayecto" },
    ],
  },
  Praga: {
    card: "Billetes PID o abonos de 24 y 72 horas",
    hours: "Metro aproximadamente de 5:00 a 0:00 · buses y tranvías nocturnos",
    options: [
      { icon: "subway", name: "Metro, tranvía y bus", text: "El mismo billete PID sirve para los tres.", price: "desde 39 CZK" },
      { icon: "directions_bus", name: "Trolleybus 59", text: "Del aeropuerto a Nádraží Veleslavín, conexión con metro A.", price: "50 CZK" },
      { icon: "airport_shuttle", name: "Airport Express", text: "Del aeropuerto a la estación principal.", price: "200 CZK" },
    ],
  },
  Dubrovnik: {
    card: "Billetes Libertas de 1 hora, 24 horas o 72 horas",
    hours: "Los horarios cambian por línea y temporada; consulta Libertas",
    options: [
      { icon: "directions_bus", name: "Bus urbano Libertas", text: "Conecta el casco antiguo, Gruž y Lapad.", price: "1,73–2,50 €" },
      { icon: "schedule", name: "Billete de 24 horas", text: "Se activa con la primera validación en el bus.", price: "5,31 €" },
      { icon: "airport_shuttle", name: "Shuttle del aeropuerto", text: "Para en Ploče y termina en la estación de Gruž.", price: "10 €" },
    ],
  },
  Marrakech: {
    card: "Billete urbano por trayecto · el bus 19 tiene tarifa propia",
    hours: "Bus 19 de 6:00 a 21:30 · resto según línea",
    options: [
      { icon: "directions_bus", name: "Marrakech Mobilité", text: "Red de autobuses urbanos y eléctricos.", price: "4 MAD" },
      { icon: "airport_shuttle", name: "Bus 19", text: "Une el aeropuerto de Menara con el centro.", price: "30 MAD" },
      { icon: "directions_walk", name: "A pie", text: "La medina se recorre mejor caminando.", price: "gratis" },
    ],
  },
};

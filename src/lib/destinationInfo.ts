import { currencyFor, currencySummary } from "./currency";
import { destinations } from "./data";

/** Datos prácticos de un destino: barrios, seguridad y enchufes (la moneda sale de `currency.ts`). */
export type DestinationInfo = {
  neighborhoods: { name: string; text: string }[];
  safety: string;
  plugs: { types: string; voltage: string; adapter: boolean };
  /** Palabras o expresiones locales con gracia. */
  words: { word: string; meaning: string }[];
  /** Curiosidades y costumbres del país. */
  facts: string[];
};

const EU_PLUG = { types: "Tipo C y F (el mismo que en España)", voltage: "230 V", adapter: false };

const INFO: Record<string, DestinationInfo> = {
  lisboa: {
    neighborhoods: [
      { name: "Alfama", text: "El barrio más antiguo: cuestas, miradores y casas de fado." },
      { name: "Baixa y Chiado", text: "El centro, llano y bien comunicado; ideal para alojarse la primera vez." },
      { name: "Bairro Alto", text: "Bares y ambiente de noche; ruidoso para dormir." },
      { name: "Belém", text: "Monumentos, museos y los famosos pasteles, junto al río." },
    ],
    safety: "Ciudad tranquila. Cuidado con los carteristas en el tranvía 28, la Baixa y los miradores, y con las cuestas y adoquines si llueve: resbalan.",
    plugs: EU_PLUG,
    words: [
      { word: "Saudade", meaning: "Nostalgia dulce por algo o alguien que echas de menos; dicen que no tiene traducción." },
      { word: "Obrigado / Obrigada", meaning: "Gracias: ellos dicen «obrigado» y ellas «obrigada»." },
      { word: "Bica", meaning: "Así se pide un café solo en Lisboa." },
      { word: "Fixe", meaning: "Guay, genial." },
    ],
    facts: [
      "Es una hora menos que en la España peninsular.",
      "El aperitivo que te ponen en la mesa (pan, aceitunas, queso) se cobra: si no lo quieres, dilo.",
      "Los pasteles de Belém siguen una receta secreta de 1837.",
      "Lisboa es más antigua que Roma: tiene unos 3.000 años.",
    ],
  },
  londres: {
    neighborhoods: [
      { name: "Westminster y South Bank", text: "Big Ben, el London Eye y los paseos junto al Támesis." },
      { name: "Soho y Covent Garden", text: "Teatros, tiendas y restaurantes; el centro más animado." },
      { name: "Shoreditch", text: "Arte urbano, mercados y vida nocturna alternativa." },
      { name: "Notting Hill", text: "Casas de colores y el mercado de Portobello." },
    ],
    safety: "Ciudad segura en general. Vigila el móvil en la calle y en las salidas del metro (hay robos al tirón desde bicis y motos) y recuerda que los coches circulan por la izquierda.",
    plugs: { types: "Tipo G (tres clavijas planas)", voltage: "230 V", adapter: true },
    words: [
      { word: "Cheers", meaning: "Sirve para brindar, pero también para dar las gracias y despedirse." },
      { word: "Mind the gap", meaning: "«Cuidado con el hueco»: el aviso más famoso del metro." },
      { word: "Cuppa", meaning: "Una taza de té." },
      { word: "Queue", meaning: "La cola: hacerla bien es sagrado y colarse está muy mal visto." },
    ],
    facts: [
      "Es una hora menos que en la España peninsular.",
      "En las escaleras mecánicas del metro se está quieto a la derecha y se camina por la izquierda.",
      "Los coches circulan por la izquierda: mira a la derecha antes de cruzar.",
      "La mayoría de los grandes museos son gratis.",
      "En los pubs se pide y se paga en la barra.",
    ],
  },
  paris: {
    neighborhoods: [
      { name: "Le Marais", text: "Callejuelas, tiendas y cafés; muy céntrico y con mucho ambiente." },
      { name: "Barrio Latino", text: "Librerías, la Sorbona y bistrós a buen precio." },
      { name: "Montmartre", text: "El barrio de los artistas y el Sacré-Cœur, con vistas a toda la ciudad." },
      { name: "Saint-Germain", text: "Elegante y tranquilo, cerca del Sena y los grandes museos." },
    ],
    safety: "Ciudad segura. Cuidado con los carteristas en el metro, la Torre Eiffel, el Louvre y Montmartre, y no firmes «peticiones» ni aceptes pulseras en la calle.",
    plugs: { types: "Tipo C y E (los enchufes españoles funcionan)", voltage: "230 V", adapter: false },
    words: [
      { word: "Flâner", meaning: "Pasear sin rumbo, por el puro placer de mirar la ciudad." },
      { word: "Bonjour", meaning: "Salúdalo siempre al entrar en una tienda o un bar: no decirlo se considera de mala educación." },
      { word: "Apéro", meaning: "El aperitivo de antes de cenar, con algo de beber y de picar." },
      { word: "Bof", meaning: "«Meh»: ni fu ni fa." },
    ],
    facts: [
      "Puedes pedir «une carafe d'eau»: una jarra de agua del grifo, gratis en cualquier restaurante.",
      "Se cena pronto: muchas cocinas cierran a las 22:00.",
      "El servicio está incluido en la cuenta; la propina es voluntaria.",
      "La Torre Eiffel se construyó para estar solo 20 años.",
    ],
  },
  roma: {
    neighborhoods: [
      { name: "Centro histórico", text: "Panteón, Piazza Navona y la Fontana di Trevi, todo a pie." },
      { name: "Trastevere", text: "Callejuelas con encanto y las mejores trattorias para cenar." },
      { name: "Monti", text: "Barrio bohemio junto al Coliseo, con tiendas y bares pequeños." },
      { name: "Prati", text: "Zona tranquila y ordenada al lado del Vaticano." },
    ],
    safety: "Ciudad segura. Cuidado con los carteristas en el metro, el autobús 64, Termini y los monumentos más visitados; usa solo taxis blancos oficiales.",
    plugs: { types: "Tipo C, F y L (algunos enchufes antiguos de tres clavijas en línea)", voltage: "230 V", adapter: false },
    words: [
      { word: "Allora", meaning: "«Entonces», «a ver»: la muletilla que oirás en cada frase." },
      { word: "Boh", meaning: "«Ni idea», dicho con un encogimiento de hombros." },
      { word: "Dolce far niente", meaning: "El placer de no hacer nada." },
      { word: "Daje", meaning: "«¡Vamos!» en romano, para animar." },
    ],
    facts: [
      "El capuchino se toma solo por la mañana; después de comer se pide un espresso.",
      "El café tomado de pie en la barra cuesta menos que sentado en la mesa.",
      "Las fuentes de la calle, los «nasoni», dan agua potable gratis.",
      "En muchos restaurantes se cobra el «coperto», un pequeño cargo por cubierto.",
      "Para entrar en las iglesias hay que llevar hombros y rodillas cubiertos.",
    ],
  },
  madrid: {
    neighborhoods: [
      { name: "Sol y Barrio de las Letras", text: "El centro: museos, teatros y tapas a un paso." },
      { name: "La Latina", text: "Cañas, terrazas y el Rastro los domingos." },
      { name: "Malasaña y Chueca", text: "Tiendas, cafés y la mejor vida nocturna." },
      { name: "Retiro y Salamanca", text: "Zona elegante y tranquila junto al parque." },
    ],
    safety: "Ciudad muy segura. Atención a los carteristas en Sol, Gran Vía, el Rastro y el metro en hora punta.",
    plugs: EU_PLUG,
    words: [
      { word: "Tardeo", meaning: "Salir de cañas y de fiesta por la tarde en vez de por la noche." },
      { word: "Mazo", meaning: "Mucho: «mola mazo»." },
      { word: "Caña", meaning: "Vaso pequeño de cerveza de grifo." },
      { word: "Gato", meaning: "Así se llama a los madrileños de toda la vida." },
    ],
    facts: [
      "Se come hacia las 14:30 y se cena a partir de las 21:30.",
      "Sobrino de Botín (1725) está reconocido como el restaurante más antiguo del mundo.",
      "El kilómetro cero de las carreteras de España está en la Puerta del Sol.",
      "El agua del grifo es de las mejores del país.",
    ],
  },
  croacia: {
    neighborhoods: [
      { name: "Ciudad vieja", text: "Dentro de las murallas: calles de piedra, iglesias y restaurantes." },
      { name: "Ploče", text: "Al este de la muralla, con las mejores vistas y la playa de Banje." },
      { name: "Lapad", text: "Zona tranquila con playas, paseo marítimo y hoteles familiares." },
      { name: "Gruž", text: "El puerto: ferris a las islas y mercado local." },
    ],
    safety: "Destino muy seguro. En verano hace mucho calor y hay aglomeraciones cuando llegan cruceros: madruga para subir a la muralla y lleva agua y calzado para rocas.",
    plugs: EU_PLUG,
    words: [
      { word: "Bok", meaning: "Hola y adiós." },
      { word: "Hvala", meaning: "Gracias." },
      { word: "Pomalo", meaning: "«Con calma»: la filosofía de vida de la costa dálmata." },
      { word: "Živjeli", meaning: "¡Salud!, para brindar." },
    ],
    facts: [
      "Croacia usa el euro desde 2023.",
      "La corbata nació aquí: «cravate» viene de «croata».",
      "Las murallas de Dubrovnik miden casi 2 km y se pueden recorrer enteras.",
      "Aquí se rodó Desembarco del Rey, de Juego de Tronos.",
      "Las playas son de roca y piedra: unos escarpines vienen muy bien.",
    ],
  },
  praga: {
    neighborhoods: [
      { name: "Ciudad Vieja (Staré Město)", text: "La plaza del reloj astronómico y las calles medievales." },
      { name: "Malá Strana", text: "Barrio barroco bajo el castillo, tranquilo y con encanto." },
      { name: "Nové Město", text: "Plaza de Wenceslao, tiendas y vida nocturna." },
      { name: "Vinohrady", text: "Barrio residencial con cafés y restaurantes a buen precio." },
    ],
    safety: "Ciudad segura. Cuidado con los carteristas en el puente de Carlos y el tranvía 22, y con los taxis sin taxímetro: pide el transporte por aplicación.",
    plugs: { types: "Tipo C y E (los enchufes españoles funcionan)", voltage: "230 V", adapter: false },
    words: [
      { word: "Ahoj", meaning: "Hola, y se pronuncia «ahoi», como los marineros." },
      { word: "Na zdraví", meaning: "¡Salud!, para brindar." },
      { word: "Pivo", meaning: "Cerveza: la palabra más útil del viaje." },
      { word: "Pohoda", meaning: "Estar a gusto y sin preocupaciones." },
    ],
    facts: [
      "Chequia es el país que más cerveza bebe por persona del mundo; muchas veces cuesta menos que el agua.",
      "Al brindar hay que mirarse a los ojos.",
      "El reloj astronómico funciona desde 1410.",
      "En el tranvía y el metro hay que validar el billete al subir: las multas son frecuentes.",
    ],
  },
  marrakech: {
    neighborhoods: [
      { name: "Medina", text: "El casco antiguo: zocos, riads y la plaza Jemaa el-Fna." },
      { name: "Kasbah y Mellah", text: "Palacios, las tumbas saadíes y el antiguo barrio judío." },
      { name: "Gueliz", text: "La ciudad nueva: tiendas, cafés y restaurantes modernos." },
      { name: "Hivernage", text: "Hoteles con jardín y locales de noche." },
    ],
    safety: "Destino seguro para viajar. Acuerda el precio del taxi antes de subir, rechaza con amabilidad a los guías que se ofrecen por la calle, bebe agua embotellada y viste con ropa que cubra hombros y rodillas en la medina.",
    plugs: { types: "Tipo C y E (los enchufes españoles funcionan)", voltage: "220 V", adapter: false },
    words: [
      { word: "Salam aleikum", meaning: "«La paz sea contigo»: el saludo de siempre." },
      { word: "Shukran", meaning: "Gracias." },
      { word: "La, shukran", meaning: "«No, gracias»: muy útil en los zocos." },
      { word: "Inshallah", meaning: "«Si Dios quiere»: ya se verá." },
      { word: "Yallah", meaning: "¡Vamos!" },
    ],
    facts: [
      "Es una hora menos que en la España peninsular.",
      "Regatear en los zocos es parte del juego: empieza por la mitad del precio que te piden.",
      "El té a la menta se sirve desde muy alto para que haga espuma; rechazarlo es de mala educación.",
      "El viernes es el día sagrado y algunos comercios cierran a mediodía.",
      "Pide permiso antes de hacer fotos a la gente.",
    ],
  },
};

/** Datos prácticos del destino; `null` si aún no los tenemos. */
export function destinationInfo(destId: string): DestinationInfo | null {
  return INFO[destId] ?? null;
}

const plain = (value: string) => value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
/** Otros nombres con los que se puede buscar un destino. */
const ALIASES: Record<string, string[]> = { croacia: ["split"], praga: ["chequia"], londres: ["inglaterra"] };

/** Busca el destino por ciudad o país escritos a mano ("londres", "Reino Unido", "Dubrovnik, Croacia"). */
export function findDestination(query: string): (typeof destinations)[number] | undefined {
  const parts = query.split(",").map(plain).filter((part) => part.length >= 3);
  const names = (d: (typeof destinations)[number]) => [d.city, d.country, d.id, ...(ALIASES[d.id] ?? [])].map(plain);
  return destinations.find((d) => parts.some((part) => names(d).includes(part))) ?? destinations.find((d) => parts.some((part) => names(d).some((name) => name.startsWith(part))));
}

/** Texto de la moneda del destino: el euro o la moneda local con su cambio orientativo. */
export function destinationMoney(country: string): { name: string; change: string | null; where: string | null } {
  const currency = currencyFor(country);
  if (!currency) return { name: "Euro (€)", change: null, where: null };
  const summary = currencySummary(currency);
  return { name: summary.name, change: `${summary.change} (cambio orientativo)`, where: currency.where };
}

/** Texto del enchufe con el aviso de adaptador. */
export function plugText(plugs: DestinationInfo["plugs"]): string {
  return `${plugs.types} · ${plugs.voltage}. ${plugs.adapter ? "Necesitas adaptador." : "No necesitas adaptador."}`;
}

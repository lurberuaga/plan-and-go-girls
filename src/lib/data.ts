import type { IconName } from "./icons";
import type { PhotoKey } from "./photos";

export type Review = { name: string; when: string; stars: number; title: string; text: string };

export type Place = {
  id: string;
  name: string;
  city: string;
  category: string;
  price: number;
  rating: number;
  phone: string;
  address: string;
  hours: string[];
  image: PhotoKey;
  tags: string[];
  /** Valores para los filtros, por grupo (cocina, dieta, servicios…). */
  facets: Record<string, string[]>;
  description: string;
  reviews: Review[];
};

export const restaurants: Place[] = [
  {
    id: "trattoria-la-piazza",
    name: "Trattoria La Piazza",
    city: "Madrid, España",
    category: "Italiana",
    price: 25,
    rating: 4.8,
    phone: "+34 915 223 445",
    address: "Calle de las Huertas, 15, 28012 Madrid",
    hours: ["Lunes a viernes · 13:00 – 23:30", "Sábados y domingos · 13:00 – 00:30"],
    image: "restTrattoria",
    tags: ["vegetariano", "familias"],
    facets: {"alergenos": ["Sin frutos secos", "Sin marisco"], "cocina": ["Italiana"], "dieta": ["Vegetariano"], "comida": ["Comida", "Cena"], "ambiente": ["Familiar", "Con amigos"], "servicios": ["Reserva online", "Menú infantil", "Accesible"]},
    description: "Pasta fresca hecha cada mañana y pizzas al horno de leña en pleno Barrio de las Letras.",
    reviews: [
      { name: "María G.", when: "Hace 2 semanas", stars: 5, title: "La mejor carbonara", text: "Ambiente acogedor y un servicio de diez. Repetiremos seguro." },
      { name: "Javier R.", when: "Hace 1 mes", stars: 4, title: "Muy buena relación calidad-precio", text: "Raciones generosas. Hay que reservar el fin de semana." },
    ],
  },
  {
    id: "the-golden-hind",
    name: "The Golden Hind",
    city: "Londres, Reino Unido",
    category: "Británica",
    price: 18,
    rating: 4.6,
    phone: "+44 20 7486 3644",
    address: "73 Marylebone Ln, London W1U 2PN",
    hours: ["Lunes a sábado · 12:00 – 22:00", "Domingo · cerrado"],
    image: "restPub",
    tags: ["económico"],
    facets: {"alergenos": ["Sin huevo"], "cocina": ["Británica"], "dieta": ["Sin lactosa"], "comida": ["Comida", "Cena"], "ambiente": ["Tranquilo"], "servicios": ["Para llevar", "Pet friendly"]},
    description: "El fish & chips más famoso de Marylebone, desde 1914.",
    reviews: [
      { name: "Lucía P.", when: "Hace 3 días", stars: 5, title: "Auténtico", text: "Pescado crujiente y patatas perfectas. Imprescindible en Londres." },
      { name: "Tom H.", when: "Hace 2 semanas", stars: 4, title: "Clásico", text: "Lleno de gente local, buena señal." },
    ],
  },
  {
    id: "le-petit-clerc",
    name: "Le Petit Clerc",
    city: "París, Francia",
    category: "Francesa",
    price: 32,
    rating: 4.7,
    phone: "+33 1 42 33 12 45",
    address: "12 Rue de la Huchette, 75005 Paris",
    hours: ["Todos los días · 12:00 – 23:00"],
    image: "restBistro",
    tags: ["vegetariano", "sin gluten"],
    facets: {"alergenos": ["Sin frutos secos", "Sin soja", "Sin pescado"], "cocina": ["Francesa"], "dieta": ["Vegetariano", "Sin gluten"], "comida": ["Brunch", "Comida", "Cena"], "ambiente": ["Romántico", "Tranquilo"], "servicios": ["Terraza", "Reserva online", "Wifi"]},
    description: "Bistró de toda la vida junto a Notre-Dame, con menú del día y terraza.",
    reviews: [
      { name: "Ana M.", when: "Hace 1 semana", stars: 5, title: "Encantador", text: "La sopa de cebolla y el crème brûlée, de otro nivel." },
    ],
  },
  {
    id: "pizzeria-da-enzo",
    name: "Pizzería Da Enzo",
    city: "Roma, Italia",
    category: "Pizzería",
    price: 15,
    rating: 4.9,
    phone: "+39 06 581 2260",
    address: "Via dei Vascellari, 29, 00153 Roma",
    hours: ["Lunes a sábado · 12:30 – 15:00 / 19:00 – 23:00"],
    image: "restPizza",
    tags: ["económico", "vegetariano", "vegano"],
    facets: {"alergenos": ["Sin marisco", "Sin huevo"], "cocina": ["Italiana", "Pizzería"], "dieta": ["Vegetariano", "Vegano"], "comida": ["Comida", "Cena"], "ambiente": ["Animado", "Con amigos"], "servicios": ["Terraza", "Para llevar"]},
    description: "Cocina romana tradicional en el corazón del Trastevere.",
    reviews: [
      { name: "Carlos D.", when: "Hace 5 días", stars: 5, title: "Merece la cola", text: "La cacio e pepe es la mejor que he probado." },
    ],
  },
  {
    id: "taberna-el-sur",
    name: "Taberna El Sur",
    city: "Madrid, España",
    category: "Española",
    price: 20,
    rating: 4.5,
    phone: "+34 915 274 006",
    address: "Calle de Torrecilla del Leal, 12, 28012 Madrid",
    hours: ["Todos los días · 12:00 – 01:00"],
    image: "actTapas",
    tags: ["económico"],
    facets: {"alergenos": ["Sin soja"], "cocina": ["Española"], "dieta": ["Vegetariano", "Sin gluten"], "comida": ["Comida", "Cena", "Tardeo"], "ambiente": ["Animado", "Con amigos"], "servicios": ["Terraza", "Pet friendly"]},
    description: "Raciones caseras, vermut de grifo y terraza en Lavapiés.",
    reviews: [
      { name: "Nerea C.", when: "Hace 6 días", stars: 5, title: "Tortilla de diez", text: "Barato, rico y con muy buen ambiente." },
    ],
  },
  {
    id: "dishoom-covent-garden",
    name: "Dishoom Covent Garden",
    city: "Londres, Reino Unido",
    category: "Asiática",
    price: 28,
    rating: 4.8,
    phone: "+44 20 7420 9320",
    address: "12 Upper St Martin's Ln, London WC2H 9FB",
    hours: ["Lunes a viernes · 08:00 – 23:00", "Fines de semana · 09:00 – 23:00"],
    image: "restBistro",
    tags: ["vegetariano"],
    facets: {"alergenos": ["Sin frutos secos", "Sin pescado", "Sin sésamo"], "cocina": ["Asiática"], "dieta": ["Vegetariano", "Vegano", "Halal", "Sin gluten"], "comida": ["Desayuno", "Brunch", "Comida", "Cena"], "ambiente": ["Animado", "Con amigos"], "servicios": ["Reserva online", "Accesible", "Wifi", "Menú infantil"]},
    description: "Café de Bombay con el mejor desayuno de naan de Londres.",
    reviews: [
      { name: "Raquel T.", when: "Hace 2 días", stars: 5, title: "Imprescindible", text: "El chai y el bacon naan, increíbles. Hay cola, pero merece la pena." },
    ],
  },
  {
    id: "time-out-market",
    name: "Time Out Market",
    city: "Lisboa, Portugal",
    category: "Portuguesa",
    price: 18,
    rating: 4.6,
    phone: "+351 21 395 1274",
    address: "Av. 24 de Julho 49, 1200-479 Lisboa",
    hours: ["Todos los días · 10:00 – 00:00"],
    image: "lisboa",
    tags: ["económico", "familias"],
    facets: {"alergenos": ["Sin marisco", "Sin mostaza"], "cocina": ["Portuguesa", "Española", "Asiática"], "dieta": ["Vegetariano", "Vegano", "Sin gluten", "Sin lactosa"], "comida": ["Comida", "Cena", "Tardeo"], "ambiente": ["Familiar", "Animado", "Con amigos"], "servicios": ["Para llevar", "Accesible", "Wifi", "Menú infantil"]},
    description: "Mercado gastronómico con los mejores chefs de Lisboa bajo un mismo techo.",
    reviews: [
      { name: "Iker M.", when: "Hace 3 semanas", stars: 4, title: "Para todos los gustos", text: "Perfecto si vais en grupo y cada uno quiere algo distinto." },
    ],
  },
  {
    id: "sushi-kanpai",
    name: "Sushi Kanpai",
    city: "París, Francia",
    category: "Asiática",
    price: 42,
    rating: 4.5,
    phone: "+33 1 40 26 18 03",
    address: "8 Rue de Montorgueil, 75001 Paris",
    hours: ["Martes a domingo · 19:00 – 23:30"],
    image: "restBistro",
    tags: [],
    facets: {"alergenos": ["Sin huevo", "Sin frutos secos"], "cocina": ["Asiática"], "dieta": ["Sin lactosa", "Sin gluten"], "comida": ["Cena"], "ambiente": ["Romántico", "Tranquilo"], "servicios": ["Reserva online"]},
    description: "Barra de sushi omakase con pescado del día y sake japonés.",
    reviews: [
      { name: "Clara V.", when: "Hace 1 mes", stars: 5, title: "Una experiencia", text: "Pide el menú del chef, no te arrepentirás." },
    ],
  },
];

export const activities: Place[] = [
  {
    id: "sagrada-familia",
    name: "Visita guiada a la Sagrada Familia",
    city: "Barcelona, España",
    category: "Cultura",
    price: 33,
    rating: 4.9,
    phone: "+34 932 080 414",
    address: "Carrer de Mallorca, 401, 08013 Barcelona",
    hours: ["Todos los días · 9:00 – 18:00", "Duración · 1 h 30 min"],
    image: "actSagrada",
    tags: ["cultura", "familias"],
    facets: {"tipo": ["Cultura"], "duracion": ["Menos de 2 h"], "momento": ["Mañana", "Tarde"], "dias": ["Entre semana", "Fin de semana"], "idioma": ["Español", "Inglés", "Francés"], "para": ["En pareja", "Familias con niños", "Grupos", "Solo/a"], "extras": ["Sin colas", "Accesible", "Cancelación gratuita"]},
    description: "Recorre la obra maestra de Gaudí con guía oficial y acceso sin colas.",
    reviews: [
      { name: "Elena S.", when: "Hace 1 semana", stars: 5, title: "Impresionante", text: "La guía lo explicó todo genial. Las vidrieras, una maravilla." },
      { name: "Pablo V.", when: "Hace 3 semanas", stars: 5, title: "Sin colas", text: "Merece mucho la pena con guía." },
    ],
  },
  {
    id: "surf-somo",
    name: "Clase de surf en Somo",
    city: "Cantabria, España",
    category: "Aventura",
    price: 39,
    rating: 4.7,
    phone: "+34 942 510 077",
    address: "Playa de Somo, 39140 Cantabria",
    hours: ["Todos los días · 10:00 – 12:00 / 16:00 – 18:00"],
    image: "actSurf",
    tags: ["aventura", "deporte"],
    facets: {"tipo": ["Aventura", "Deporte", "Naturaleza"], "duracion": ["2-4 h"], "momento": ["Mañana", "Tarde"], "dias": ["Entre semana", "Fin de semana"], "idioma": ["Español", "Inglés"], "para": ["Solo/a", "En pareja", "Grupos"], "extras": ["Material incluido", "Cancelación gratuita"]},
    description: "Bautismo de surf con monitores titulados, tabla y neopreno incluidos.",
    reviews: [
      { name: "Irene L.", when: "Hace 4 días", stars: 5, title: "¡Me puse de pie!", text: "Monitores pacientes y muy divertidos." },
    ],
  },
  {
    id: "ruta-tapas",
    name: "Ruta de tapas por el centro",
    city: "Madrid, España",
    category: "Gastronomía",
    price: 30,
    rating: 4.8,
    phone: "+34 910 555 210",
    address: "Plaza Mayor, 28012 Madrid",
    hours: ["Jueves a sábado · 19:30", "Duración · 3 h"],
    image: "actTapas",
    tags: ["gastronomía", "noche"],
    facets: {"tipo": ["Gastronomía", "Ocio nocturno"], "duracion": ["2-4 h"], "momento": ["Noche"], "dias": ["Entre semana", "Fin de semana"], "idioma": ["Español", "Inglés"], "para": ["En pareja", "Grupos", "Solo/a"], "extras": ["Comida incluida"]},
    description: "Cuatro bares con historia, ocho tapas y bebida incluida.",
    reviews: [
      { name: "Sara B.", when: "Hace 2 semanas", stars: 5, title: "Planazo", text: "Bares que nunca habría encontrado sola." },
    ],
  },
  {
    id: "taller-cocina",
    name: "Taller de cocina para familias",
    city: "Roma, Italia",
    category: "Familias",
    price: 22,
    rating: 4.6,
    phone: "+39 06 444 0190",
    address: "Via Cavour, 120, 00184 Roma",
    hours: ["Sábados y domingos · 11:00", "Duración · 2 h"],
    image: "actCooking",
    tags: ["familias", "gastronomía"],
    facets: {"tipo": ["Gastronomía", "Familias"], "duracion": ["Menos de 2 h"], "momento": ["Mañana"], "dias": ["Fin de semana"], "idioma": ["Italiano", "Inglés"], "para": ["Familias con niños"], "extras": ["Comida incluida", "Material incluido", "Accesible"]},
    description: "Aprende a hacer pasta fresca y tiramisú con tus peques.",
    reviews: [
      { name: "Marta F.", when: "Hace 1 mes", stars: 4, title: "A los niños les encantó", text: "Muy bien organizado y nos llevamos las recetas." },
    ],
  },
  {
    id: "free-tour-londres",
    name: "Free tour por el Londres clásico",
    city: "Londres, Reino Unido",
    category: "Cultura",
    price: 0,
    rating: 4.7,
    phone: "+44 20 3290 1187",
    address: "Trafalgar Square, London WC2N 5DN",
    hours: ["Todos los días · 10:00 / 15:00", "Duración · 2 h 30 min"],
    image: "londres",
    tags: ["cultura"],
    facets: {"tipo": ["Cultura"], "duracion": ["2-4 h"], "momento": ["Mañana", "Tarde"], "dias": ["Entre semana", "Fin de semana"], "idioma": ["Español", "Inglés"], "para": ["Solo/a", "En pareja", "Grupos", "Familias con niños"], "extras": ["Cancelación gratuita", "Accesible"]},
    description: "Big Ben, Westminster y Buckingham con guía en español. Pagas lo que quieras.",
    reviews: [
      { name: "Alba R.", when: "Hace 1 semana", stars: 5, title: "Guía genial", text: "Muchísimas anécdotas, se pasa volando." },
    ],
  },
  {
    id: "kayak-tajo",
    name: "Kayak al atardecer por el Tajo",
    city: "Lisboa, Portugal",
    category: "Naturaleza",
    price: 35,
    rating: 4.8,
    phone: "+351 91 223 4410",
    address: "Doca de Belém, 1400-038 Lisboa",
    hours: ["Todos los días · 17:30", "Duración · 2 h"],
    image: "lisboa",
    tags: ["aventura"],
    facets: {"tipo": ["Naturaleza", "Aventura", "Deporte"], "duracion": ["2-4 h"], "momento": ["Tarde"], "dias": ["Entre semana", "Fin de semana"], "idioma": ["Inglés", "Español"], "para": ["En pareja", "Grupos", "Solo/a"], "extras": ["Material incluido", "Cancelación gratuita"]},
    description: "Rema bajo el puente 25 de Abril con vistas a la Torre de Belém.",
    reviews: [
      { name: "Hugo P.", when: "Hace 2 semanas", stars: 5, title: "Atardecer de película", text: "Monitores muy majos y fotos incluidas." },
    ],
  },
  {
    id: "musical-west-end",
    name: "Musical en el West End",
    city: "Londres, Reino Unido",
    category: "Ocio nocturno",
    price: 65,
    rating: 4.9,
    phone: "+44 20 7087 7500",
    address: "Shaftesbury Ave, London W1D 7EZ",
    hours: ["Martes a domingo · 19:30", "Duración · 2 h 45 min"],
    image: "londres",
    tags: ["noche"],
    facets: {"tipo": ["Ocio nocturno", "Cultura"], "duracion": ["2-4 h"], "momento": ["Noche"], "dias": ["Entre semana", "Fin de semana"], "idioma": ["Inglés"], "para": ["En pareja", "Familias con niños", "Grupos"], "extras": ["Accesible", "Sin colas"]},
    description: "Entradas para los grandes musicales: El Rey León, Wicked o Los Miserables.",
    reviews: [
      { name: "Paula N.", when: "Hace 4 días", stars: 5, title: "Se me puso la piel de gallina", text: "Los asientos del anfiteatro tienen muy buena vista." },
    ],
  },
  {
    id: "bici-retiro",
    name: "Ruta en bici por Madrid Río y el Retiro",
    city: "Madrid, España",
    category: "Deporte",
    price: 25,
    rating: 4.6,
    phone: "+34 911 234 567",
    address: "Puerta de Alcalá, 28001 Madrid",
    hours: ["Todos los días · 10:00", "Duración · Día completo con paradas"],
    image: "madrid",
    tags: ["deporte", "familias"],
    facets: {"tipo": ["Deporte", "Naturaleza", "Familias"], "duracion": ["Día completo"], "momento": ["Mañana", "Tarde"], "dias": ["Fin de semana"], "idioma": ["Español", "Inglés"], "para": ["Familias con niños", "Grupos", "Solo/a"], "extras": ["Material incluido", "Comida incluida", "Recogida en hotel"]},
    description: "Pedalea por los parques de Madrid con picnic incluido.",
    reviews: [
      { name: "Óscar L.", when: "Hace 3 semanas", stars: 4, title: "Muy completa", text: "Ideal para ir con niños, las bicis están nuevas." },
    ],
  },
];

/** Más actividades por destino, en formato corto: [id, nombre, ciudad, tipos, precio, nota, horario, duración, momento, para, foto, descripción]. */
type Short = [string, string, string, string[], number, number, string, "Menos de 2 h" | "2-4 h" | "Día completo", string[], string[], PhotoKey, string];
const moreActivities: Short[] = [
  ["london-eye", "London Eye al atardecer", "Londres, Reino Unido", ["Cultura", "Familias"], 38, 4.6, "Todos los días · 10:00 – 20:30", "Menos de 2 h", ["Tarde", "Noche"], ["En pareja", "Familias con niños", "Grupos", "Solo/a"], "londres", "Sube a la noria más famosa de Europa y mira Londres desde 135 metros."],
  ["harry-potter-studios", "Estudios de Harry Potter", "Londres, Reino Unido", ["Familias", "Cultura"], 62, 4.9, "Todos los días · 9:00 – 18:00", "Día completo", ["Mañana", "Tarde"], ["Familias con niños", "Grupos", "En pareja"], "londres", "Recorre los decorados originales, el Gran Comedor y el callejón Diagon. Bus incluido."],
  ["camden-street-food", "Ruta de comida callejera por Camden", "Londres, Reino Unido", ["Gastronomía"], 45, 4.7, "Jueves a domingo · 12:00", "2-4 h", ["Mañana", "Tarde"], ["Solo/a", "En pareja", "Grupos"], "londres", "Seis paradas para probar lo mejor del mercado de Camden con guía local."],
  ["tamesis-crucero", "Crucero por el Támesis", "Londres, Reino Unido", ["Naturaleza", "Familias"], 19, 4.5, "Todos los días · cada 40 min", "Menos de 2 h", ["Mañana", "Tarde"], ["Familias con niños", "En pareja", "Solo/a"], "londres", "De Westminster a Greenwich viendo la Torre de Londres y el Tower Bridge desde el agua."],
  ["pub-crawl-soho", "Ruta de pubs por el Soho", "Londres, Reino Unido", ["Ocio nocturno"], 22, 4.4, "Miércoles a sábado · 20:00", "2-4 h", ["Noche"], ["Solo/a", "Grupos"], "londres", "Cuatro pubs y una discoteca con un grupo de viajeros de todo el mundo."],
  ["tranvia-28", "Lisboa en tranvía histórico", "Lisboa, Portugal", ["Cultura"], 24, 4.6, "Todos los días · 9:30 / 15:00", "Menos de 2 h", ["Mañana", "Tarde"], ["En pareja", "Familias con niños", "Solo/a"], "lisboa", "Alfama, Graça y los miradores a bordo de un tranvía amarillo con audioguía."],
  ["sintra-excursion", "Excursión a Sintra y Cascais", "Lisboa, Portugal", ["Cultura", "Naturaleza"], 59, 4.8, "Todos los días · 8:30", "Día completo", ["Mañana", "Tarde"], ["En pareja", "Grupos", "Familias con niños"], "lisboa", "Palacio da Pena, Quinta da Regaleira y la costa de Cascais en un día."],
  ["fado-alfama", "Cena con fado en Alfama", "Lisboa, Portugal", ["Ocio nocturno", "Gastronomía"], 48, 4.7, "Todos los días · 20:00", "2-4 h", ["Noche"], ["En pareja", "Grupos"], "lisboa", "Menú portugués y fado en directo en una casa tradicional."],
  ["surf-caparica", "Clase de surf en Costa da Caparica", "Lisboa, Portugal", ["Deporte", "Aventura"], 40, 4.7, "Todos los días · 10:00 / 15:00", "2-4 h", ["Mañana", "Tarde"], ["Solo/a", "Grupos", "En pareja"], "actSurf", "Clase para principiantes con tabla, neopreno y traslado desde Lisboa."],
  ["louvre-guiada", "Visita guiada al Louvre", "París, Francia", ["Cultura"], 55, 4.8, "Miércoles a lunes · 9:30 / 14:00", "2-4 h", ["Mañana", "Tarde"], ["En pareja", "Solo/a", "Grupos"], "paris", "La Gioconda, la Venus de Milo y las joyas del museo sin perderte y sin colas."],
  ["sena-crucero", "Crucero por el Sena", "París, Francia", ["Naturaleza", "Familias"], 17, 4.6, "Todos los días · cada 30 min", "Menos de 2 h", ["Tarde", "Noche"], ["En pareja", "Familias con niños", "Solo/a"], "paris", "La Torre Eiffel, Notre Dame y los puentes de París iluminados."],
  ["disneyland-paris", "Entrada a Disneyland Paris", "París, Francia", ["Familias"], 89, 4.7, "Todos los días · 9:30 – 22:00", "Día completo", ["Mañana", "Tarde", "Noche"], ["Familias con niños", "Grupos"], "paris", "Un día en los dos parques con traslado desde el centro."],
  ["montmartre-tour", "Paseo por Montmartre", "París, Francia", ["Cultura"], 20, 4.7, "Todos los días · 11:00 / 17:00", "Menos de 2 h", ["Mañana", "Tarde"], ["Solo/a", "En pareja", "Grupos"], "paris", "El barrio de los artistas, el Sacré-Cœur y el Moulin Rouge con guía en español."],
  ["coliseo-foro", "Coliseo, Foro y Palatino", "Roma, Italia", ["Cultura"], 49, 4.8, "Todos los días · 9:00 / 13:30", "2-4 h", ["Mañana", "Tarde"], ["En pareja", "Solo/a", "Grupos", "Familias con niños"], "roma", "Entra sin colas a la arena del Coliseo y recorre la Roma imperial."],
  ["vaticano-sixtina", "Museos Vaticanos y Capilla Sixtina", "Roma, Italia", ["Cultura"], 58, 4.8, "Lunes a sábado · 8:30 / 14:00", "2-4 h", ["Mañana", "Tarde"], ["En pareja", "Solo/a", "Grupos"], "roma", "Las estancias de Rafael, la Capilla Sixtina y la basílica de San Pedro."],
  ["vespa-roma", "Roma en Vespa", "Roma, Italia", ["Aventura"], 75, 4.9, "Todos los días · 10:00 / 16:00", "2-4 h", ["Mañana", "Tarde"], ["En pareja", "Solo/a"], "roma", "Recorre las siete colinas como en una película, con conductor o por tu cuenta."],
  ["trastevere-food", "Ruta gastronómica por Trastevere", "Roma, Italia", ["Gastronomía"], 52, 4.8, "Todos los días · 18:30", "2-4 h", ["Tarde", "Noche"], ["En pareja", "Grupos", "Solo/a"], "restPizza", "Supplì, pasta, pizza al taglio y helado artesano en el barrio más animado."],
  ["prado-guiada", "Visita guiada al Museo del Prado", "Madrid, España", ["Cultura"], 32, 4.8, "Lunes a sábado · 10:00 / 16:00", "Menos de 2 h", ["Mañana", "Tarde"], ["En pareja", "Solo/a", "Grupos"], "madrid", "Velázquez, Goya y El Bosco con un guía experto en arte."],
  ["bernabeu-tour", "Tour del Bernabéu", "Madrid, España", ["Deporte", "Familias"], 35, 4.6, "Todos los días · 9:30 – 19:00", "Menos de 2 h", ["Mañana", "Tarde"], ["Familias con niños", "Grupos", "Solo/a"], "madrid", "El museo, los trofeos y las vistas del estadio del Real Madrid."],
  ["flamenco-madrid", "Espectáculo de flamenco", "Madrid, España", ["Ocio nocturno", "Cultura"], 39, 4.7, "Todos los días · 19:00 / 21:00", "Menos de 2 h", ["Noche"], ["En pareja", "Grupos", "Solo/a"], "madrid", "Cante, baile y guitarra en un tablao del centro, con una bebida."],
  ["toledo-excursion", "Excursión a Toledo", "Madrid, España", ["Cultura"], 45, 4.7, "Todos los días · 9:00", "Día completo", ["Mañana", "Tarde"], ["En pareja", "Familias con niños", "Grupos"], "madrid", "La ciudad de las tres culturas a una hora de Madrid, con visita guiada."],
  ["warner-madrid", "Entrada al Parque Warner", "Madrid, España", ["Familias", "Aventura"], 42, 4.5, "Fines de semana · 11:30 – 22:00", "Día completo", ["Mañana", "Tarde"], ["Familias con niños", "Grupos"], "madrid", "Montañas rusas y espectáculos para todas las edades."],
  ["park-guell", "Park Güell con guía", "Barcelona, España", ["Cultura", "Naturaleza"], 26, 4.7, "Todos los días · 9:30 / 16:30", "Menos de 2 h", ["Mañana", "Tarde"], ["En pareja", "Familias con niños", "Solo/a"], "actSagrada", "El parque más colorido de Gaudí, con entrada reservada."],
  ["velero-barcelona", "Paseo en velero al atardecer", "Barcelona, España", ["Aventura", "Naturaleza"], 49, 4.8, "Todos los días · 18:30", "Menos de 2 h", ["Tarde"], ["En pareja", "Grupos"], "actSurf", "Navega frente a la Barceloneta con una copa de cava."],
  ["castillo-praga", "Castillo de Praga y Barrio Pequeño", "Praga", ["Cultura"], 34, 4.7, "Todos los días · 10:00 / 14:00", "2-4 h", ["Mañana", "Tarde"], ["En pareja", "Solo/a", "Grupos"], "praga", "La catedral de San Vito, el Callejón del Oro y el puente de Carlos."],
  ["cerveza-praga", "Cata de cervezas checas", "Praga", ["Gastronomía", "Ocio nocturno"], 29, 4.6, "Todos los días · 18:00", "Menos de 2 h", ["Tarde", "Noche"], ["Grupos", "Solo/a", "En pareja"], "praga", "Siete cervezas artesanas con tapas locales en una cervecería histórica."],
  ["moldava-crucero", "Crucero por el Moldava", "Praga", ["Naturaleza", "Familias"], 18, 4.5, "Todos los días · cada hora", "Menos de 2 h", ["Tarde", "Noche"], ["En pareja", "Familias con niños"], "praga", "Praga desde el río, con los puentes y el castillo iluminados."],
  ["quad-palmeral", "Quad por el Palmeral", "Marrakech", ["Aventura"], 37, 4.6, "Todos los días · 9:00 / 15:00", "2-4 h", ["Mañana", "Tarde"], ["Grupos", "En pareja", "Solo/a"], "marrakech", "Ruta en quad entre palmeras con té en una casa bereber."],
  ["hammam-marrakech", "Hammam tradicional y masaje", "Marrakech", ["Naturaleza"], 44, 4.7, "Todos los días · 10:00 – 20:00", "Menos de 2 h", ["Mañana", "Tarde"], ["En pareja", "Solo/a"], "marrakech", "Baño de vapor, exfoliación con jabón negro y masaje con aceite de argán."],
  ["atlas-excursion", "Excursión al Atlas y tres valles", "Marrakech", ["Naturaleza", "Aventura"], 30, 4.7, "Todos los días · 8:30", "Día completo", ["Mañana", "Tarde"], ["Grupos", "En pareja", "Familias con niños"], "marrakech", "Pueblos bereberes, cascadas y comida casera en la montaña."],
  ["murallas-dubrovnik", "Paseo por las murallas de Dubrovnik", "Dubrovnik", ["Cultura"], 35, 4.8, "Todos los días · 8:00 – 18:30", "Menos de 2 h", ["Mañana", "Tarde"], ["En pareja", "Solo/a", "Familias con niños"], "croacia", "Dos kilómetros de muralla con las mejores vistas del Adriático."],
  ["kayak-dubrovnik", "Kayak y snorkel en Lokrum", "Dubrovnik", ["Aventura", "Deporte", "Naturaleza"], 39, 4.8, "Todos los días · 9:00 / 17:00", "2-4 h", ["Mañana", "Tarde"], ["En pareja", "Grupos", "Solo/a"], "croacia", "Rema hasta la isla de Lokrum y báñate en una cueva escondida."],
  ["muro-berlin", "Berlín y el Muro en bici", "Berlín", ["Cultura", "Deporte"], 28, 4.7, "Todos los días · 10:30", "2-4 h", ["Mañana"], ["Solo/a", "Grupos", "En pareja"], "berlin", "La East Side Gallery, Checkpoint Charlie y la Puerta de Brandeburgo sobre dos ruedas."],
  ["acropolis-guiada", "Acrópolis y Partenón con guía", "Atenas", ["Cultura"], 42, 4.8, "Todos los días · 8:30 / 17:00", "2-4 h", ["Mañana", "Tarde"], ["En pareja", "Solo/a", "Grupos", "Familias con niños"], "atenas", "Sube a la colina sagrada a primera hora, antes del calor y de la gente."],
];
const DAYS_ALL = ["Entre semana", "Fin de semana"];
for (const [id, name, city, tipo, price, rating, hours, dur, momento, para, image, description] of moreActivities) {
  const weekend = /Fines de semana|Sábados y domingos/.test(hours);
  const weekdays = hours.startsWith("Lunes a viernes");
  activities.push({
    id, name, city, category: tipo[0]!, price, rating, phone: "+34 900 100 200", address: `Punto de encuentro en el centro de ${city.split(",")[0]}`,
    hours: [hours, `Duración · ${dur === "Día completo" ? "todo el día" : dur}`], image, tags: tipo.map((t) => t.toLowerCase()),
    facets: { tipo, duracion: [dur], momento, dias: weekend ? ["Fin de semana"] : weekdays ? ["Entre semana"] : DAYS_ALL, idioma: ["Español", "Inglés"], para, extras: ["Cancelación gratuita"] },
    description,
    reviews: [{ name: "Viajera de Plan & Go", when: "Hace poco", stars: Math.round(rating), title: "Muy recomendable", text: "Bien organizado y el guía, encantador." }],
  });
}

export type Offer = {
  id: string;
  kind: "vuelo" | "oferta";
  title: string;
  subtitle: string;
  description: string;
  dates: string;
  price: number;
  before: number;
  discount: number;
  image: PhotoKey;
  /** Ofertas de vuelo: destino y fechas (mes-día) para crear el viaje ya relleno. */
  city?: string;
  country?: string;
  startMD?: string;
  endMD?: string;
};

export const flightOffers: Offer[] = [
  { id: "of-paris", kind: "vuelo", title: "París, Francia", subtitle: "Madrid → París · ida y vuelta", description: "Vuelo de ida y vuelta desde Madrid para recorrer París a tu ritmo. Seis días para combinar museos, paseos junto al Sena y barrios con encanto como Montmartre.", dates: "5-10 nov · 6 días", price: 89, before: 99, discount: 10, image: "paris", city: "París", country: "Francia", startMD: "11-05", endMD: "11-10" },
  { id: "of-rio", kind: "vuelo", title: "Río de Janeiro, Brasil", subtitle: "Madrid → Río · ida y vuelta", description: "Ida y vuelta desde Madrid para disfrutar de Río de Janeiro durante 21 días. Tiempo de sobra para sus playas, miradores, música y excursiones por los alrededores.", dates: "10-30 nov · 21 días", price: 590, before: 1070, discount: 45, image: "rio", city: "Río de Janeiro", country: "Brasil", startMD: "11-10", endMD: "11-30" },
  { id: "of-roma", kind: "vuelo", title: "Roma, Italia", subtitle: "Barcelona → Roma · ida y vuelta", description: "Escapada de cinco días desde Barcelona para descubrir la Roma clásica, pasear por Trastevere y probar su cocina. El vuelo incluye el trayecto de ida y el de vuelta.", dates: "15-19 nov · 5 días", price: 99, before: 116, discount: 15, image: "roma", city: "Roma", country: "Italia", startMD: "11-15", endMD: "11-19" },
  { id: "of-marrakech", kind: "vuelo", title: "Marrakech, Marruecos", subtitle: "Málaga → Marrakech · ida y vuelta", description: "Vuelo de ida y vuelta desde Málaga para una escapada de seis días. Una base para conocer la medina, los zocos y los jardines, o acercarte al Atlas.", dates: "1-6 dic · 6 días", price: 75, before: 110, discount: 32, image: "marrakech", city: "Marrakech", country: "Marruecos", startMD: "12-01", endMD: "12-06" },
];

export const activityOffers: Offer[] = [
  { id: "oa-tapas", kind: "oferta", title: "Ruta de tapas por Madrid", subtitle: "Bebida incluida · 3 h", description: "Recorrido de tres horas por bares con historia para probar ocho tapas y disfrutar de una bebida incluida. Una forma de conocer el centro de Madrid a través de su cocina.", dates: "Jueves a sábado", price: 30, before: 45, discount: 33, image: "actTapas", city: "Madrid", country: "España" },
  { id: "oa-surf", kind: "oferta", title: "Bautismo de surf en Cantabria", subtitle: "Material incluido · 2 h", description: "Clase de dos horas para principiantes con monitores titulados. La tabla y el neopreno están incluidos; solo tienes que llevar bañador, toalla y ganas de probar.", dates: "Todos los días", price: 39, before: 52, discount: 25, image: "actSurf", city: "Cantabria", country: "España" },
  { id: "oa-sagrada", kind: "oferta", title: "Sagrada Familia sin colas", subtitle: "Guía oficial · 1 h 30", description: "Visita de una hora y media con guía oficial y acceso sin colas. Recorre la obra de Gaudí mientras descubres el significado de sus fachadas, su interior y sus vidrieras.", dates: "Todos los días", price: 33, before: 40, discount: 18, image: "actSagrada", city: "Barcelona", country: "España" },
  { id: "oa-cocina", kind: "oferta", title: "Taller de cocina para familias", subtitle: "Roma · 2 h", description: "Taller familiar de dos horas en Roma para aprender a preparar pasta fresca y tiramisú. Una actividad participativa pensada para cocinar y comer juntos.", dates: "Fines de semana", price: 22, before: 49, discount: 55, image: "actCooking", city: "Roma", country: "Italia" },
];

export const flashOffers = [
  { id: "fl-1", icon: "bolt" as IconName, title: "Vuelos desde 49€ a Roma", text: "Solo hoy · plazas limitadas" },
  { id: "fl-2", icon: "child_care" as IconName, title: "Hoteles kids-friendly al 50%", text: "Costa del Sol · este fin de semana" },
];

export const destinations: { id: string; city: string; country: string; image: PhotoKey; title: string; text: string; bestMonths: number[] }[] = [
  { id: "lisboa", city: "Lisboa", country: "Portugal", image: "lisboa", title: "Luz atlántica, adoquines y nostalgia moderna", text: "Ideal para amantes de la fotografía, la gastronomía bohemia y los atardeceres infinitos sobre el Tajo.", bestMonths: [3, 4, 5, 6, 9, 10] },
  { id: "londres", city: "Londres", country: "Reino Unido", image: "londres", title: "Luces navideñas y paseos por el Támesis", text: "Mercadillos navideños, museos gratis y musicales en el West End.", bestMonths: [5, 6, 7, 8, 11, 12] },
  { id: "paris", city: "París", country: "Francia", image: "paris", title: "Bistrós, arte y paseos por el Sena", text: "Museos de primera, pastelerías y barrios con encanto como Montmartre.", bestMonths: [4, 5, 6, 9, 10, 12] },
  { id: "roma", city: "Roma", country: "Italia", image: "roma", title: "Historia en cada esquina y la mejor pasta", text: "El Coliseo, el Vaticano y las cenas en Trastevere.", bestMonths: [3, 4, 5, 9, 10, 11] },
  { id: "madrid", city: "Madrid", country: "España", image: "madrid", title: "Museos, terrazas y vida de barrio", text: "El Prado, el Retiro y el mejor tardeo en La Latina.", bestMonths: [3, 4, 5, 6, 9, 10, 12] },
  { id: "croacia", city: "Dubrovnik", country: "Croacia", image: "croacia", title: "Murallas de piedra sobre el Adriático", text: "Playas de agua cristalina, kayak y ferris entre islas.", bestMonths: [5, 6, 7, 8, 9] },
  { id: "praga", city: "Praga", country: "República Checa", image: "praga", title: "Cuento de torres y puentes", text: "Mercados navideños, cerveza local y paseos por el puente de Carlos.", bestMonths: [4, 5, 9, 10, 12] },
  { id: "marrakech", city: "Marrakech", country: "Marruecos", image: "marrakech", title: "Zocos, especias y riads", text: "Escapada exótica a pocas horas, perfecta en otoño e invierno.", bestMonths: [1, 2, 3, 10, 11, 12] },
];

export type HomeCategory = { label: string; icon: IconName; to: "/transporte" | "/hoteles" | "/restaurantes" | "/actividades" | "/ofertas" | "/extra/coches" | "/extra/grupo" | "/extra/transporte" | "/extra/idiomas" };
export const homeCategories: HomeCategory[] = [
  { label: "Transporte", icon: "flight_takeoff", to: "/transporte" },
  { label: "Hoteles", icon: "apartment", to: "/hoteles" },
  { label: "Restaurantes", icon: "restaurant", to: "/restaurantes" },
  { label: "Actividades", icon: "local_activity", to: "/actividades" },
  { label: "Viajes en grupo", icon: "groups", to: "/extra/grupo" },
  { label: "Ofertas", icon: "percent", to: "/ofertas" },
];

export type Flight = { id: string; airline: string; from: string; to: string; depart: string; arrive: string; duration: string; stops: string; price: number };
export function searchFlights(from: string, to: string): Flight[] {
  const f = from || "Madrid (MAD)";
  const t = to || "Londres (LHR)";
  return [
    { id: "fl-ib", airline: "Iberia", from: f, to: t, depart: "07:15", arrive: "08:40", duration: "2 h 25 min", stops: "Directo", price: 89 },
    { id: "fl-vy", airline: "Vueling", from: f, to: t, depart: "11:50", arrive: "13:20", duration: "2 h 30 min", stops: "Directo", price: 64 },
    { id: "fl-ba", airline: "British Airways", from: f, to: t, depart: "16:05", arrive: "19:45", duration: "4 h 40 min", stops: "1 escala", price: 52 },
    { id: "fl-ux", airline: "Air Europa", from: f, to: t, depart: "20:30", arrive: "21:55", duration: "2 h 25 min", stops: "Directo", price: 98 },
  ];
}

export type TransportMode = "Avión" | "Tren" | "Autobús" | "Barco";
export type TransportOption = Flight & { mode: TransportMode };
const operators: Record<TransportMode, string[]> = {
  Avión: ["Iberia", "Vueling", "Ryanair", "Air Europa"],
  Tren: ["Renfe AVE", "Ouigo", "Iryo", "Eurostar"],
  Autobús: ["Alsa", "FlixBus", "BlaBlaCar Bus"],
  Barco: ["Baleària", "Trasmed", "Brittany Ferries"],
};
const TRANSPORT_MODES: TransportMode[] = ["Avión", "Tren", "Autobús", "Barco"];
const modeBase: Record<TransportMode, { h: number; price: number }> = {
  Avión: { h: 2, price: 79 }, Tren: { h: 4, price: 45 }, Autobús: { h: 7, price: 25 }, Barco: { h: 9, price: 60 },
};
/** Resultados de ejemplo para cualquier tipo de transporte. */
export function searchTransport(mode: TransportMode, from: string, to: string): TransportOption[] {
  const f = from || "Madrid";
  const t = to || "Destino";
  const b = modeBase[mode];
  return operators[mode].map((op, i) => {
    const dep = 7 + i * 3;
    const dur = b.h + (i % 2);
    return {
      id: `${mode}-${i}`, mode, airline: op, from: f, to: t,
      depart: `${String(dep).padStart(2, "0")}:${i % 2 ? "30" : "05"}`,
      arrive: `${String((dep + dur) % 24).padStart(2, "0")}:${i % 2 ? "45" : "20"}`,
      duration: `${dur} h`, stops: i === 2 ? "1 escala" : "Directo", price: b.price + i * 12,
    };
  });
}

/** kg de CO₂ por persona y hora de viaje (valores medios orientativos, no de un trayecto concreto). */
const CO2_PER_HOUR: Record<TransportMode, number> = { Avión: 110, Tren: 6, Autobús: 3, Barco: 4 };
export type ModeComparison = { mode: TransportMode; hours: number; price: number; co2: number; badges: string[] };
/** Comparador: duración, precio desde y CO₂ aproximado de cada transporte, con quién gana en qué. */
export function compareModes(from: string, to: string): ModeComparison[] {
  const rows = TRANSPORT_MODES.map((mode) => {
    const price = Math.min(...searchTransport(mode, from, to).map((o) => o.price));
    return { mode, hours: modeBase[mode].h, price, co2: modeBase[mode].h * CO2_PER_HOUR[mode], badges: [] as string[] };
  });
  const best = (k: "hours" | "price" | "co2") => rows.reduce((a, b) => (b[k] < a[k] ? b : a));
  best("hours").badges.push("Más rápido");
  best("price").badges.push("Más barato");
  best("co2").badges.push("Menos CO₂");
  return rows;
}

/** Coche propio o de alquiler en el comparador: el gasto del coche (combustible y peajes, orientativo) y su CO₂ se reparten entre quienes viajan. */
export function carComparison(pax: number): { mode: "Coche"; hours: number; price: number; co2: number } {
  const people = Math.max(1, Math.min(pax, 5));
  return { mode: "Coche", hours: 5, price: Math.ceil(70 / people), co2: Math.round(90 / people) };
}

/** Pack de ida y vuelta: una opción de ida con su vuelta y el precio total por persona. */
export type RoundTrip = { id: string; out: TransportOption; back: TransportOption; price: number };
export function searchRoundTrips(mode: TransportMode, from: string, to: string): RoundTrip[] {
  const outs = searchTransport(mode, from, to);
  const backs = searchTransport(mode, to, from);
  return outs
    .map((out, i) => {
      const b = backs[(i + 1) % backs.length] ?? out;
      const back = { ...b, id: `${b.id}-vuelta` };
      return { id: `pack-${out.id}`, out, back, price: out.price + back.price };
    })
    .toSorted((a, b) => a.price - b.price);
}

export type Hotel = { id: string; name: string; area: string; stars: number; price: number; rating: number; facets: Record<string, string[]>; image: PhotoKey };
export function searchHotels(destination: string, image: PhotoKey): Hotel[] {
  const d = destination || "Londres";
  return [
    { id: "h1", name: `Hotel Central ${d}`, area: "Centro histórico · 0,3 km del centro", stars: 4, price: 120, rating: 4.6, image,
      facets: { tipo: ["Hotel"], ideal: ["Adults only", "Parejas"], regimen: ["Desayuno incluido"], servicios: ["Wifi gratis", "Gimnasio", "Aire acondicionado"], politica: ["Cancelación gratuita"], zona: ["Centro", "Cerca del metro"] } },
    { id: "h2", name: `Family Suites ${d}`, area: "Junto al parque · 2 km del centro", stars: 4, price: 145, rating: 4.7, image,
      facets: { tipo: ["Apartamento"], ideal: ["Kids friendly"], regimen: ["Solo alojamiento", "Desayuno incluido"], servicios: ["Piscina", "Cocina", "Wifi gratis", "Parking", "Accesible"], politica: ["Cancelación gratuita", "Pago en el hotel"], zona: ["Tranquila", "Cerca del metro"] } },
    { id: "h3", name: `Pet Lodge ${d}`, area: "Barrio bohemio · 1,5 km del centro", stars: 3, price: 85, rating: 4.4, image,
      facets: { tipo: ["Hotel", "Boutique"], ideal: ["Pet friendly", "Parejas"], regimen: ["Solo alojamiento"], servicios: ["Wifi gratis", "Aire acondicionado"], politica: ["Pago en el hotel"], zona: ["Cerca del metro"] } },
    { id: "h4", name: `Grand Resort ${d}`, area: "Primera línea · 6 km del centro", stars: 5, price: 260, rating: 4.9, image,
      facets: { tipo: ["Resort"], ideal: ["Kids friendly", "Parejas"], regimen: ["Todo incluido", "Media pensión"], servicios: ["Piscina", "Spa", "Gimnasio", "Parking", "Wifi gratis", "Aire acondicionado", "Accesible"], politica: ["Cancelación gratuita"], zona: ["Primera línea", "Tranquila"] } },
    { id: "h5", name: `Urban Hostel ${d}`, area: "Zona universitaria · 1 km del centro", stars: 2, price: 35, rating: 4.3, image,
      facets: { tipo: ["Hostal"], ideal: ["Viajeros solos"], regimen: ["Solo alojamiento"], servicios: ["Wifi gratis", "Cocina"], politica: ["Cancelación gratuita", "Pago en el hotel"], zona: ["Centro", "Cerca del metro"] } },
    { id: "h6", name: `Casa Jardín ${d}`, area: "Afueras · 8 km del centro", stars: 3, price: 70, rating: 4.8, image,
      facets: { tipo: ["Apartamento", "Boutique"], ideal: ["Pet friendly", "Kids friendly"], regimen: ["Desayuno incluido"], servicios: ["Piscina", "Parking", "Cocina", "Wifi gratis"], politica: ["Pago en el hotel"], zona: ["Tranquila"] } },
    { id: "h7", name: `The Silk Spa ${d}`, area: "Centro histórico · 0,5 km del centro", stars: 5, price: 310, rating: 4.9, image,
      facets: { tipo: ["Hotel", "Boutique"], ideal: ["Adults only", "Parejas"], regimen: ["Desayuno incluido", "Media pensión"], servicios: ["Spa", "Gimnasio", "Wifi gratis", "Aire acondicionado", "Accesible"], politica: ["Cancelación gratuita"], zona: ["Centro"] } },
    { id: "h8", name: `Smart Rooms ${d}`, area: "Junto a la estación · 3 km del centro", stars: 3, price: 59, rating: 4.1, image,
      facets: { tipo: ["Hotel"], ideal: ["Viajeros solos", "Pet friendly"], regimen: ["Solo alojamiento"], servicios: ["Wifi gratis", "Aire acondicionado", "Accesible"], politica: ["Cancelación gratuita"], zona: ["Cerca del metro"] } },
  ];
}

export type Car = {
  id: string; name: string; category: string; transmission: "Automático" | "Manual"; fuel: string;
  seats: number; bags: number; doors: number; price: number; rating: number; pickup: string; image: PhotoKey;
  company: string; extras: string[];
};
export const cars: Car[] = [
  { id: "kia-sorento", name: "Kia Sorento", category: "SUV", transmission: "Automático", fuel: "Híbrido", seats: 7, bags: 4, doors: 5, price: 58, rating: 4.7, pickup: "Aeropuerto", image: "car_kia", company: "Hertz", extras: ["Kilometraje ilimitado", "Cancelación gratuita", "Silla para niños"] },
  { id: "toyota-rav4", name: "Toyota RAV4 Híbrido", category: "SUV", transmission: "Automático", fuel: "Híbrido", seats: 5, bags: 3, doors: 5, price: 49, rating: 4.8, pickup: "Aeropuerto", image: "car_rav4", company: "Europcar", extras: ["Kilometraje ilimitado", "GPS incluido", "Cancelación gratuita"] },
  { id: "fiat-500", name: "Fiat 500", category: "Pequeño", transmission: "Manual", fuel: "Gasolina", seats: 4, bags: 1, doors: 3, price: 22, rating: 4.3, pickup: "Estación de tren", image: "car_fiat", company: "Sixt", extras: ["Cancelación gratuita"] },
  { id: "vw-golf", name: "Volkswagen Golf", category: "Compacto", transmission: "Manual", fuel: "Diésel", seats: 5, bags: 2, doors: 5, price: 31, rating: 4.5, pickup: "Centro ciudad", image: "car_golf", company: "Avis", extras: ["Kilometraje ilimitado", "Segundo conductor gratis"] },
  { id: "tesla-3", name: "Tesla Model 3", category: "Berlina", transmission: "Automático", fuel: "Eléctrico", seats: 5, bags: 2, doors: 4, price: 69, rating: 4.9, pickup: "Aeropuerto", image: "car_tesla", company: "Sixt", extras: ["GPS incluido", "Carga incluida", "Cancelación gratuita"] },
  { id: "renault-clio", name: "Renault Clio", category: "Pequeño", transmission: "Manual", fuel: "Gasolina", seats: 5, bags: 2, doors: 5, price: 25, rating: 4.4, pickup: "Centro ciudad", image: "car_clio", company: "Enterprise", extras: ["Kilometraje ilimitado"] },
  { id: "mercedes-vito", name: "Mercedes-Benz Vito", category: "Furgoneta", transmission: "Automático", fuel: "Diésel", seats: 9, bags: 6, doors: 4, price: 95, rating: 4.6, pickup: "Aeropuerto", image: "car_vito", company: "Europcar", extras: ["Kilometraje ilimitado", "Segundo conductor gratis", "Silla para niños"] },
  { id: "mini-cabrio", name: "Mini Cooper Cabrio", category: "Descapotable", transmission: "Automático", fuel: "Gasolina", seats: 4, bags: 1, doors: 2, price: 54, rating: 4.7, pickup: "Estación de tren", image: "car_mini", company: "Hertz", extras: ["Cancelación gratuita", "GPS incluido"] },
  { id: "bmw-touring", name: "BMW Serie 3 Touring", category: "Familiar", transmission: "Automático", fuel: "Diésel", seats: 5, bags: 5, doors: 5, price: 64, rating: 4.8, pickup: "Centro ciudad", image: "car_bmw", company: "Avis", extras: ["Kilometraje ilimitado", "GPS incluido", "Silla para niños"] },
  { id: "toyota-corolla", name: "Toyota Corolla Híbrido", category: "Berlina", transmission: "Automático", fuel: "Híbrido", seats: 5, bags: 3, doors: 4, price: 36, rating: 4.6, pickup: "Aeropuerto", image: "car_corolla", company: "Enterprise", extras: ["Kilometraje ilimitado", "Cancelación gratuita"] },
];

/** Viajes organizados. `days` cuenta de la ida a la vuelta, ambos incluidos; `price` es por persona. */
export const groupTrips: { id: string; city: string; days: number; people: number; price: number; dates: string; image: PhotoKey; tags: string[]; country: string; startMD: string; endMD: string; about: string }[] = [
  { id: "g-paris", city: "París", days: 6, people: 8, price: 320, dates: "12-17 ene", country: "Francia", startMD: "01-12", endMD: "01-17", image: "paris", tags: ["Cultura", "20-30 años"], about: "Capital de Francia, a orillas del Sena. Museos de primera, barrios con encanto como Montmartre y Le Marais, y bistrós en cada esquina. En enero hace frío y hay menos colas." },
  { id: "g-berlin", city: "Berlín", days: 5, people: 6, price: 410, dates: "2-6 feb", country: "Alemania", startMD: "02-02", endMD: "02-06", image: "berlin", tags: ["Ocio nocturno"], about: "Capital de Alemania: historia reciente en cada calle (el Muro, la Puerta de Brandeburgo), arte urbano, mercadillos y una de las noches más famosas de Europa. En febrero hace mucho frío: abrigo y capas." },
  { id: "g-lisboa", city: "Lisboa", days: 4, people: 10, price: 150, dates: "20-23 feb", country: "Portugal", startMD: "02-20", endMD: "02-23", image: "lisboa", tags: ["Gastronomía"], about: "Capital de Portugal, sobre siete colinas junto al Tajo. Tranvías, miradores, fado y mucha cocina: bacalao, marisco y pastéis de nata. Invierno suave, con algún día de lluvia." },
  { id: "g-atenas", city: "Atenas", days: 6, people: 10, price: 450, dates: "8-13 mar", country: "Grecia", startMD: "03-08", endMD: "03-13", image: "atenas", tags: ["Historia", "Playa"], about: "Capital de Grecia y cuna de la Antigüedad clásica: la Acrópolis, el Ágora y el barrio de Plaka, con el mar a un paso en la Riviera ateniense. En marzo el tiempo ya es suave." },
  { id: "g-praga", city: "Praga", days: 4, people: 8, price: 260, dates: "27-30 mar", country: "República Checa", startMD: "03-27", endMD: "03-30", image: "praga", tags: ["Cultura"], about: "Capital de la República Checa, a orillas del Moldava. Casco antiguo de cuento, el puente de Carlos, el castillo y cervecerías históricas. Se paga en coronas checas, no en euros." },
];

export { transportCities, type TransitLine } from "./transit";
export { languages, type PhraseGroup } from "./languages";

export type Friend = {
  id: string;
  name: string;
  age: number;
  from: string;
  avatar: PhotoKey;
  trip: string;
  bio: string;
  tags: string[];
  /** Valores para los filtros de "Buscar amig@". */
  facets: Record<string, string[]>;
};

export const friends: Friend[] = [
  {
    id: "lucie", name: "Lucie", age: 24, from: "Lyon, Francia", avatar: "avatarLucie", trip: "Londres · 26-30 dic",
    bio: "Viajo sola por primera vez. Me encantan los museos, los mercadillos y el café de especialidad.",
    tags: ["Museos", "Mercadillos", "Fotografía"],
    facets: { destino: ["Londres"], fechas: ["Mismas fechas"], genero: ["Chica"], viaja: ["Sola/o"], idiomas: ["Francés", "Inglés", "Español"], estilo: ["Cómodo"], ritmo: ["Tranquilo"], plan: ["Hacer turismo", "Compartir comidas"], perfil: ["Verificado", "Con foto"] },
  },
  {
    id: "harry", name: "Harry", age: 26, from: "Dublín, Irlanda", avatar: "avatarHarry", trip: "Londres · 27-31 dic",
    bio: "Busco gente para ir a conciertos y conocer pubs con música en directo.",
    tags: ["Música", "Vida nocturna", "Fútbol"],
    facets: { destino: ["Londres"], fechas: ["± 3 días"], genero: ["Chico"], viaja: ["Con amigos"], idiomas: ["Inglés"], estilo: ["Mochilero"], ritmo: ["Intenso"], plan: ["Salir de fiesta", "Hacer deporte"], perfil: ["Con foto"] },
  },
  {
    id: "marta", name: "Marta", age: 31, from: "Valencia, España", avatar: "avatarMarta", trip: "Londres · 26-29 dic",
    bio: "Fotógrafa y foodie. Me apunto a cualquier mercado y a un buen brunch.",
    tags: ["Gastronomía", "Fotografía", "Compras"],
    facets: { destino: ["Londres"], fechas: ["Mismas fechas"], genero: ["Chica"], viaja: ["Sola/o"], idiomas: ["Español", "Inglés"], estilo: ["Cómodo"], ritmo: ["Equilibrado"], plan: ["Compartir comidas", "Hacer turismo"], perfil: ["Verificado", "Con foto"] },
  },
  {
    id: "luca", name: "Luca", age: 29, from: "Milán, Italia", avatar: "avatarLuca", trip: "Londres · 2-6 ene",
    bio: "Senderista y mochilero. Me encantan los parques y las rutas a pie por la ciudad.",
    tags: ["Naturaleza", "Deporte", "Museos"],
    facets: { destino: ["Londres"], fechas: ["Otras fechas"], genero: ["Chico"], viaja: ["Sola/o"], idiomas: ["Italiano", "Inglés", "Español"], estilo: ["Mochilero"], ritmo: ["Intenso"], plan: ["Hacer deporte", "Hacer turismo", "Compartir alojamiento"], perfil: ["Verificado", "Con foto"] },
  },
  {
    id: "aiko", name: "Aiko", age: 22, from: "Osaka, Japón", avatar: "avatarAiko", trip: "Londres · 25-30 dic",
    bio: "Estudiante de diseño. Busco gente para ver musicales y tiendas vintage.",
    tags: ["Compras", "Música", "Museos"],
    facets: { destino: ["Londres"], fechas: ["± 3 días"], genero: ["Chica"], viaja: ["Con amigos"], idiomas: ["Japonés", "Inglés"], estilo: ["Mochilero"], ritmo: ["Equilibrado"], plan: ["Hacer turismo", "Salir de fiesta"], perfil: ["Con foto"] },
  },
  {
    id: "diego", name: "Diego", age: 38, from: "Ciudad de México", avatar: "avatarDiego", trip: "Londres · 26-31 dic",
    bio: "Viajo con mi pareja y buscamos otra pareja para cenas y escapadas de un día.",
    tags: ["Gastronomía", "Vida nocturna", "Fútbol"],
    facets: { destino: ["Londres"], fechas: ["Mismas fechas"], genero: ["Chico"], viaja: ["En pareja"], idiomas: ["Español", "Inglés"], estilo: ["Lujo"], ritmo: ["Tranquilo"], plan: ["Compartir comidas", "Salir de fiesta"], perfil: ["Verificado", "Con foto"] },
  },
];

export { type SurveyOption, type SurveyQuestion, surveySteps } from "./survey";

export const checklist: { title: string; icon: IconName; items: string[] }[] = [
  { title: "Documentos e imprescindibles", icon: "badge", items: ["Pasaporte o DNI", "Tarjeta sanitaria europea", "Reservas impresas o en el móvil", "Tarjeta de crédito y algo de efectivo"] },
  { title: "Ropa y clima", icon: "checkroom", items: ["Abrigo e impermeable", "Calzado cómodo", "Gorro, bufanda y guantes", "Pijama"] },
  { title: "Tecnología y otros", icon: "devices", items: ["Cargador y batería externa", "Adaptador de enchufe tipo G", "Auriculares", "Neceser y medicinas"] },
];

export const aiSuggestions = ["¿Qué ver en Londres en 3 días?", "Restaurantes baratos en Roma", "¿Qué llevo en la maleta en diciembre?"];

/** Respuestas de ejemplo del asistente (simula la conversación del diseño). */
export function aiReply(text: string): string {
  const t = text.toLowerCase();
  if (t.includes("londres"))
    return "¡Buena elección! En 3 días por Londres te recomiendo: Día 1, Westminster, Big Ben y London Eye. Día 2, Museo Británico, Covent Garden y Soho. Día 3, Torre de Londres, Tower Bridge y Borough Market. ¿Quieres que lo añada a tu viaje?";
  if (t.includes("restaurante") || t.includes("comer") || t.includes("cenar"))
    return "Te propongo Pizzería Da Enzo (Trastevere, unos 15€ por persona) y Trattoria La Piazza si vas a Madrid. Puedes verlos en Restaurantes y añadirlos a tu viaje con un toque.";
  if (t.includes("maleta") || t.includes("llevo") || t.includes("ropa"))
    return "Para diciembre: abrigo, capas térmicas, paraguas, calzado impermeable y guantes. En Mis viajes tienes la lista \"Preparando el viaje\" para ir marcando todo.";
  if (t.includes("vuelo") || t.includes("barato") || t.includes("oferta"))
    return "Ahora mismo hay vuelos a París desde 89€ y a Roma desde 99€. Echa un vistazo a la sección Ofertas, ¡algunas caducan hoy!";
  if (t.includes("hola") || t.includes("buenas"))
    return "¡Hola! Soy tu asistente de viajes. Pregúntame qué ver, dónde comer o qué llevar en la maleta.";
  return "¡Me encanta la idea! Dime el destino, las fechas y con quién viajas y te preparo un plan día a día con actividades, restaurantes y transporte.";
}

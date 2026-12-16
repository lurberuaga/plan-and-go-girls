export type SurveyOption = { label: string; emoji: string };
export type SurveyQuestion = { id: string; label: string; options: SurveyOption[]; multi?: boolean };

/** Encuesta inicial tal cual el Figma (Encuesta 1, 2 y 3), con sus emojis. */
export const surveySteps: { title: string; subtitle: string; questions: SurveyQuestion[] }[] = [
  {
    title: "Cuéntanos sobre ti",
    subtitle: "Así podremos recomendarte viajes a tu medida.",
    questions: [
      {
        id: "con-quien",
        label: "¿Con quién sueles viajar?",
        multi: true,
        options: [
          { emoji: "🧍", label: "Solo/a" },
          { emoji: "💑", label: "En pareja" },
          { emoji: "👨‍👩‍👧", label: "En familia (con niños)" },
          { emoji: "🐾", label: "Con mascota" },
          { emoji: "👥", label: "Con amigos" },
        ],
      },
      {
        id: "actividades",
        label: "¿Qué tipo de actividades te gusta hacer?",
        multi: true,
        options: [
          { emoji: "🏛️", label: "Cultura y Museos" },
          { emoji: "🏖️", label: "Playa y Relax" },
          { emoji: "🏕️", label: "Aventura y Naturaleza" },
          { emoji: "🍽️", label: "Gastronomía" },
          { emoji: "🪩", label: "Vida nocturna" },
          { emoji: "🛍️", label: "Compras" },
        ],
      },
      {
        id: "presupuesto",
        label: "¿Cómo sueles planificar tu presupuesto?",
        multi: true,
        options: [
          { emoji: "🎒", label: "Mochilero / Low cost" },
          { emoji: "⚖️", label: "Equilibrado" },
          { emoji: "🏨", label: "Comodidad ante todo" },
          { emoji: "💎", label: "Lujo / Sin límites" },
        ],
      },
    ],
  },
  {
    title: "Tus preferencias",
    subtitle: "Elige todo lo que te guste.",
    questions: [
      {
        id: "alimentacion",
        label: "¿Tienes alguna preferencia o alergia alimentaria?",
        multi: true,
        options: [
          { emoji: "✅", label: "Sin restricciones" },
          { emoji: "🥗", label: "Vegetariano" },
          { emoji: "🌱", label: "Vegano" },
          { emoji: "🌾", label: "Sin gluten" },
          { emoji: "🥜", label: "Alergia a frutos secos" },
          { emoji: "🦐", label: "Alergia al marisco" },
        ],
      },
      {
        id: "ritmo",
        label: "¿Cómo te gusta disfrutar de tus días?",
        multi: true,
        options: [
          { emoji: "🏃", label: "A tope: Ver todo lo posible" },
          { emoji: "⚖️", label: "Equilibrado: 2-3 actividades al día" },
          { emoji: "🧘", label: "Relax: Sin prisa, a disfrutar" },
        ],
      },
      {
        id: "epoca",
        label: "¿En qué época sueles viajar?",
        multi: true,
        options: [
          { emoji: "☀️", label: "Verano" },
          { emoji: "❄️", label: "Invierno" },
          { emoji: "🌸", label: "Primavera" },
          { emoji: "🍂", label: "Otoño" },
          { emoji: "🎉", label: "Puentes y festivos" },
        ],
      },
    ],
  },
  {
    title: "Los últimos detalles",
    subtitle: "Así podemos recomendarte los mejores viajes.",
    questions: [
      {
        id: "transporte",
        label: "¿Cómo prefieres moverte por el destino?",
        multi: true,
        options: [
          { emoji: "🚇", label: "A pie / Transporte público" },
          { emoji: "🚗", label: "Coche de alquiler" },
          { emoji: "🚲", label: "Bici / Patinete" },
          { emoji: "🚕", label: "Taxi / VTC" },
        ],
      },
      {
        id: "prioridad",
        label: "¿Qué es lo que más te importa al planificar?",
        multi: true,
        options: [
          { emoji: "💰", label: "Ahorrar dinero" },
          { emoji: "⏳", label: "Ahorrar tiempo" },
          { emoji: "👀", label: "Ver lo máximo posible" },
          { emoji: "😌", label: "Evitar agobios" },
          { emoji: "🍽️", label: "Comer bien" },
          { emoji: "🛌", label: "Dormir bien" },
        ],
      },
      {
        id: "logistica",
        label: "¿Necesitas ayuda con la logística?",
        multi: true,
        options: [
          { emoji: "🛂", label: "Visados y documentación" },
          { emoji: "💱", label: "Cambio de divisas" },
          { emoji: "🚆", label: "Trámites de transporte" },
        ],
      },
    ],
  },
];

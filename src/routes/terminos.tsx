import { createFileRoute, Link } from "@tanstack/react-router";
import { LegalPage, type LegalSection } from "@/components/app/LegalPage";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/terminos")({
  head: () => pageHead("Términos de uso", "Condiciones para usar Plan & Go, el planificador de viajes."),
  component: Terminos,
});

const sections: LegalSection[] = [
  {
    title: "Qué es Plan & Go",
    body: [
      "Plan & Go es una app para organizar viajes: guardar destinos, transporte, alojamiento, restaurantes y actividades, preparar un itinerario y coordinarte con tu grupo.",
      "La app no vende ni reserva nada. Las reservas se hacen con cada proveedor y se rigen por sus propias condiciones y precios.",
    ],
  },
  {
    title: "Información orientativa",
    body: [
      "Los precios, horarios, duraciones, emisiones de CO₂, el clima medio y el cambio de moneda son aproximados y pueden haber cambiado. Compruébalos con el proveedor antes de decidir.",
      "Los teléfonos de emergencia, los consejos de seguridad y los datos de cada destino son una ayuda general: confirma siempre la información oficial del país al que viajas.",
    ],
  },
  {
    title: "Asistente de IA",
    body: [
      "Las respuestas e itinerarios de la IA se generan automáticamente y pueden contener errores. Úsalos como propuesta y revísalos antes de seguirlos. La IA recomienda, pero nunca reserva por ti.",
    ],
  },
  {
    title: "Tu contenido",
    body: [
      "Lo que escribes (opiniones, notas, mensajes, gastos) se guarda en tu dispositivo y eres responsable de ello. Los chats y las personas de ejemplo de la app son una demostración: no envían mensajes a personas reales.",
      "Al compartir un enlace de un viaje, decides tú a quién se lo envías; cualquiera que lo tenga puede leerlo.",
    ],
  },
  {
    title: "Uso de la app",
    body: [
      "Puedes usar Plan & Go para tus viajes personales. No está permitido usarla para actividades ilegales ni intentar dañar su funcionamiento.",
      "La app se ofrece tal cual, sin garantía de disponibilidad continua. Podemos cambiar o retirar funciones y actualizar estos términos; la fecha de arriba indica la última versión.",
    ],
  },
  {
    title: "Privacidad",
    body: [<>El tratamiento de tus datos se explica en la <Link to="/privacidad" className="font-semibold text-primary underline">política de privacidad</Link>.</>],
  },
];

function Terminos() {
  return (
    <LegalPage
      title="Términos de uso"
      updated="16 de diciembre de 2026"
      intro="Al usar Plan & Go aceptas estas condiciones. Son breves y están escritas para que se entiendan."
      sections={sections}
    />
  );
}

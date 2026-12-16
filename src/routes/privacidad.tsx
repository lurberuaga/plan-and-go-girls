import { createFileRoute, Link } from "@tanstack/react-router";
import { LegalPage, type LegalSection } from "@/components/app/LegalPage";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/privacidad")({
  head: () => pageHead("Política de privacidad", "Qué datos usa Plan & Go, dónde se guardan y con qué servicios se comparten."),
  component: Privacidad,
});

const link = "font-semibold text-primary underline";

const sections: LegalSection[] = [
  {
    title: "Lo que guardas en tu dispositivo",
    body: [
      "Plan & Go no tiene cuentas en internet. Tu perfil (nombre, usuario, correo, fecha de nacimiento y foto), tus respuestas del cuestionario, tus viajes, itinerarios, documentos y notas, tus chats, tus opiniones, tus favoritos y tus ajustes se guardan solo en el almacenamiento de este navegador.",
      "Esos datos no se envían a un servidor nuestro ni se copian a otros dispositivos. Si borras los datos del navegador o cambias de móvil, se pierden.",
    ],
  },
  {
    title: "Enlaces que compartes",
    body: [
      "Cuando compartes un viaje, el enlace lleva dentro el destino, las fechas, el itinerario y, en los viajes en grupo, lo que ya está organizado. Cualquier persona con el enlace puede leerlo. Nunca incluye tus documentos, notas ni gastos.",
    ],
  },
  {
    title: "Servicios que usa la app",
    body: [
      "Asistente de IA: cuando escribes a la IA, se envían tu mensaje, la conversación reciente, los datos del viaje elegido (destino, fechas, personas, presupuesto, intereses y lo guardado) y tus respuestas del cuestionario al servicio de inteligencia artificial de Lovable, que genera la respuesta.",
      "Clima: para enseñar el clima de un viaje, nuestro servidor consulta a Open-Meteo el destino y las fechas. No se envía nada que te identifique.",
      "Mapas: los mapas se cargan desde OpenStreetMap. Tu navegador descarga las imágenes del mapa directamente de sus servidores, que reciben tu dirección IP. Para situar los planes en el mapa, nuestro servidor busca sus nombres en los buscadores de OpenStreetMap (Nominatim) y Photon.",
      "Cambio de moneda: nuestro servidor consulta el cambio del día del Banco Central Europeo a través de Frankfurter. Solo se envía el código de la moneda.",
      "Tipografía e iconos: se cargan desde Google Fonts. Tu navegador los descarga de los servidores de Google, que reciben tu dirección IP.",
      "Audio de las frases: las frases de la guía de idiomas las lee la voz de tu propio navegador o móvil. Según el dispositivo, esa voz puede funcionar en línea con el servicio de su fabricante.",
    ],
  },
  {
    title: "Estadísticas de visitas",
    body: [
      <>Usamos la analítica de Lovable. No usa cookies, no guarda nada en tu dispositivo, no conserva direcciones IP y no identifica a los visitantes. Lovable recoge estos datos para nosotros. <a href="https://lovable.dev/privacy" target="_blank" rel="noreferrer" className={link}>La política de privacidad de Lovable</a> explica cómo los trata.</>,
      "Registra las páginas visitadas, de dónde llegan las visitas, el país, el navegador, el sistema operativo y el tipo de dispositivo, cuánto dura la visita, la velocidad de carga de las páginas, los errores y los clics en botones y enlaces. Los datos detallados se conservan 90 días y los resúmenes diarios, un año.",
      "Registramos los clics y otras acciones de todas las visitas, salvo que tu navegador envíe la señal Global Privacy Control. Contamos estadísticas básicas de visita para todas las personas: páginas visitadas, tiempo en la página, velocidad de carga y errores. Esto no usa cookies y no te identifica.",
    ],
  },
  {
    title: "Cookies",
    body: [
      "Nuestro proveedor de alojamiento pone una cookie estrictamente necesaria. Sirve para que todas las páginas que cargas vengan de la misma versión de la app. No contiene información sobre ti y caduca en un máximo de 7 días.",
      "La app no usa cookies de publicidad. Tus preferencias (modo oscuro, moneda, idioma) se guardan en el almacenamiento del navegador, no en cookies.",
    ],
  },
  {
    title: "Cómo borrar tus datos",
    body: [
      <>En <Link to="/ajustes" className={link}>Ajustes</Link>, «Eliminar mi cuenta y mis datos» borra de este dispositivo tu perfil, tus viajes y tus chats. También puedes borrar los datos del sitio desde tu navegador.</>,
      "Las normas de privacidad cambian de un país a otro: si usas la app con fines profesionales, consulta con alguien que conozca las de tu país.",
    ],
  },
];

function Privacidad() {
  return (
    <LegalPage
      title="Privacidad"
      updated="16 de diciembre de 2026"
      intro="Esta política explica qué datos usa Plan & Go, dónde se guardan y qué servicios externos intervienen cuando usas la app."
      sections={sections}
    />
  );
}

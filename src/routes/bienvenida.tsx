import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import compass from "@/assets/brand/compass.png.asset.json";
import calendar from "@/assets/brand/calendar.png.asset.json";
import globe from "@/assets/brand/globe.png.asset.json";
import suitcase from "@/assets/brand/suitcase.png.asset.json";
import { PgButton } from "@/components/app/ui";
import { pageHead } from "@/lib/seo";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/bienvenida")({
  head: () => pageHead("Bienvenida", "Descubre cómo Plan & Go te ayuda a organizar cada viaje."),
  component: Bienvenida,
});

const slides = [
  { img: compass.url, title: "¡Bienvenid@ a Plan & Go!", text: "Tu compañero para planificar viajes de forma fácil y sin estrés." },
  { img: calendar.url, title: "Organiza cada día", text: "Crea itinerarios con vuelos, hoteles, restaurantes y actividades en un solo lugar." },
  { img: globe.url, title: "Descubre el mundo", text: "Recibe recomendaciones y ofertas pensadas para ti y tu forma de viajar." },
  { img: suitcase.url, title: "¡Prepárate para despegar!", text: "Cuéntanos un poco sobre ti y empezamos a planear tu próxima aventura." },
];

function Bienvenida() {
  const navigate = useNavigate();
  const [i, setI] = useState(0);
  const last = i === slides.length - 1;
  const s = slides[i] ?? slides[0]!;

  return (
    <div className="flex flex-1 flex-col px-5 pb-10 pt-6">
      <div className="flex justify-end">
        <button type="button" onClick={() => navigate({ to: "/comienzo" })} className="text-title-16 font-semibold text-primary">
          Saltar
        </button>
      </div>
      <div key={i} className="flex flex-1 flex-col items-center justify-center text-center animate-in fade-in slide-in-from-right-6 duration-500">
        <img src={s.img} alt="" className="max-h-[46%] w-full object-contain animate-float" />
        <h1 className="mt-8 text-title-32 font-bold text-primary-950">{s.title}</h1>
        <p className="mt-4 text-title-16 font-medium text-muted-foreground">{s.text}</p>
      </div>
      <div className="mb-6 flex justify-center gap-2" role="tablist" aria-label="Pasos">
        {slides.map((_, n) => (
          <button
            key={n}
            type="button"
            role="tab"
            aria-selected={n === i}
            aria-label={`Paso ${n + 1}`}
            onClick={() => setI(n)}
            className={cn("h-2 rounded-full transition-all", n === i ? "w-6 bg-accent" : "w-2 bg-primary-250")}
          />
        ))}
      </div>
      <PgButton size="lg" block onClick={() => (last ? navigate({ to: "/comienzo" }) : setI(i + 1))}>
        {last ? "Empezar" : "Siguiente"}
      </PgButton>
    </div>
  );
}

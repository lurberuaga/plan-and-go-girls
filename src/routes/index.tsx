import { useEffect } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Logo } from "@/components/app/Logo";
import { getState } from "@/lib/store";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/")({
  head: () => pageHead("Plan it. Go live it.", "Plan & Go: tu app para planificar viajes con vuelos, hoteles, restaurantes, actividades y ofertas."),
  component: Splash,
});

/** A dónde lleva la portada: inicio si ya hay sesión y encuesta, bienvenida si falta la encuesta, o login. */
function nextPath(): "/inicio" | "/encuesta" | "/login" {
  const s = getState();
  return s.loggedIn ? (s.onboarded ? "/inicio" : "/encuesta") : "/login";
}

/**
 * Respaldo por si la app tarda en arrancar (móvil lento, vista previa): pasa sola de la portada
 * aunque React aún no haya arrancado. Lee lo mismo que `nextPath` desde el almacenamiento del navegador.
 */
const fallbackScript = `setTimeout(function(){if(location.pathname!=="/")return;var p="/login";try{var s=JSON.parse(localStorage.getItem("plan-and-go-v1")||"{}");if(s.loggedIn)p=s.onboarded?"/inicio":"/encuesta"}catch(e){}location.replace(p)},4500);`;

function Splash() {
  const navigate = useNavigate();
  useEffect(() => {
    const t = window.setTimeout(() => { void navigate({ to: nextPath(), replace: true }); }, 1800);
    return () => window.clearTimeout(t);
  }, [navigate]);

  return (
    <button
      type="button"
      onClick={() => navigate({ to: nextPath(), replace: true })}
      className="flex flex-1 flex-col items-center justify-center px-10"
      aria-label="Entrar en Plan & Go"
    >
      <Logo className="w-full max-w-[280px] animate-pop" />
      <span className="mt-12 flex gap-2" aria-hidden>
        {[0, 1, 2].map((i) => (
          <span key={i} className="h-2 w-2 animate-pulse rounded-full bg-accent" style={{ animationDelay: `${i * 0.2}s` }} />
        ))}
      </span>
      <script dangerouslySetInnerHTML={{ __html: fallbackScript }} />
    </button>
  );
}

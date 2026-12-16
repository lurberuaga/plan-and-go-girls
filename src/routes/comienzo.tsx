import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { LogoPin } from "@/components/app/Logo";
import { PgButton } from "@/components/app/ui";
import { useAppState } from "@/lib/store";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/comienzo")({
  head: () => pageHead("¡Todo listo!", "Tu perfil viajero está listo. Empieza a planificar con Plan & Go."),
  component: Comienzo,
});

function Comienzo() {
  const navigate = useNavigate();
  const { user } = useAppState();
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-8 pb-10 text-center">
      <LogoPin className="w-40 animate-pop" />
      <h1 className="mt-8 text-title-32 font-bold text-primary-950">¡Todo listo{user.name ? `, ${user.name}` : ""}!</h1>
      <p className="mt-3 text-body-14 text-muted-foreground">
        Ya conocemos tu forma de viajar. Te mostraremos destinos, planes y ofertas pensados para ti.
      </p>
      <PgButton size="lg" block className="mt-10" onClick={() => navigate({ to: "/inicio" })}>
        Comenzar
      </PgButton>
    </div>
  );
}

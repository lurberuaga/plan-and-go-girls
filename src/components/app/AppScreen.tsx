import type { ReactNode } from "react";
import { useRouter } from "@tanstack/react-router";
import { BottomNav } from "./BottomNav";
import { Icon } from "./Icon";
import { cn } from "@/lib/utils";
import { t } from "@/lib/i18n";

type Props = {
  title?: string;
  back?: boolean;
  nav?: boolean;
  children: ReactNode;
  className?: string;
  right?: ReactNode;
  footer?: ReactNode;
  /** El chat necesita que la cabecera no se vea limitada por la altura del contenido al hacer scroll. */
  fixedHeader?: boolean;
};

/** Plantilla de pantalla: cabecera con cruz naranja (cierra la pantalla y vuelve a donde estabas) y título, contenido y menú inferior. */
export function AppScreen({ title, back = true, nav = true, children, className, right, footer, fixedHeader = false }: Props) {
  const router = useRouter();
  return (
    <div className="flex min-h-[inherit] flex-1 flex-col">
      {(title || back) && (
        <header className={cn("z-20 grid grid-cols-[2.5rem_1fr_2.5rem] items-center bg-background/95 px-3 pb-2 pt-[max(1rem,env(safe-area-inset-top))] backdrop-blur", fixedHeader ? "fixed inset-x-0 top-(--device-inset-top)" : "sticky top-0")}>
          {back ? (
            <button
              type="button"
              onClick={() => {
                if (router.history.canGoBack()) return router.history.back();
                // Abierta directamente (un enlace o una recarga): se vuelve al viaje del que cuelga o al inicio.
                const loc = router.state.location;
                const fromSearch = (loc.search as Record<string, unknown>)["viaje"];
                const sub = /^\/mis-viajes\/([^/]+)\/.+/.exec(loc.pathname)?.[1];
                const tripId = sub && sub !== "nuevo" ? decodeURIComponent(sub) : typeof fromSearch === "string" ? fromSearch : undefined;
                if (tripId) void router.navigate({ to: "/mis-viajes/$tripId", params: { tripId }, replace: true });
                else void router.navigate({ to: loc.pathname.startsWith("/mis-viajes/") ? "/mis-viajes" : "/inicio", replace: true });
              }}
              className="flex h-10 w-10 items-center justify-center rounded-full text-accent transition hover:bg-muted"
              aria-label={t("Cerrar")}
            >
              <Icon name="close" size={26} />
            </button>
          ) : (
            <span />
          )}
          {title ? (
            <h1 className="text-center text-title-16 font-bold uppercase tracking-wide text-primary-950">{title}</h1>
          ) : (
            <span />
          )}
          <div className="flex justify-end">{right}</div>
        </header>
      )}
      {fixedHeader && (title || back) && <div aria-hidden className="h-[max(4rem,calc(env(safe-area-inset-top)_+_3rem))] shrink-0" />}
      <main className={cn("flex-1 px-5 pb-6", className)}>{children}</main>
      {footer}
      {nav && <BottomNav />}
    </div>
  );
}

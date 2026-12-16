import { Link, useRouterState } from "@tanstack/react-router";
import { AiIcon, Icon, PlaneIcon } from "./Icon";
import type { IconName } from "@/lib/icons";
import { cn } from "@/lib/utils";
import { t } from "@/lib/i18n";

type Item = { to: "/inicio" | "/mis-viajes" | "/mis-viajes/nuevo" | "/ia" | "/mensajes"; label: string; icon: IconName | "ai" | "plane" };

const items: Item[] = [
  { to: "/inicio", label: "Inicio", icon: "home" },
  { to: "/mis-viajes", label: "Mis viajes", icon: "plane" },
  { to: "/mis-viajes/nuevo", label: "Crear", icon: "add_circle" },
  { to: "/ia", label: "IA", icon: "ai" },
  { to: "/mensajes", label: "Mensajes", icon: "chat" },
];

export function BottomNav() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const activeFor = (to: Item["to"]) =>
    to === "/mis-viajes" ? path.startsWith("/mis-viajes") && path !== "/mis-viajes/nuevo" : path === to || (to !== "/inicio" && path.startsWith(to + "/")) || (to === "/mensajes" && path.startsWith("/extra/amigos/"));
  return (
    <nav
      aria-label={t("Navegación principal")}
      className="sticky bottom-0 z-30 mt-auto grid grid-cols-5 bg-nav px-1 pb-[max(0.5rem,env(safe-area-inset-bottom),var(--device-inset-bottom,0px))] pt-2 text-primary-950"
    >
      {items.map((it) => (
        <Link
          key={it.to}
          to={it.to}
          className="group flex flex-col items-center gap-0.5 rounded-lg py-0.5 text-xs font-semibold"
        >
          {() => { const isActive = activeFor(it.to); return (
            <>
              <span className={cn("flex h-10 w-16 items-center justify-center rounded-full transition", isActive ? "bg-card text-primary" : "opacity-80")}>
                {it.icon === "ai" ? (
                  <AiIcon fill={isActive} size={32} />
                ) : it.icon === "plane" ? (
                  <PlaneIcon fill={isActive} size={32} />
                ) : (
                  <Icon name={it.icon} fill={isActive} size={34} />
                )}
              </span>
              <span className={isActive ? "font-bold text-primary" : "font-medium"}>{t(it.label)}</span>
            </>
          ); }}
        </Link>
      ))}
    </nav>
  );
}

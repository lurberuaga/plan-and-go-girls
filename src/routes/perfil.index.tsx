import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { AppScreen } from "@/components/app/AppScreen";
import { Icon } from "@/components/app/Icon";
import { PgButton, pgButton } from "@/components/app/ui";
import type { IconName } from "@/lib/icons";
import { actions, todayIso, useAppState } from "@/lib/store";
import { ProfileAvatar } from "@/components/app/Avatar";
import { travelStats } from "@/lib/stats";
import { pageHead } from "@/lib/seo";
import { APP_LANGUAGES, t } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/perfil/")({
  head: () => pageHead("Perfil", "Tu perfil de viajera en Plan & Go: datos, privacidad y preferencias."),
  component: Perfil,
});

const privacy: { title: string; text: string; to?: "/terminos" | "/privacidad" }[] = [
  { title: "Condiciones generales", text: "Plan & Go te ayuda a organizar tus viajes. Las reservas se hacen con cada proveedor y siguen sus propias condiciones.", to: "/terminos" },
  { title: "Notificaciones", text: "Te avisaremos de ofertas flash, cambios en tus vuelos y recordatorios para preparar la maleta." },
  { title: "Ajustes de cookies", text: "Solo usamos cookies necesarias para que la app funcione y recordar tus preferencias.", to: "/privacidad" },
  { title: "Política de privacidad", text: "Tus datos se guardan en este dispositivo y nunca se comparten con terceros sin tu permiso.", to: "/privacidad" },
];

function Row({ icon, value, placeholder }: { icon?: IconName; value: string; placeholder: string }) {
  return (
    <p className="pg-input">
      {icon && <Icon name={icon} size={20} className="text-primary" />}
      <span className={value ? "" : "text-neutral-700"}>{value || placeholder}</span>
    </p>
  );
}

function Perfil() {
  const navigate = useNavigate();
  const { user, trips } = useAppState();
  const stats = travelStats(trips, todayIso());
  const figures = [
    { label: stats.countries === 1 ? t("país") : t("países"), value: stats.countries },
    { label: stats.cities === 1 ? t("ciudad") : t("ciudades"), value: stats.cities },
    { label: stats.days === 1 ? t("día de viaje") : t("días de viaje"), value: stats.days },
  ];
  const [open, setOpen] = useState<string | null>(null);
  return (
    <AppScreen back={false}>
      <div className="mt-8 flex items-center gap-4">
        <ProfileAvatar photo={user.photo} />
        <h1 className="text-title-24 font-bold text-secondary">{t("¡Hola @{user}!", { user: user.username || t("usuario") })}</h1>
      </div>

      <div className="mt-5 flex flex-col gap-2.5">
        <div className="flex gap-2">
          <div className="flex-1"><Row icon="language" value={APP_LANGUAGES.some((l) => l.name === user.language) ? user.language : "Español"} placeholder={t("Idioma")} /></div>
          <Link to="/perfil/editar" className={cn(pgButton({ variant: "sky" }), "rounded-lg")}>
            <Icon name="edit" size={18} /> {t("Editar perfil")}
          </Link>
        </div>
        <Row value={user.name} placeholder={t("Nombre y Apellidos")} />
        <Row icon="mail" value={user.email} placeholder={t("Email")} />
        <Row icon="cake" value={user.birthdate} placeholder={t("Fecha de nacimiento")} />
      </div>

      <h2 className="mt-5 text-xs font-bold text-secondary">{t("Tus viajes en cifras")}</h2>
      <ul className="mt-2 grid grid-cols-3 gap-2" aria-label={t("Tus viajes en cifras")}>
        {figures.map((f) => (
          <li key={f.label} className="pg-card flex flex-col items-center p-2 text-center">
            <span className="text-title-24 font-bold text-primary">{f.value}</span>
            <span className="text-xs">{f.label}</span>
          </li>
        ))}
      </ul>

      <h2 className="mt-5 text-xs font-bold text-secondary">{t("Privacidad y datos")}</h2>
      <ul className="mt-2 flex flex-col gap-2.5">
        {privacy.map((p) => (
          <li key={p.title}>
            <button
              type="button"
              aria-expanded={open === p.title}
              onClick={() => setOpen(open === p.title ? null : p.title)}
              className="flex w-full items-center gap-2 rounded-lg border-2 border-primary-950 bg-card px-3 py-2 text-left text-title-16"
            >
              <Icon name="play_arrow" size={20} className={cn("transition", open === p.title && "rotate-90")} /> {t(p.title)}
            </button>
            {open === p.title && (
              <p className="px-3 pt-2 text-xs text-muted-foreground">
                {t(p.text)}{" "}
                {p.to && <Link to={p.to} className="font-semibold text-primary underline">{t("Leer el texto completo")}</Link>}
              </p>
            )}
          </li>
        ))}
      </ul>

      <h2 className="mt-5 text-xs font-bold text-secondary">{t("Personalizar")}</h2>
      <Link to="/encuesta" search={{ desde: "perfil" }} className="mt-2 flex w-full items-center gap-2 rounded-lg border-2 border-primary-950 bg-card px-3 py-2 text-title-16">
        <Icon name="play_arrow" size={20} /> {t("Repetir el cuestionario")}
      </Link>

      <Link to="/ajustes" className="mt-2.5 flex w-full items-center gap-2 rounded-lg border-2 border-primary-950 bg-card px-3 py-2 text-title-16">
        <Icon name="play_arrow" size={20} /> {t("Ajustes")}
      </Link>

      <PgButton variant="ghost" block className="mt-6" onClick={() => { actions.logout(); void navigate({ to: "/login" }); }}>
        <Icon name="logout" size={20} /> {t("Cerrar sesión")}
      </PgButton>
    </AppScreen>
  );
}

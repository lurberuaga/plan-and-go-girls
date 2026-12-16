import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { AppScreen } from "@/components/app/AppScreen";
import { Icon } from "@/components/app/Icon";
import { Chip, PgButton } from "@/components/app/ui";
import { actions, useAppState, type Settings } from "@/lib/store";
import { pageHead } from "@/lib/seo";
import { USER_CURRENCIES } from "@/lib/currency";
import { cn } from "@/lib/utils";
import { t } from "@/lib/i18n";

export const Route = createFileRoute("/ajustes")({
  head: () => pageHead(t("Ajustes"), "Modo oscuro, moneda, unidades, recordatorios y tus datos en Plan & Go."),
  component: Ajustes,
});

const themes: { id: Settings["theme"]; label: string }[] = [
  { id: "claro", label: "Claro" },
  { id: "oscuro", label: "Oscuro" },
  { id: "auto", label: "Como el móvil" },
];

function Ajustes() {
  const { settings } = useAppState();
  const navigate = useNavigate();
  const [confirm, setConfirm] = useState(false);
  return (
    <AppScreen title={t("Ajustes")}>
      <section className="pg-card p-3" aria-label={t("Aspecto")}>
        <h2 className="flex items-center gap-1 border-b border-primary-950 pb-1 text-body-14 font-bold text-primary"><Icon name="settings" size={18} /> {t("Aspecto")}</h2>
        <div className="mt-2 flex flex-wrap gap-2">
          {themes.map((theme) => <Chip key={theme.id} active={settings.theme === theme.id} onClick={() => actions.updateSettings({ theme: theme.id })}>{t(theme.label)}</Chip>)}
        </div>
      </section>

      <section className="pg-card mt-3 p-3" aria-label={t("Unidades")}>
        <h2 className="flex items-center gap-1 border-b border-primary-950 pb-1 text-body-14 font-bold text-primary"><Icon name="sunny" size={18} /> {t("Temperatura")}</h2>
        <div className="mt-2 flex flex-wrap gap-2">
          <Chip active={settings.tempUnit === "C"} onClick={() => actions.updateSettings({ tempUnit: "C" })}>Celsius (°C)</Chip>
          <Chip active={settings.tempUnit === "F"} onClick={() => actions.updateSettings({ tempUnit: "F" })}>Fahrenheit (°F)</Chip>
        </div>
      </section>

      <section className="pg-card mt-3 p-3" aria-label={t("Moneda")}>
        <h2 className="flex items-center gap-1 border-b border-primary-950 pb-1 text-body-14 font-bold text-primary"><Icon name="payments" size={18} /> {t("Moneda")}</h2>
        <div className="mt-2 flex flex-wrap gap-2">
          {USER_CURRENCIES.map((c) => <Chip key={c.code} active={settings.currency === c.code} onClick={() => actions.updateSettings({ currency: c.code })}>{t(c.label)}</Chip>)}
        </div>
        <p className="mt-2 text-xs text-muted-foreground">{t("El presupuesto y el total de cada viaje se enseñan en esta moneda, con el cambio del día.")}</p>
      </section>

      <section className="pg-card mt-3 p-3" aria-label={t("Notificaciones")}>
        <h2 className="flex items-center gap-1 border-b border-primary-950 pb-1 text-body-14 font-bold text-primary"><Icon name="notifications" size={18} /> {t("Recordatorios")}</h2>
        <div className="mt-2 flex items-center justify-between gap-3">
          <p className="text-xs">{t("Avisarme en cada viaje de lo que falta por organizar.")}</p>
          <button type="button" role="switch" aria-checked={settings.reminders} aria-label={t("Recordatorios de organización")} onClick={() => actions.updateSettings({ reminders: !settings.reminders })}
            className={cn("relative h-6 w-12 shrink-0 rounded-full transition", settings.reminders ? "bg-accent" : "bg-primary-250")}>
            <span className={cn("absolute top-0.5 h-5 w-5 rounded-full bg-card transition-all", settings.reminders ? "left-6.5" : "left-0.5")} />
          </button>
        </div>
      </section>

      <section className="pg-card mt-3 p-3" aria-label={t("Privacidad")}>
        <h2 className="flex items-center gap-1 border-b border-primary-950 pb-1 text-body-14 font-bold text-primary"><Icon name="lock" size={18} /> {t("Privacidad y datos")}</h2>
        <p className="mt-2 text-xs">{t("Tus viajes, chats y perfil se guardan solo en este dispositivo. Los precios de la app están en euros.")}</p>
        <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs">
          <Link to="/privacidad" className="font-semibold text-primary underline">{t("Política de privacidad")}</Link>
          <Link to="/terminos" className="font-semibold text-primary underline">{t("Términos de uso")}</Link>
        </p>
        {confirm ? (
          <div role="alertdialog" aria-label={t("Confirmar eliminación")} className="mt-3 rounded-xl border-2 border-destructive p-3 text-center">
            <p className="text-body-14 font-bold">{t("¿Eliminar tu cuenta y todos tus datos?")}</p>
            <p className="text-xs text-muted-foreground">{t("Se borran tus viajes, chats y perfil de este dispositivo. No se puede deshacer.")}</p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <PgButton variant="outline" onClick={() => setConfirm(false)}>{t("Cancelar")}</PgButton>
              <PgButton className="bg-destructive" onClick={() => { actions.deleteAccount(); toast(t("Cuenta y datos eliminados")); void navigate({ to: "/login", replace: true }); }}>{t("Eliminar")}</PgButton>
            </div>
          </div>
        ) : (
          <button type="button" onClick={() => setConfirm(true)} className="mt-2 flex min-h-11 items-center gap-1 text-body-14 font-semibold text-destructive"><Icon name="delete" size={20} /> {t("Eliminar mi cuenta y mis datos")}</button>
        )}
      </section>
    </AppScreen>
  );
}

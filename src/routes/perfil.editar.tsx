import { useRef, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { AppScreen } from "@/components/app/AppScreen";
import { Icon } from "@/components/app/Icon";
import { ProfileAvatar } from "@/components/app/Avatar";
import { photoError, toProfilePhoto } from "@/lib/profilePhoto";
import { Field, PgButton } from "@/components/app/ui";
import { actions, getState } from "@/lib/store";
import { pageHead } from "@/lib/seo";
import { APP_LANGUAGES, localeOf, t, translate } from "@/lib/i18n";

export const Route = createFileRoute("/perfil/editar")({
  head: () => pageHead("Editar perfil", "Cambia tu nombre, usuario, idioma, email o contraseña."),
  component: EditarPerfil,
});

const idiomas = APP_LANGUAGES;

function EditarPerfil() {
  const navigate = useNavigate();
  const [u] = useState(() => getState().user);
  const [language, setLanguage] = useState(u.language || "Español");
  const [name, setName] = useState(u.name);
  const [username, setUsername] = useState(u.username);
  const [birthdate, setBirthdate] = useState(u.birthdate);
  const [email, setEmail] = useState(u.email);
  const [pass, setPass] = useState("");
  const [pass2, setPass2] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [photo, setPhoto] = useState(u.photo);
  const fileInput = useRef<HTMLInputElement>(null);

  async function choosePhoto(file: File | undefined) {
    if (!file) return;
    const problem = photoError(file);
    if (problem) return setError(t(problem));
    try {
      setPhoto(await toProfilePhoto(file));
      setError("");
    } catch {
      setError(t("No se pudo abrir esa imagen. Prueba con otra."));
    }
  }
  const flag = idiomas.find((i) => i.name === language)?.flag ?? "🌐";

  const eye = (
    <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? t("Ocultar contraseña") : t("Mostrar contraseña")} className="text-primary-950">
      <Icon name={show ? "visibility" : "visibility_off"} size={20} />
    </button>
  );

  return (
    <AppScreen back={false}>
      <form
        className="flex flex-col gap-3 pt-6"
        onSubmit={(e) => {
          e.preventDefault();
          if (!username.trim()) return setError(t("El nombre de usuario no puede quedar vacío."));
          if (email && !/^\S+@\S+\.\S+$/.test(email)) return setError(t("Revisa el email."));
          if (pass && pass.length < 6) return setError(t("La contraseña debe tener al menos 6 caracteres."));
          if (pass !== pass2) return setError(t("Las contraseñas no coinciden."));
          actions.updateUser({ language, name: name.trim(), username: username.trim().replace(/^@/, ""), birthdate, email: email.trim(), ...(photo ? { photo } : {}) });
          toast(translate(localeOf(language), "Perfil actualizado"));
          void navigate({ to: "/perfil" });
        }}
      >
        <div className="flex flex-col items-center gap-2">
          <ProfileAvatar photo={photo} />
          <input ref={fileInput} type="file" accept="image/*" aria-label={t("Elegir foto de perfil")} className="sr-only" onChange={(e) => { void choosePhoto(e.target.files?.[0]); e.target.value = ""; }} />
          <button type="button" onClick={() => fileInput.current?.click()} className="rounded-full border border-primary-950 bg-card px-3 py-0.5 text-xs">
            {t("Cambiar foto de perfil")}
          </button>
        </div>
        <label className="pg-input">
          <span aria-hidden>{flag}</span>
          <select aria-label={t("Idioma")} value={language} onChange={(e) => setLanguage(e.target.value)} className="w-full appearance-none bg-transparent focus:outline-hidden">
            {idiomas.map((i) => <option key={i.name} value={i.name}>{i.name}</option>)}
          </select>
          <Icon name="keyboard_arrow_down" className="pointer-events-none text-primary" />
        </label>
        <Field label={t("Nombre y Apellidos")} name="name" placeholder={t("Modifica nombre y apellidos")} value={name} onChange={(e) => setName(e.target.value)} />
        <Field label={t("Nombre de usuario")} name="username" icon="person" placeholder={t("Modifica tu nombre de usuario")} value={username} onChange={(e) => setUsername(e.target.value)} />
        <Field label={t("Fecha de nacimiento")} name="birthdate" type="date" icon="calendar_month" value={birthdate} onChange={(e) => setBirthdate(e.target.value)} />
        <Field label={t("Email")} name="email" type="email" icon="mail" placeholder={t("Escribe tu mail")} value={email} onChange={(e) => setEmail(e.target.value)} />
        <Field label={t("Nueva contraseña")} name="password" type={show ? "text" : "password"} icon="lock" placeholder={t("Escribe una contraseña")} value={pass} onChange={(e) => setPass(e.target.value)} trailing={eye} />
        <Field label={t("Verificar nueva contraseña")} name="password2" type={show ? "text" : "password"} icon="lock" placeholder={t("Repite tu contraseña")} value={pass2} onChange={(e) => setPass2(e.target.value)} trailing={eye} />
        {error && <p role="alert" className="text-xs font-semibold text-destructive">{error}</p>}
        <div className="flex gap-2 pt-1">
          <PgButton type="button" variant="outline" className="flex-1" onClick={() => navigate({ to: "/perfil" })}>{t("Cancelar")}</PgButton>
          <PgButton type="submit" className="flex-1">{t("Finalizar")}</PgButton>
        </div>
      </form>
    </AppScreen>
  );
}

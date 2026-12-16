import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Logo } from "@/components/app/Logo";
import { Field, PgButton } from "@/components/app/ui";
import { actions } from "@/lib/store";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/registro")({
  head: () => pageHead("Crear cuenta", "Regístrate en Plan & Go y empieza a organizar tus viajes."),
  component: Registro,
});

function Registro() {
  const navigate = useNavigate();
  const [f, setF] = useState({ name: "", username: "", email: "", birthdate: "", password: "", confirm: "" });
  const [terms, setTerms] = useState(false);
  const [error, setError] = useState("");
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: e.target.value });

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!f.name.trim() || !f.email.includes("@")) return setError("Escribe tu nombre y un correo válido.");
    if (f.password.length < 6) return setError("La contraseña debe tener al menos 6 caracteres.");
    if (f.password !== f.confirm) return setError("Las contraseñas no coinciden.");
    if (!terms) return setError("Acepta los términos para continuar.");
    actions.register({ name: f.name.trim(), username: f.username.trim() || f.name.trim().toLowerCase(), email: f.email, birthdate: f.birthdate });
    void navigate({ to: "/encuesta" });
  }

  return (
    <div className="flex flex-1 flex-col px-7 pb-8 pt-8">
      <Logo className="mx-auto w-32" />
      <h1 className="mt-4 text-center text-title-24 font-bold text-primary-950">Crea tu cuenta</h1>
      <p className="mt-1 text-center text-body-14 text-muted-foreground">Tu próxima aventura empieza aquí.</p>
      <form onSubmit={submit} className="mt-6 flex flex-col gap-3" noValidate>
        <Field label="Nombre" name="name" icon="person" placeholder="Laura" value={f.name} onChange={set("name")} autoComplete="name" />
        <Field label="Nombre de usuario" name="username" icon="account_circle" placeholder="laura.viaja" value={f.username} onChange={set("username")} />
        <Field label="Correo electrónico" name="email" type="email" icon="mail" placeholder="tucorreo@email.com" value={f.email} onChange={set("email")} autoComplete="email" />
        <Field label="Fecha de nacimiento" name="birthdate" type="date" icon="cake" value={f.birthdate} onChange={set("birthdate")} />
        <Field label="Contraseña" name="password" type="password" icon="lock" placeholder="Mínimo 6 caracteres" value={f.password} onChange={set("password")} autoComplete="new-password" />
        <Field label="Repite la contraseña" name="confirm" type="password" icon="lock" value={f.confirm} onChange={set("confirm")} autoComplete="new-password" />
        <label className="mt-1 flex items-center gap-2 text-xs">
          <input type="checkbox" checked={terms} onChange={(e) => setTerms(e.target.checked)} className="h-4 w-4 accent-primary" />
          <span>Acepto los <Link to="/terminos" className="font-semibold text-primary underline">términos</Link> y la <Link to="/privacidad" className="font-semibold text-primary underline">política de privacidad</Link></span>
        </label>
        {error && <p role="alert" className="text-xs font-semibold text-destructive">{error}</p>}
        <PgButton type="submit" variant="sky" size="lg" block className="mt-2">
          Registrarse
        </PgButton>
      </form>
      <Link to="/login" className="mt-6 text-center text-body-14">
        ¿Ya tienes cuenta? <span className="font-bold text-primary">Inicia sesión</span>
      </Link>
    </div>
  );
}

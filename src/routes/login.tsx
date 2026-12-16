import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Logo } from "@/components/app/Logo";
import { Icon } from "@/components/app/Icon";
import { Field, PgButton } from "@/components/app/ui";
import { actions } from "@/lib/store";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/login")({
  head: () => pageHead("Iniciar sesión", "Entra en Plan & Go y sigue planificando tus viajes."),
  component: Login,
});

function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.includes("@") || password.length < 1) {
      setError("Escribe tu correo y tu contraseña.");
      return;
    }
    actions.login(email);
    void navigate({ to: "/inicio" });
  }

  return (
    <div className="flex flex-1 flex-col px-7 pb-8 pt-10">
      <Logo className="mx-auto w-44" />
      <h1 className="mt-6 text-center text-title-32 font-bold text-primary-950">¡Hola de nuevo!</h1>
      <p className="mt-1 text-center text-body-14 text-muted-foreground">Inicia sesión para seguir planificando.</p>
      <form onSubmit={submit} className="mt-8 flex flex-col gap-4" noValidate>
        <Field label="Correo electrónico" name="email" type="email" icon="mail" placeholder="tucorreo@email.com" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
        <Field
          label="Contraseña"
          name="password"
          type={show ? "text" : "password"}
          icon="lock"
          placeholder="••••••••"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="current-password"
          trailing={
            <button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? "Ocultar contraseña" : "Mostrar contraseña"} className="text-primary">
              <Icon name={show ? "visibility_off" : "visibility"} size={20} />
            </button>
          }
        />
        <Link to="/recuperar" search={email.includes("@") ? { correo: email } : {}} className="-mt-2 self-end text-xs font-semibold text-primary underline-offset-2 hover:underline">
          ¿Olvidaste tu contraseña?
        </Link>
        {error && <p role="alert" className="text-xs font-semibold text-destructive">{error}</p>}
        <PgButton type="submit" size="lg" block className="mt-2">
          Iniciar sesión
        </PgButton>
      </form>
      <div className="my-6 flex items-center gap-3 text-xs text-muted-foreground">
        <span className="h-px flex-1 bg-primary-250" /> o <span className="h-px flex-1 bg-primary-250" />
      </div>
      <Link to="/registro" className="text-center text-body-14">
        ¿No tienes cuenta? <span className="font-bold text-primary">Regístrate</span>
      </Link>
    </div>
  );
}

import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { Icon } from "@/components/app/Icon";
import { Field, PgButton, pgButton } from "@/components/app/ui";
import { passwordRules } from "@/lib/password";
import { cn } from "@/lib/utils";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/recuperar")({
  validateSearch: (s: Record<string, unknown>): { correo?: string } => (typeof s["correo"] === "string" && s["correo"] ? { correo: s["correo"] } : {}),
  head: () => pageHead("Recuperar contraseña", "Crea una contraseña nueva para volver a entrar en Plan & Go."),
  component: Recuperar,
});

/** Recuperar contraseña: correo → contraseña nueva → vuelta al inicio de sesión. */
function Recuperar() {
  const navigate = useNavigate();
  const [step, setStep] = useState<0 | 1>(0);
  const [email, setEmail] = useState(Route.useSearch().correo ?? "");
  const [pass, setPass] = useState("");
  const [pass2, setPass2] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const rules = passwordRules(pass);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (step === 0) {
      if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setError("Escribe el correo con el que te registraste.");
      setError("");
      return setStep(1);
    }
    if (!rules.length) return setError("La contraseña debe tener al menos 8 caracteres.");
    if (!rules.mix) return setError("La contraseña debe incluir una letra y un número.");
    if (pass !== pass2) return setError("Las contraseñas no coinciden.");
    toast.success("Contraseña cambiada. Ya puedes iniciar sesión.");
    void navigate({ to: "/login" });
  }

  const eye = (
    <button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? "Ocultar contraseña" : "Mostrar contraseña"} className="text-primary">
      <Icon name={show ? "visibility" : "visibility_off"} size={20} />
    </button>
  );

  if (step === 0) {
    return (
      <div className="flex flex-1 flex-col px-7 pb-8 pt-16">
        <h1 className="text-center text-title-24 font-medium text-primary-950">¿Olvidaste la contraseña?</h1>
        <p className="mt-4 text-center text-xs font-semibold text-primary-950">Introduce el correo electrónico asociado a tu cuenta y te enviaremos un enlace para restablecerla.</p>
        <Icon name="key" size={84} className="mx-auto mt-5 text-primary-950" />
        <form onSubmit={submit} className="mt-6 flex flex-col gap-4" noValidate>
          <Field label="Email" name="email" type="email" icon="mail" placeholder="Escribe tu cuenta email…" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
          {error && <p role="alert" className="text-xs font-semibold text-destructive">{error}</p>}
          <PgButton type="submit" size="lg" block className="mt-2 px-2">Enviar enlace de recuperación</PgButton>
        </form>
        <p className="mt-8 text-center text-xs text-primary">¿Volver al inicio de la sesión?</p>
        <Link to="/login" className={cn(pgButton({ variant: "sky", size: "lg", block: true }), "mt-3")}>Iniciar sesión</Link>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col px-7 pb-8 pt-20">
      <h1 className="text-center text-title-24 font-medium text-primary-950">Cambiar contraseña</h1>
      <form onSubmit={submit} className="mt-12 flex flex-col gap-4" noValidate>
        <Field label="Nueva contraseña" name="password" type={show ? "text" : "password"} icon="key" placeholder="Escribe tu contraseña" value={pass} onChange={(e) => setPass(e.target.value)} autoComplete="new-password" trailing={eye} />
        <Field label="Confirmar nueva contraseña" name="password2" type={show ? "text" : "password"} icon="key" placeholder="Escribe tu contraseña" value={pass2} onChange={(e) => setPass2(e.target.value)} autoComplete="new-password" trailing={eye} />
        <ul className="mt-2 flex flex-col gap-0.5 text-xs">
          <li className={cn("flex items-center gap-1", rules.length ? "font-bold text-primary" : "text-primary")}>{rules.length && <Icon name="check" size={14} />} Mínimo 8 caracteres<span className="sr-only">{rules.length ? " (cumplido)" : " (pendiente)"}</span></li>
          <li className={cn("flex items-center gap-1", rules.mix ? "font-bold text-primary" : "text-primary")}>{rules.mix && <Icon name="check" size={14} />} Incluye una letra y un número<span className="sr-only">{rules.mix ? " (cumplido)" : " (pendiente)"}</span></li>
        </ul>
        {error && <p role="alert" className="text-xs font-semibold text-destructive">{error}</p>}
        <PgButton type="submit" size="lg" block className="mt-4">Guardar y continuar</PgButton>
      </form>
    </div>
  );
}

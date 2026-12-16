import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Icon } from "@/components/app/Icon";
import { PgButton } from "@/components/app/ui";
import { surveySteps } from "@/lib/data";
import { actions } from "@/lib/store";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/encuesta")({
  validateSearch: (s: Record<string, unknown>): { desde?: "perfil" } => (s["desde"] === "perfil" ? { desde: "perfil" } : {}),
  head: () => pageHead("Tu perfil viajero", "Cuéntanos cómo viajas en tres pasos y recibe recomendaciones a tu medida."),
  component: Encuesta,
});

function Encuesta() {
  const navigate = useNavigate();
  const fromProfile = Route.useSearch().desde === "perfil";
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string[]>>({});
  const s = surveySteps[step] ?? surveySteps[0]!;
  const last = step === surveySteps.length - 1;

  function toggle(qid: string, opt: string, multi?: boolean) {
    setAnswers((a) => {
      const cur = a[qid] ?? [];
      if (!multi) return { ...a, [qid]: [opt] };
      return { ...a, [qid]: cur.includes(opt) ? cur.filter((o) => o !== opt) : [...cur, opt] };
    });
  }

  function next() {
    if (last) {
      actions.finishOnboarding(answers);
      void navigate({ to: fromProfile ? "/perfil" : "/bienvenida" });
    } else setStep(step + 1);
  }

  return (
    <div className="flex flex-1 flex-col px-6 pb-8 pt-5">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => (step === 0 ? (fromProfile ? navigate({ to: "/perfil" }) : window.history.back()) : setStep(step - 1))}
          aria-label="Volver"
          className="flex h-10 w-10 items-center justify-center rounded-full text-accent hover:bg-muted"
        >
          <Icon name="arrow_back" size={26} />
        </button>
        <div className="flex flex-1 gap-1.5" aria-label={`Paso ${step + 1} de ${surveySteps.length}`}>
          {surveySteps.map((_, n) => (
            <span key={n} className={`h-1.5 flex-1 rounded-full ${n <= step ? "bg-accent" : "bg-primary-250"}`} />
          ))}
        </div>
        <span className="w-10 text-right text-xs font-bold text-primary">{step + 1}/{surveySteps.length}</span>
      </div>

      <div key={step} className="animate-in fade-in slide-in-from-right-4 duration-300">
        <h1 className="mt-6 text-center text-title-24 font-bold text-primary-950">{s.title}</h1>
        <p className="text-center text-body-14 text-muted-foreground">{s.subtitle}</p>
        <div className="mt-5 flex flex-col gap-5">
          {s.questions.map((q) => (
            <fieldset key={q.id}>
              <legend className="mb-2 text-body-14 font-bold">{q.label}</legend>
              <div className="flex flex-col gap-2">
                {q.options.map(({ label: o, emoji }) => {
                  const sel = (answers[q.id] ?? []).includes(o);
                  return (
                    <button key={o} type="button" data-selected={sel} aria-pressed={sel} onClick={() => toggle(q.id, o, q.multi)} className="pg-option">
                      <span aria-hidden className="w-6 shrink-0 text-center text-base leading-none">{emoji}</span>
                      <span className="flex-1">{o}</span>
                      {sel && <Icon name="check_circle" size={18} fill />}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          ))}
        </div>
      </div>
      <PgButton size="lg" block className="mt-8" onClick={next}>
        {last ? "Finalizar" : "Siguiente"}
      </PgButton>
    </div>
  );
}

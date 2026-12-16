import { useState } from "react";
import { REVIEW_LIMITS, collectionActions, reviewError, type OwnReview } from "@/lib/collections";
import { Icon } from "./Icon";
import { Field, PgButton } from "./ui";

type Props = { target: Pick<OwnReview, "kind" | "placeId">; placeName: string; mine: OwnReview | undefined; onClose: () => void };

/** Hoja inferior para escribir, cambiar o borrar mi opinión de un sitio (mismo aspecto que la de filtros). */
export function ReviewSheet({ target, placeName, mine, onClose }: Props) {
  const [stars, setStars] = useState(mine?.stars ?? 0);
  const [title, setTitle] = useState(mine?.title ?? "");
  const [text, setText] = useState(mine?.text ?? "");
  const [error, setError] = useState<string | null>(null);

  const save = () => {
    const draft = { stars, title, text };
    const problem = reviewError(draft);
    setError(problem);
    if (problem) return;
    collectionActions.saveReview(target, draft);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end bg-primary-950/40 animate-in fade-in">
      <button type="button" aria-label="Cerrar opinión" tabIndex={-1} className="absolute inset-0 cursor-default" onClick={onClose} />
      <div role="dialog" aria-modal="true" aria-label="Tu opinión" className="relative flex max-h-[88%] flex-col rounded-t-3xl bg-background shadow-soft animate-in slide-in-from-bottom">
        <div className="flex items-center justify-between px-5 pb-2 pt-4">
          <h2 className="text-title-16 font-bold text-primary-950">Tu opinión</h2>
          <button type="button" aria-label="Cerrar opinión" onClick={onClose} className="flex h-9 w-9 items-center justify-center rounded-full text-primary hover:bg-muted">
            <Icon name="close" />
          </button>
        </div>
        <div className="flex flex-1 flex-col gap-3 overflow-y-auto px-5 pb-4">
          <p className="text-body-14 text-muted-foreground">{placeName}</p>
          <div role="radiogroup" aria-label="Puntuación" className="flex items-center gap-1 text-accent">
            {[1, 2, 3, 4, 5].map((i) => (
              <button key={i} type="button" role="radio" aria-checked={stars === i} aria-label={`${i} ${i === 1 ? "estrella" : "estrellas"}`} onClick={() => { setStars(i); setError(null); }} className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-muted">
                <Icon name="star" size={28} fill={i <= stars} />
              </button>
            ))}
          </div>
          <Field label="Título (opcional)" name="opinion-titulo" value={title} maxLength={REVIEW_LIMITS.title} onChange={(e) => setTitle(e.target.value)} />
          <label className="block" htmlFor="opinion-texto">
            <span className="pg-label">Tu opinión</span>
            <textarea
              id="opinion-texto"
              value={text}
              maxLength={REVIEW_LIMITS.text}
              onChange={(e) => { setText(e.target.value); setError(null); }}
              rows={4}
              placeholder="Cuenta qué te pareció"
              className="w-full rounded-lg border border-input bg-card px-3 py-2 text-sm text-foreground placeholder:text-neutral-700 focus:outline-hidden focus:ring-2 focus:ring-ring"
            />
          </label>
          {error && <p role="alert" className="text-xs font-semibold text-destructive">{error}</p>}
        </div>
        <div className="flex gap-3 border-t border-primary-250 px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3">
          {mine ? (
            <PgButton variant="outline" className="flex-1" onClick={() => { collectionActions.deleteReview(target); onClose(); }}>Borrar</PgButton>
          ) : (
            <PgButton variant="outline" className="flex-1" onClick={onClose}>Cancelar</PgButton>
          )}
          <PgButton className="flex-[2]" onClick={save}>Guardar opinión</PgButton>
        </div>
      </div>
    </div>
  );
}

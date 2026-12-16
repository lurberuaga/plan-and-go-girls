import { toast } from "sonner";
import { actions, isFavorite, useAppState, type Favorite } from "@/lib/store";
import { cn } from "@/lib/utils";
import { Icon } from "./Icon";

/** Corazón para guardar un restaurante, una actividad o un destino en Favoritos (pestaña de Mis viajes). */
export function FavoriteButton({ kind, id, name, className }: Favorite & { name: string; className?: string }) {
  const on = isFavorite(useAppState(), kind, id);
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={on ? `Quitar ${name} de favoritos` : `Guardar ${name} en favoritos`}
      onClick={() => {
        actions.toggleFavorite({ kind, id });
        toast(on ? "Quitado de favoritos." : "Guardado en Favoritos. Lo tienes en Mis viajes.");
      }}
      className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-accent hover:bg-muted", className)}
    >
      <Icon name="favorite" size={22} fill={on} />
    </button>
  );
}

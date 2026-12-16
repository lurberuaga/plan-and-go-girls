import type { ReactNode } from "react";
import { Icon } from "./Icon";

/** Recuadro con los datos del próximo viaje (Coches y Buscar amig@ del Figma). */
export function TripSummary({ rows, onFilter }: { rows: [string, ReactNode][]; onFilter?: () => void }) {
  return (
    <div className="flex items-start gap-2">
      <dl className="pg-card flex flex-1 flex-col gap-1.5 p-3 text-xs">
        {rows.map(([k, v]) => (
          <div key={k} className="flex gap-1">
            <dt className="font-bold">{k}:</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      {onFilter && (
        <button type="button" onClick={onFilter} aria-label="Filtrar" className="flex h-10 w-10 items-center justify-center rounded-full text-primary hover:bg-muted">
          <Icon name="filter_list" size={28} />
        </button>
      )}
    </div>
  );
}

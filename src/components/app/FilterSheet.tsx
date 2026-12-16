import { useState } from "react";
import { countActive, toggleOption, type FilterGroup, type FilterSelection } from "@/lib/filters";
import { Icon } from "./Icon";
import { Chip, PgButton } from "./ui";

type Props = {
  groups: FilterGroup[];
  value: FilterSelection;
  onChange: (v: FilterSelection) => void;
  sortOptions: string[];
  sort: string;
  onSort: (s: string) => void;
  resultCount: number;
  /** Grupo cuyas opciones se muestran como accesos rápidos junto al botón de filtros. */
  quickGroup?: string | undefined;
};

/** Barra de filtros: botón "Filtros" + accesos rápidos, y hoja inferior con todos los filtros. */
export function FilterBar({ groups, value, onChange, sortOptions, sort, onSort, resultCount, quickGroup }: Props) {
  const [open, setOpen] = useState(false);
  const active = countActive(value) + (sort !== sortOptions[0] ? 1 : 0);
  const quick = groups.find((g) => g.id === quickGroup);

  return (
    <>
      <div className="-mx-5 mt-3 flex items-center gap-2 overflow-x-auto px-5 pb-1">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex shrink-0 items-center gap-1 rounded-full border-2 border-primary bg-card px-3 py-1 text-xs font-bold text-primary"
        >
          <Icon name="tune" size={16} /> Filtros
          {active > 0 && (
            <span className="ml-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-caption-10 text-accent-foreground">{active}</span>
          )}
        </button>
        {quick?.options.map((o) => (
          <Chip key={o} active={(value[quick.id] ?? []).includes(o)} onClick={() => onChange(toggleOption(value, quick, o))}>
            {o}
          </Chip>
        ))}
      </div>

      {open && (
        <div className="fixed inset-0 z-50 flex flex-col justify-end bg-primary-950/40 animate-in fade-in">
          <button type="button" aria-label="Cerrar filtros" tabIndex={-1} className="absolute inset-0 cursor-default" onClick={() => setOpen(false)} />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Filtros"
            className="relative flex max-h-[88%] flex-col rounded-t-3xl bg-background shadow-soft animate-in slide-in-from-bottom"
          >
            <div className="flex items-center justify-between px-5 pb-2 pt-4">
              <h2 className="text-title-16 font-bold text-primary-950">Filtros</h2>
              <button type="button" aria-label="Cerrar filtros" onClick={() => setOpen(false)} className="flex h-9 w-9 items-center justify-center rounded-full text-primary hover:bg-muted">
                <Icon name="close" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-5 pb-4">
              <Section label="Ordenar por" icon="filter_list">
                {sortOptions.map((s) => (
                  <Chip key={s} active={sort === s} onClick={() => onSort(s)}>
                    {s}
                  </Chip>
                ))}
              </Section>
              {groups.map((g) => (
                <Section key={g.id} label={g.label} icon={g.icon}>
                  {g.options.map((o) => (
                    <Chip key={o} active={(value[g.id] ?? []).includes(o)} onClick={() => onChange(toggleOption(value, g, o))}>
                      {o}
                    </Chip>
                  ))}
                </Section>
              ))}
            </div>
            <div className="flex gap-3 border-t border-primary-250 px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3">
              <PgButton
                variant="outline"
                className="flex-1"
                onClick={() => {
                  onChange({});
                  onSort(sortOptions[0] ?? "");
                }}
              >
                Limpiar
              </PgButton>
              <PgButton className="flex-[2]" onClick={() => setOpen(false)}>
                Ver {resultCount} {resultCount === 1 ? "resultado" : "resultados"}
              </PgButton>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function Section({ label, icon, children }: { label: string; icon?: FilterGroup["icon"]; children: React.ReactNode }) {
  return (
    <section className="border-b border-primary-150 py-3 last:border-0">
      <h3 className="mb-2 flex items-center gap-1.5 text-body-14 font-bold text-primary-950">
        {icon && <Icon name={icon} size={18} className="text-accent" />} {label}
      </h3>
      <div className="flex flex-wrap gap-2">{children}</div>
    </section>
  );
}

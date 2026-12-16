import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Icon } from "@/components/app/Icon";
import { getTripClimate } from "@/lib/weather.functions";
import { useAppState } from "@/lib/store";

export function TripClimate(props: { city: string; country: string; start: string; end: string }) {
  const getClimate = useServerFn(getTripClimate);
  const query = useQuery({
    queryKey: ["clima-medio", props.city, props.country, props.start, props.end],
    queryFn: () => getClimate({ data: props }),
    staleTime: 6 * 60 * 60 * 1000,
    retry: 1,
  });
  const summary = query.data?.ok ? query.data.summary : null;
  const unit = useAppState().settings.tempUnit;
  const temp = (celsius: number) => (unit === "F" ? `${Math.round(celsius * 9 / 5 + 32)} °F` : `${celsius} °C`);

  return (
    <section className="pg-card mt-3 p-3" aria-label="Clima medio del viaje" aria-busy={query.isPending}>
      <h3 className="flex items-center gap-1 border-b border-primary-950 pb-1 text-body-14 font-bold text-primary"><Icon name="sunny" size={18} /> Clima medio</h3>
      {query.isPending ? (
        <div className="mt-3 flex animate-pulse flex-col gap-2" aria-label="Cargando clima medio">
          <div className="h-7 w-32 rounded bg-muted" />
          <div className="h-4 w-full rounded bg-muted" />
          <div className="h-4 w-3/4 rounded bg-muted" />
        </div>
      ) : summary ? (
        <div className="mt-2">
          <div className="flex items-end justify-between gap-3">
            <p className="text-title-24 font-bold text-primary-950">{temp(summary.mean)} <span className="text-xs font-semibold text-muted-foreground">de media</span></p>
            <p className="text-right text-xs font-semibold text-primary">{summary.label}</p>
          </div>
          <div className="mt-2 grid grid-cols-3 gap-2 text-center text-xs">
            <p className="rounded-lg bg-muted p-2">Mínima<strong className="block text-body-14 text-primary-950">{temp(summary.min)}</strong></p>
            <p className="rounded-lg bg-muted p-2">Máxima<strong className="block text-body-14 text-primary-950">{temp(summary.max)}</strong></p>
            <p className="rounded-lg bg-muted p-2">Días de lluvia<strong className="block text-body-14 text-primary-950">{summary.rainPct} %</strong></p>
          </div>
          <p className="mt-2 text-xs"><strong>Ropa recomendada:</strong> {summary.clothing}</p>
          <p className="mt-2 text-caption-10 text-muted-foreground">
            Media de {summary.years[0]}–{summary.years.at(-1)} para estas mismas fechas en {summary.location}. Fuente: <a href="https://open-meteo.com/en/docs/historical-weather-api" target="_blank" rel="noreferrer" className="underline">Open-Meteo</a>. No es una previsión.
          </p>
        </div>
      ) : (
        <div className="mt-2 text-center text-xs">
          <p>{query.data?.ok === false ? query.data.message : "No hemos podido cargar el clima medio."}</p>
          <button type="button" onClick={() => void query.refetch()} className="mt-2 min-h-11 rounded-md px-3 font-semibold text-primary underline">Reintentar</button>
        </div>
      )}
    </section>
  );
}

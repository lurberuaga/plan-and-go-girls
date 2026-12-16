import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Icon } from "@/components/app/Icon";
import { getCityCenter, getStop } from "@/lib/geo.functions";
import { routeKm, stopName, type MapStop } from "@/lib/geo";

type Point = { lat: number; lon: number };
/** Planes ya buscados en esta visita (encontrados o no), para no repetir la búsqueda al reabrir el mapa. */
const found = new Map<string, MapStop | null>();
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Ruta del día en el mapa: el mapa se abre enseguida centrado en el destino y los planes
 * van apareciendo de uno en uno (el buscador de OpenStreetMap admite una consulta por segundo).
 */
export function ItineraryMap({ city, country, day, items }: { city: string; country: string; day: string; items: string[] }) {
  const [open, setOpen] = useState(false);
  const locateCity = useServerFn(getCityCenter);
  const locateStop = useServerFn(getStop);
  const short = items.slice(0, 8);
  const places = short.filter((item) => stopName(item)).length;
  const key = short.join("|");
  const centerQuery = useQuery({
    queryKey: ["mapa-centro", city, country],
    queryFn: () => locateCity({ data: { city, country } }),
    enabled: open,
    staleTime: Infinity,
    retry: 1,
  });
  const center = centerQuery.data?.ok ? centerQuery.data.center : null;
  const lat = center?.lat;
  const lon = center?.lon;

  const [progress, setProgress] = useState<{ key: string; stops: MapStop[]; done: boolean }>({ key: "", stops: [], done: false });
  useEffect(() => {
    if (!open || lat === undefined || lon === undefined) return;
    let cancelled = false;
    const list = key ? key.split("|") : [];
    void (async () => {
      const stops: MapStop[] = [];
      setProgress({ key, stops: [], done: list.length === 0 });
      for (const [index, item] of list.entries()) {
        if (!stopName(item)) continue;
        const id = `${city}|${item}`;
        if (!found.has(id)) {
          const stop = await locateStop({ data: { city, item, index, center: { lat, lon } } }).catch(() => null);
          if (cancelled) return;
          found.set(id, stop);
          await wait(1100);
          if (cancelled) return;
        }
        const stop = found.get(id);
        if (stop) {
          stops.push({ ...stop, index });
          setProgress({ key, stops: [...stops], done: false });
        }
      }
      setProgress({ key, stops: [...stops], done: true });
    })();
    return () => { cancelled = true; };
  }, [open, lat, lon, key, city, locateStop]);

  const current = progress.key === key ? progress : { key, stops: [], done: false };
  const missing = places - current.stops.length;

  return (
    <div className="mt-1">
      <button type="button" aria-expanded={open} onClick={() => setOpen((v) => !v)} className="flex min-h-8 items-center gap-1 text-caption-10 font-bold text-primary">
        <Icon name="map" size={16} /> {open ? "Ocultar mapa" : "Ver ruta en el mapa"}
      </button>
      {open && (
        centerQuery.isPending ? (
          <div className="mt-1 h-48 animate-pulse rounded-xl bg-muted" role="status" aria-label={`Abriendo el mapa del ${day}`} />
        ) : !centerQuery.data?.ok ? (
          <p className="mt-1 text-caption-10">No hemos podido cargar el mapa. <button type="button" className="font-bold text-primary underline" onClick={() => void centerQuery.refetch()}>Reintentar</button></p>
        ) : !center ? (
          <p className="mt-1 text-caption-10 text-muted-foreground">No hemos podido situar {city} en el mapa. Comprueba el nombre del destino del viaje.</p>
        ) : (
          <>
            <StopsMap center={center} stops={current.stops} label={`Ruta del ${day}`} />
            <p className="mt-1 text-caption-10 text-muted-foreground" role="status">
              {current.stops.map((s, i) => `${i + 1}. ${s.name}`).join(" → ")}
              {current.stops.length > 1 && ` · Unos ${routeKm(current.stops)} km en línea recta (aproximado)`}
              {!current.done
                ? `${current.stops.length ? " · " : ""}Situando los planes en el mapa…`
                : current.stops.length === 0
                  ? "No hemos podido situar en el mapa los planes de este día. Prueba a escribir el nombre del sitio."
                  : missing > 0 ? ` · ${missing} ${missing === 1 ? "plan sin situar" : "planes sin situar"}` : ""}
            </p>
          </>
        )
      )}
    </div>
  );
}

type Leaflet = typeof import("leaflet");
type MapParts = { L: Leaflet; map: import("leaflet").Map; layer: import("leaflet").LayerGroup };

function StopsMap({ center, stops, label }: { center: Point; stops: MapStop[]; label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [parts, setParts] = useState<MapParts | null>(null);
  const { lat, lon } = center;

  // El mapa se crea una vez, centrado en el destino.
  useEffect(() => {
    let map: import("leaflet").Map | undefined;
    let cancelled = false;
    void (async () => {
      const L = (await import("leaflet")).default;
      await import("leaflet/dist/leaflet.css");
      if (cancelled || !ref.current) return;
      map = L.map(ref.current, { zoomControl: true, attributionControl: true }).setView([lat, lon], 12);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 18, attribution: "© OpenStreetMap contributors" }).addTo(map);
      setParts({ L, map, layer: L.layerGroup().addTo(map) });
    })();
    return () => {
      cancelled = true;
      setParts(null);
      map?.remove();
    };
  }, [lat, lon]);

  // Las paradas se van pintando según se encuentran.
  useEffect(() => {
    if (!parts || !ref.current) return;
    const { L, map, layer } = parts;
    const color = getComputedStyle(ref.current).getPropertyValue("--color-accent").trim() || "orange";
    const pts = stops.map((s): [number, number] => [s.lat, s.lon]);
    layer.clearLayers();
    if (pts.length > 1) L.polyline(pts, { color, weight: 4, opacity: 0.9, dashArray: "6 8" }).addTo(layer);
    stops.forEach((s, i) => {
      L.circleMarker([s.lat, s.lon], { radius: 9, color: "white", weight: 2, fillColor: color, fillOpacity: 1 })
        .bindTooltip(String(i + 1), { permanent: true, direction: "center", className: "pg-map-number" })
        .bindPopup(`${i + 1}. ${s.name}`)
        .addTo(layer);
    });
    const first = pts[0];
    if (pts.length > 1) map.fitBounds(L.latLngBounds(pts), { padding: [28, 28], maxZoom: 15 });
    else if (first) map.setView(first, 14);
  }, [parts, stops]);

  return <div ref={ref} role="img" aria-label={label} className="relative z-0 mt-1 h-48 w-full overflow-hidden rounded-xl" />;
}

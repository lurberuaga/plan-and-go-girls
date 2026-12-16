import { useEffect, useRef } from "react";
import type { TransitLine } from "@/lib/data";

/** Mapa de OpenStreetMap con las líneas y paradas principales. Leaflet se carga solo en el navegador. */
export function TransitMap({ center, lines }: { center: [number, number]; lines: TransitLine[] }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let map: import("leaflet").Map | undefined;
    let cancelled = false;
    void (async () => {
      const L = (await import("leaflet")).default;
      await import("leaflet/dist/leaflet.css");
      if (cancelled || !ref.current) return;
      map = L.map(ref.current, { zoomControl: true, attributionControl: true }).setView(center, 13);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 18, attribution: "© OpenStreetMap contributors" }).addTo(map);
      const all: [number, number][] = [];
      for (const line of lines) {
        const pts = line.stops.map((s) => s.at);
        all.push(...pts);
        L.polyline(pts, { color: line.color, weight: 6, opacity: 0.9 }).bindTooltip(line.name).addTo(map);
        for (const s of line.stops) {
          L.circleMarker(s.at, { radius: 5, color: "#ffffff", weight: 2, fillColor: line.color, fillOpacity: 1 }).bindTooltip(s.name).addTo(map);
        }
      }
      if (all.length) map.fitBounds(L.latLngBounds(all), { padding: [16, 16] });
    })();
    return () => { cancelled = true; map?.remove(); };
  }, [center, lines]);
  return <div ref={ref} role="img" aria-label="Mapa de líneas de transporte público" className="relative z-0 h-64 w-full overflow-hidden rounded-xl" />;
}

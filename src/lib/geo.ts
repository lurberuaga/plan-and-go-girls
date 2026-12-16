export type MapStop = { index: number; name: string; lat: number; lon: number };

/** Nombre del sitio de un plan del itinerario ("10:00 Museo Británico · entrada" → "Museo Británico"); null si no es un sitio. */
export function stopName(item: string): string | null {
  let text = item.replace(/^\s*\d{1,2}[:.]\d{2}\s*/, "").trim();
  if (/^(plan b|vuelta a casa|llegada|tarde libre|desayuno|descans)/i.test(text)) return null;
  text = text.replace(/^(comida|cena|almuerzo|brunch|check-in|paseo|visita|entrada)\s+(en|a|al|por|de)\s+(el\s+|la\s+|los\s+|las\s+)?/i, "");
  text = (text.split(/\s[·(–-]\s?|\(/)[0] ?? text).replace(/\s+(al atardecer|al amanecer|de noche|por la mañana|por la tarde)$/i, "").trim();
  return text.length >= 3 ? text : null;
}

const rad = (d: number) => (d * Math.PI) / 180;

/** Distancia en km entre dos puntos (línea recta). */
export function distanceKm(a: { lat: number; lon: number }, b: { lat: number; lon: number }): number {
  const h = Math.sin(rad(b.lat - a.lat) / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lon - a.lon) / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(h));
}

/** Kilómetros en línea recta de la ruta, en el orden de las paradas (un decimal). */
export function routeKm(stops: { lat: number; lon: number }[]): number {
  let km = 0;
  for (let i = 1; i < stops.length; i++) km += distanceKm(stops[i - 1]!, stops[i]!);
  return Math.round(km * 10) / 10;
}

/** Cambio del día publicado por el Banco Central Europeo (a través de Frankfurter, sin clave). */
export async function fetchEuroRate(code: string): Promise<{ rate: number; date: string } | null> {
  try {
    const res = await fetch(`https://api.frankfurter.dev/v1/latest?base=EUR&symbols=${encodeURIComponent(code)}`, { signal: AbortSignal.timeout(5000) });
    if (!res.ok) return null;
    const body: unknown = await res.json();
    if (typeof body !== "object" || body === null) return null;
    const rates: unknown = "rates" in body ? body.rates : null;
    const date: unknown = "date" in body ? body.date : null;
    if (typeof rates !== "object" || rates === null || typeof date !== "string") return null;
    const rate: unknown = Object.entries(rates).find(([key]) => key === code)?.[1];
    return typeof rate === "number" && rate > 0 ? { rate, date } : null;
  } catch (error) {
    console.error("No se pudo consultar el cambio de moneda", error);
    return null;
  }
}

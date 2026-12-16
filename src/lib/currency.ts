/** Moneda de un país que no usa el euro, con un cambio orientativo y dónde conseguirla. */
export type Currency = {
  code: string;
  name: string;
  symbol: string;
  /** Unidades de la moneda por 1 € (valor orientativo, se sustituye por el cambio del día si está disponible). */
  perEuro: number;
  /** Dónde conseguirla. */
  where: string;
};

const CARD = "Lo más cómodo es sacar en un cajero al llegar con una tarjeta sin comisiones y pagar con tarjeta siempre que puedas. Evita las casas de cambio del aeropuerto y, si el datáfono pregunta, paga siempre en la moneda local.";
const CASH = "Lleva algo de efectivo: en mercados, taxis y sitios pequeños no siempre aceptan tarjeta.";

const CURRENCIES: Record<string, Currency> = {
  GBP: { code: "GBP", name: "libra esterlina", symbol: "£", perEuro: 0.85, where: `${CARD} Casi todo se paga con tarjeta o móvil, también el transporte público.` },
  CZK: { code: "CZK", name: "corona checa", symbol: "Kč", perEuro: 25, where: `${CARD} Desconfía de las casas de cambio del centro que anuncian «0 % de comisión»: mira el cambio final antes de entregar el dinero.` },
  MAD: { code: "MAD", name: "dírham marroquí", symbol: "DH", perEuro: 10.8, where: `El dírham apenas se consigue fuera de Marruecos: cámbialo al llegar, en el aeropuerto, en bancos u oficinas de cambio de la ciudad, o saca en un cajero. ${CASH} Guarda el recibo para cambiar lo que te sobre antes de volver.` },
  USD: { code: "USD", name: "dólar estadounidense", symbol: "$", perEuro: 1.08, where: `${CARD} Puedes pedir dólares en tu banco unos días antes si quieres llevar algo de efectivo para propinas.` },
  BRL: { code: "BRL", name: "real brasileño", symbol: "R$", perEuro: 6, where: `${CARD} Usa cajeros dentro de bancos o centros comerciales. ${CASH}` },
  JPY: { code: "JPY", name: "yen japonés", symbol: "¥", perEuro: 160, where: `Saca yenes en los cajeros de las tiendas 7-Eleven o de Correos (Japan Post), que aceptan tarjetas extranjeras. ${CASH}` },
  CHF: { code: "CHF", name: "franco suizo", symbol: "CHF", perEuro: 0.95, where: CARD },
  SEK: { code: "SEK", name: "corona sueca", symbol: "kr", perEuro: 11.3, where: `${CARD} En Suecia casi nadie usa efectivo: con la tarjeta te basta.` },
  NOK: { code: "NOK", name: "corona noruega", symbol: "kr", perEuro: 11.7, where: `${CARD} Se paga con tarjeta en casi todas partes.` },
  DKK: { code: "DKK", name: "corona danesa", symbol: "kr", perEuro: 7.46, where: `${CARD} Se paga con tarjeta en casi todas partes.` },
  PLN: { code: "PLN", name: "esloti polaco", symbol: "zł", perEuro: 4.3, where: `${CARD} Si cambias efectivo, hazlo en un «kantor» del centro, no en el aeropuerto.` },
  HUF: { code: "HUF", name: "forinto húngaro", symbol: "Ft", perEuro: 395, where: `${CARD} Evita los cajeros de color azul y amarillo de las zonas turísticas: cobran comisiones altas.` },
  TRY: { code: "TRY", name: "lira turca", symbol: "₺", perEuro: 38, where: `${CARD} ${CASH}` },
  MXN: { code: "MXN", name: "peso mexicano", symbol: "$", perEuro: 20, where: `${CARD} Usa cajeros dentro de bancos. ${CASH}` },
  THB: { code: "THB", name: "baht tailandés", symbol: "฿", perEuro: 38, where: `Cambia euros en efectivo en las oficinas de cambio de la ciudad (suelen dar mejor cambio que los cajeros, que cobran comisión fija). ${CASH}` },
  CAD: { code: "CAD", name: "dólar canadiense", symbol: "$", perEuro: 1.48, where: CARD },
  AUD: { code: "AUD", name: "dólar australiano", symbol: "$", perEuro: 1.65, where: CARD },
  EGP: { code: "EGP", name: "libra egipcia", symbol: "E£", perEuro: 54, where: `Cámbiala al llegar, en bancos o cajeros del aeropuerto y de la ciudad. ${CASH}` },
  ISK: { code: "ISK", name: "corona islandesa", symbol: "kr", perEuro: 150, where: `${CARD} En Islandia no hace falta efectivo.` },
};

/** País (sin tildes y en minúsculas) → código de moneda. Los países del euro no aparecen. */
const COUNTRY_CURRENCY: Record<string, string> = {
  "reino unido": "GBP", inglaterra: "GBP", escocia: "GBP", gales: "GBP", "gran bretana": "GBP",
  "republica checa": "CZK", chequia: "CZK",
  marruecos: "MAD",
  "estados unidos": "USD", eeuu: "USD", usa: "USD",
  brasil: "BRL",
  japon: "JPY",
  suiza: "CHF",
  suecia: "SEK",
  noruega: "NOK",
  dinamarca: "DKK",
  polonia: "PLN",
  hungria: "HUF",
  turquia: "TRY",
  mexico: "MXN",
  tailandia: "THB",
  canada: "CAD",
  australia: "AUD",
  egipto: "EGP",
  islandia: "ISK",
};

const EURO_COUNTRIES = ["alemania", "austria", "belgica", "bulgaria", "chipre", "croacia", "eslovaquia", "eslovenia", "espana", "estonia", "finlandia", "francia", "grecia", "irlanda", "italia", "letonia", "lituania", "luxemburgo", "malta", "paises bajos", "holanda", "portugal", "andorra", "monaco", "san marino", "montenegro", "kosovo"];

/** ¿En este país se paga en euros? */
export function usesEuro(country: string): boolean {
  const value = clean(country);
  return !!value && EURO_COUNTRIES.some((name) => ` ${value} `.includes(` ${name} `));
}

const clean = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z ]+/g, " ").replace(/\s+/g, " ").trim();

/** Moneda del país si no es el euro; `null` para países del euro o que no conocemos. */
export function currencyFor(country: string): Currency | null {
  const value = clean(country);
  if (!value) return null;
  const code = COUNTRY_CURRENCY[value] ?? Object.entries(COUNTRY_CURRENCY).find(([name]) => ` ${value} `.includes(` ${name} `))?.[1];
  return code ? (CURRENCIES[code] ?? null) : null;
}

/** Cifra en la moneda local: sin decimales si es grande, con dos si es pequeña. */
export function formatAmount(amount: number, currency: Pick<Currency, "symbol">): string {
  const rounded = amount >= 100 ? Math.round(amount) : Math.round(amount * 100) / 100;
  return `${rounded.toLocaleString("es-ES", { maximumFractionDigits: 2 })} ${currency.symbol}`;
}

/** Euros → moneda local con el cambio indicado (o el orientativo de la moneda). */
export function fromEuros(euros: number, currency: Pick<Currency, "perEuro">, rate = currency.perEuro): number {
  return euros * rate;
}

/** Frases listas para enseñar: cómo se llama, cuánto es 1 € y cuánto son 100 unidades en euros. */
export function currencySummary(currency: Currency, rate = currency.perEuro): { name: string; change: string; example: string } {
  const sample = rate >= 20 ? 100 : rate >= 3 ? 10 : 1;
  return {
    name: `${currency.name} (${currency.code})`,
    change: `1 € ≈ ${formatAmount(fromEuros(1, currency, rate), currency)}`,
    example: `${formatAmount(sample, currency)} ≈ ${(sample / rate).toLocaleString("es-ES", { maximumFractionDigits: 2 })} €`,
  };
}

/** Monedas que la persona puede elegir en Ajustes para ver el presupuesto de sus viajes. */
export const USER_CURRENCIES: { code: string; label: string }[] = [
  { code: "EUR", label: "Euro (€)" },
  { code: "USD", label: "Dólar (US$)" },
  { code: "GBP", label: "Libra (£)" },
  { code: "MXN", label: "Peso mexicano (MX$)" },
  { code: "CHF", label: "Franco suizo (CHF)" },
];
const USER_SYMBOLS: Record<string, string> = { USD: "US$", MXN: "MX$" };

/** Moneda por su código; `null` para el euro o un código que no conocemos. */
export function currencyByCode(code: string): Currency | null {
  const currency = CURRENCIES[code];
  return currency ? { ...currency, symbol: USER_SYMBOLS[code] ?? currency.symbol } : null;
}

/** Importe en euros tal como se enseña en la moneda elegida (en euros se queda igual). */
export function formatMoney(euros: number, code: string, rate?: number): string {
  const currency = currencyByCode(code);
  if (!currency) return `${euros} €`;
  return formatAmount(fromEuros(euros, currency, rate ?? currency.perEuro), currency);
}

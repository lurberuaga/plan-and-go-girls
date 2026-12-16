import { getLocale, type Locale } from "./i18n";

const MONTHS_BY_LOCALE: Record<Locale, string[]> = {
  es: ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"],
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  fr: ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."],
  it: ["gen", "feb", "mar", "apr", "mag", "giu", "lug", "ago", "set", "ott", "nov", "dic"],
};
/** "10 jul 2027" a partir de yyyy-mm-dd. */
export function formatDay(iso: string) {
  const MONTHS = MONTHS_BY_LOCALE[getLocale()];
  const [y, m = 1, d] = iso.split("-").map(Number);
  return y && d ? `${d} ${MONTHS[m - 1]} ${y}` : "";
}
export function formatRange(start: string, end: string) {
  const MONTHS = MONTHS_BY_LOCALE[getLocale()];
  const [y1, m1 = 1, d1] = start.split("-").map(Number);
  const [y2, m2 = 1, d2] = end.split("-").map(Number);
  if (!y1 || !y2) return "";
  if (y1 === y2 && m1 === m2) return `${d1}-${d2} ${MONTHS[m1 - 1]} ${y1}`;
  return `${d1} ${MONTHS[m1 - 1]} ${y1 !== y2 ? y1 + " " : ""}- ${d2} ${MONTHS[m2 - 1]} ${y2}`;
}

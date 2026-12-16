import { en } from "./i18n/en";
import { fr } from "./i18n/fr";
import { it } from "./i18n/it";

export type Locale = "es" | "en" | "fr" | "it";

/** Idiomas que se pueden elegir en el perfil, con el nombre que se guarda en `user.language`. */
export const APP_LANGUAGES: { name: string; locale: Locale; flag: string }[] = [
  { name: "Español", locale: "es", flag: "🇪🇸" },
  { name: "English", locale: "en", flag: "🇬🇧" },
  { name: "Français", locale: "fr", flag: "🇫🇷" },
  { name: "Italiano", locale: "it", flag: "🇮🇹" },
];

const DICTS: Record<Exclude<Locale, "es">, Record<string, string>> = { en, fr, it };

export function localeOf(language: string): Locale {
  return APP_LANGUAGES.find((l) => l.name === language)?.locale ?? "es";
}

/** Traducción pura: el texto en español es la clave; si falta en el idioma, se enseña en español. */
export function translate(locale: Locale, text: string, vars?: Record<string, string | number>): string {
  const found = locale === "es" ? text : (DICTS[locale][text] ?? text);
  return vars ? found.replaceAll(/\{(\w+)\}/g, (whole, key: string) => (key in vars ? String(vars[key]) : whole)) : found;
}

// Idioma activo de la app. Lo fija la raíz (`__root.tsx`) a partir del perfil y vuelve a montar las pantallas al cambiar.
let current: Locale = "es";
export function setLocale(locale: Locale) {
  current = locale;
}
export function getLocale(): Locale {
  return current;
}

/** Texto de pantalla en el idioma elegido en el perfil. */
export function t(text: string, vars?: Record<string, string | number>): string {
  return translate(current, text, vars);
}

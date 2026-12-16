import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/** Los tamaños de letra del Figma (text-title-16, text-body-14…) son tamaños, no colores. */
const twMerge = extendTailwindMerge({
  extend: {
    theme: { text: ["title-56", "title-32", "title-24", "title-16", "body-14", "caption-10"] },
  },
});

/** Comprueba que un dato desconocido es un objeto con claves de texto. */
export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

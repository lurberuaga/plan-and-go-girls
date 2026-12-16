/** Identificador nuevo con prefijo (se usa al crear viajes, gastos, votaciones, listas…). */
export function newId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}`;
}

/** Momento actual en formato ISO. */
export function nowIso(): string {
  return new Date().toISOString();
}

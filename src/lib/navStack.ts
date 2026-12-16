import type { AnyRouter } from "@tanstack/react-router";

/**
 * Pila de pantallas abiertas. Si se abre una pantalla que ya estaba abierta más abajo
 * (por ejemplo "Ver mi viaje" tras añadir algo desde ese viaje), se vuelve a ella en vez
 * de apilarla otra vez: así, al cerrar, nunca reaparece una pantalla que ya se había cerrado.
 */
const KEY = "plan-and-go-nav";

/** Posición de la pantalla ya abierta con esa misma dirección (la más cercana), o null si no lo está. */
export function collapseTarget(stack: (string | undefined)[], index: number, href: string): number | null {
  for (let j = Math.min(index, stack.length) - 1; j >= 0; j--) if (stack[j] === href) return j;
  return null;
}

const clean = (href: string) => href.split("#")[0] ?? href;

export function installNavStack(router: AnyRouter) {
  if (typeof window === "undefined") return;
  let stack: (string | undefined)[] = [];
  try {
    const raw: unknown = JSON.parse(window.sessionStorage.getItem(KEY) ?? "[]");
    if (Array.isArray(raw)) stack = raw.map((x) => (typeof x === "string" ? x : undefined));
  } catch { /* sin datos guardados */ }
  let prev = -1;
  router.subscribe("onResolved", ({ toLocation }) => {
    const raw: unknown = toLocation.state.__TSR_index;
    const index = typeof raw === "number" ? raw : 0;
    const href = clean(toLocation.href);
    const first = prev === -1;
    const back = index < prev;
    prev = index;
    // Al avanzar, lo que hubiera por delante deja de existir.
    if (!back) stack.length = Math.min(stack.length, index);
    stack[index] = href;
    try { window.sessionStorage.setItem(KEY, JSON.stringify(stack)); } catch { /* sin almacenamiento */ }
    if (back || first) return;
    const target = collapseTarget(stack, index, href);
    if (target !== null) router.history.go(target - index);
  });
}

/** Reglas de la contraseña nueva: mínimo 8 caracteres, con al menos una letra y un número. */
export function passwordRules(p: string): { length: boolean; mix: boolean } {
  return { length: p.length >= 8, mix: /\p{L}/u.test(p) && /\d/.test(p) };
}
export const passwordOk = (p: string) => { const r = passwordRules(p); return r.length && r.mix; };

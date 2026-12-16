import { newId, nowIso } from "./ids";
import { setState, type AppState, type Favorite } from "./store";
import type { Review } from "./data";

/** Opinión propia sobre un restaurante o una actividad (una por sitio; se puede editar o borrar). */
export type OwnReview = { kind: "restaurante" | "actividad"; placeId: string; stars: number; title: string; text: string; at: string };
/** Lista guardada con nombre propio: reúne restaurantes, actividades y destinos. */
export type SavedList = { id: string; name: string; items: Favorite[] };

type ReviewDraft = { stars: number; title: string; text: string };
export const REVIEW_LIMITS = { title: 60, text: 500 };
export const LIST_NAME_MAX = 40;

/** Comprueba la opinión antes de guardarla; devuelve el aviso a enseñar o `null` si está bien. */
export function reviewError(draft: ReviewDraft): string | null {
  if (!Number.isInteger(draft.stars) || draft.stars < 1 || draft.stars > 5) return "Elige de 1 a 5 estrellas.";
  if (!draft.text.trim()) return "Cuenta en una frase qué te pareció.";
  if (draft.title.trim().length > REVIEW_LIMITS.title) return `El título no puede pasar de ${REVIEW_LIMITS.title} letras.`;
  if (draft.text.trim().length > REVIEW_LIMITS.text) return `La opinión no puede pasar de ${REVIEW_LIMITS.text} letras.`;
  return null;
}

const sameItem = (a: Favorite, b: Favorite) => a.kind === b.kind && a.id === b.id;

/** Guardar mi opinión de un sitio: si ya había una, se sustituye. */
export function saveReview(state: AppState, target: Pick<OwnReview, "kind" | "placeId">, draft: ReviewDraft, at: string): AppState {
  if (reviewError(draft)) return state;
  const review: OwnReview = { kind: target.kind, placeId: target.placeId, stars: draft.stars, title: draft.title.trim(), text: draft.text.trim(), at };
  const others = (state.reviews ?? []).filter((r) => !(r.kind === target.kind && r.placeId === target.placeId));
  return { ...state, reviews: [review, ...others] };
}

export function deleteReview(state: AppState, target: Pick<OwnReview, "kind" | "placeId">): AppState {
  return { ...state, reviews: (state.reviews ?? []).filter((r) => !(r.kind === target.kind && r.placeId === target.placeId)) };
}

export function ownReview(state: Pick<AppState, "reviews">, kind: OwnReview["kind"], placeId: string): OwnReview | undefined {
  return (state.reviews ?? []).find((r) => r.kind === kind && r.placeId === placeId);
}

/** Opiniones del sitio con la mía la primera. */
export function reviewsWithMine(reviews: Review[], mine: OwnReview | undefined, author: string): (Review & { mine?: true })[] {
  if (!mine) return reviews;
  return [{ name: author.trim() || "Tú", when: "Tu opinión", stars: mine.stars, title: mine.title, text: mine.text, mine: true }, ...reviews];
}

/** Nota media del sitio contando mi opinión como una más (un decimal). */
export function ratingWithMine(rating: number, reviewCount: number, mine: OwnReview | undefined): number {
  if (!mine) return rating;
  const count = Math.max(reviewCount, 1);
  return Math.round(((rating * count + mine.stars) / (count + 1)) * 10) / 10;
}

/** Comprueba el nombre de una lista; devuelve el aviso a enseñar o `null` si vale. */
export function listNameError(lists: SavedList[], name: string, exceptId?: string): string | null {
  const value = name.trim();
  if (!value) return "Ponle un nombre a la lista.";
  if (value.length > LIST_NAME_MAX) return `El nombre no puede pasar de ${LIST_NAME_MAX} letras.`;
  if (lists.some((l) => l.id !== exceptId && l.name.toLowerCase() === value.toLowerCase())) return "Ya tienes una lista con ese nombre.";
  return null;
}

export function createList(state: AppState, id: string, name: string, first?: Favorite): AppState {
  const lists = state.lists ?? [];
  if (listNameError(lists, name)) return state;
  return { ...state, lists: [...lists, { id, name: name.trim(), items: first ? [{ kind: first.kind, id: first.id }] : [] }] };
}

export function renameList(state: AppState, id: string, name: string): AppState {
  const lists = state.lists ?? [];
  if (listNameError(lists, name, id)) return state;
  return { ...state, lists: lists.map((l) => (l.id === id ? { ...l, name: name.trim() } : l)) };
}

export function deleteList(state: AppState, id: string): AppState {
  return { ...state, lists: (state.lists ?? []).filter((l) => l.id !== id) };
}

/** Meter o sacar algo de una lista. */
export function toggleInList(state: AppState, listId: string, item: Favorite): AppState {
  return {
    ...state,
    lists: (state.lists ?? []).map((l) => {
      if (l.id !== listId) return l;
      const has = l.items.some((i) => sameItem(i, item));
      return { ...l, items: has ? l.items.filter((i) => !sameItem(i, item)) : [...l.items, { kind: item.kind, id: item.id }] };
    }),
  };
}

export function listsWith(state: Pick<AppState, "lists">, item: Favorite): SavedList[] {
  return (state.lists ?? []).filter((l) => l.items.some((i) => sameItem(i, item)));
}

/** Acciones de opiniones y listas sobre lo guardado en el dispositivo. */
export const collectionActions = {
  saveReview(target: Pick<OwnReview, "kind" | "placeId">, draft: ReviewDraft) {
    setState((s) => saveReview(s, target, draft, nowIso()));
  },
  deleteReview(target: Pick<OwnReview, "kind" | "placeId">) {
    setState((s) => deleteReview(s, target));
  },
  createList(name: string, first?: Favorite) {
    const id = newId("lista");
    setState((s) => createList(s, id, name, first));
    return id;
  },
  renameList(id: string, name: string) {
    setState((s) => renameList(s, id, name));
  },
  deleteList(id: string) {
    setState((s) => deleteList(s, id));
  },
  toggleInList(listId: string, item: Favorite) {
    setState((s) => toggleInList(s, listId, item));
  },
};

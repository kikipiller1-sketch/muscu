import { uid } from './id';
import type { Food, FoodEntry, MealId } from './types';

type Logs = Record<string, FoodEntry[]>;

function setDay(logs: Logs, day: string, entries: FoodEntry[]): Logs {
  const next = { ...logs };
  if (entries.length === 0) delete next[day];
  else next[day] = entries;
  return next;
}

export function addEntries(logs: Logs, day: string, meal: MealId, items: { food: Food; grams: number }[], now: number): Logs {
  const added = items.filter((i) => i.grams > 0).map((i): FoodEntry => ({ id: uid(), meal, food: i.food, grams: i.grams, at: now }));
  return setDay(logs, day, [...(logs[day] ?? []), ...added]);
}

export const updateEntry = (logs: Logs, day: string, id: string, patch: Partial<Pick<FoodEntry, 'grams' | 'meal'>>) =>
  setDay(logs, day, (logs[day] ?? []).map((e) => (e.id === id ? { ...e, ...patch } : e)));

export const removeEntry = (logs: Logs, day: string, id: string) => setDay(logs, day, (logs[day] ?? []).filter((e) => e.id !== id));

export const pushRecent = (recents: Food[], food: Food, max = 30) => [food, ...recents.filter((f) => f.key !== food.key)].slice(0, max);

export const toggleFood = (list: Food[], food: Food) =>
  list.some((f) => f.key === food.key) ? list.filter((f) => f.key !== food.key) : [food, ...list];

/** Portion habituelle : dernière quantité notée, sinon la portion du produit, sinon 100 g. */
export function lastPortion(logs: Logs, food: Food): number {
  let best: FoodEntry | undefined;
  for (const entries of Object.values(logs)) {
    for (const e of entries) if (e.food.key === food.key && (!best || e.at > best.at)) best = e;
  }
  return best?.grams ?? food.servingG ?? 100;
}

/** Repas proposé selon l'heure. */
export function mealForHour(h: number): MealId {
  if (h < 10) return 'petit-dejeuner';
  if (h < 15) return 'diner';
  if (h >= 18 && h < 22) return 'souper';
  return 'collations';
}

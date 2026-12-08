import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { addEntries, pushRecent, removeEntry, toggleFood, updateEntry } from '@/domain/foodLog';
import { uid } from '@/domain/id';
import type { Food, FoodEntry, MealId, SavedMeal } from '@/domain/types';
import { storage } from './storage';

interface FoodState {
  logs: Record<string, FoodEntry[]>;
  customFoods: Food[];
  favorites: Food[];
  recents: Food[];
  savedMeals: SavedMeal[];
  add: (day: string, meal: MealId, items: { food: Food; grams: number }[]) => void;
  updateEntry: (day: string, id: string, patch: Partial<Pick<FoodEntry, 'grams' | 'meal'>>) => void;
  removeEntry: (day: string, id: string) => void;
  toggleFavorite: (food: Food) => void;
  saveCustomFood: (food: Omit<Food, 'key' | 'source'> & { key?: string }) => Food;
  removeCustomFood: (key: string) => void;
  saveMeal: (name: string, items: { food: Food; grams: number }[]) => void;
  removeSavedMeal: (id: string) => void;
}

export const useFood = create<FoodState>()(
  persist(
    (set) => ({
      logs: {},
      customFoods: [],
      favorites: [],
      recents: [],
      savedMeals: [],
      add: (day, meal, items) =>
        set((s) => ({
          logs: addEntries(s.logs, day, meal, items, Date.now()),
          recents: items.reduce((r, i) => pushRecent(r, i.food), s.recents),
        })),
      updateEntry: (day, id, patch) => set((s) => ({ logs: updateEntry(s.logs, day, id, patch) })),
      removeEntry: (day, id) => set((s) => ({ logs: removeEntry(s.logs, day, id) })),
      toggleFavorite: (food) => set((s) => ({ favorites: toggleFood(s.favorites, food) })),
      saveCustomFood: (input) => {
        const food: Food = { ...input, key: input.key ?? `perso:${uid()}`, source: 'custom' };
        set((s) => ({ customFoods: [food, ...s.customFoods.filter((f) => f.key !== food.key)] }));
        return food;
      },
      removeCustomFood: (key) => set((s) => ({ customFoods: s.customFoods.filter((f) => f.key !== key) })),
      saveMeal: (name, items) => set((s) => ({ savedMeals: [{ id: uid(), name: name.trim() || 'Repas', items }, ...s.savedMeals] })),
      removeSavedMeal: (id) => set((s) => ({ savedMeals: s.savedMeals.filter((m) => m.id !== id) })),
    }),
    { name: 'muscu-food', storage, version: 1 },
  ),
);

/** Aliments trouvés en ligne mais pas encore enregistrés (le temps d'ouvrir leur fiche). */
const temp = new Map<string, Food>();
export const rememberFoods = (foods: Food[]) => foods.forEach((f) => temp.set(f.key, f));

export function findFood(key: string): Food | undefined {
  const s = useFood.getState();
  return s.customFoods.find((f) => f.key === key) ?? s.favorites.find((f) => f.key === key) ?? s.recents.find((f) => f.key === key) ?? temp.get(key);
}

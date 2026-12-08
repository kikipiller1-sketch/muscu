import { MEALS } from '@/domain/nutrition';
import type { Food, MealId } from '@/domain/types';

export const MEAL_SHORT: { value: MealId; label: string }[] = [
  { value: 'petit-dejeuner', label: 'Matin' },
  { value: 'diner', label: 'Dîner' },
  { value: 'souper', label: 'Souper' },
  { value: 'collations', label: 'Collation' },
];

export const mealLabel = (m: MealId) => MEALS.find((x) => x.id === m)?.label ?? m;

export const isMeal = (v: unknown): v is MealId => MEALS.some((m) => m.id === v);

export const foodSubtitle = (f: Food) => [f.brand, `${Math.round(f.per100.kcal)} kcal / 100 g`].filter(Boolean).join(' · ');

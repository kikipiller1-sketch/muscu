import type { Activity, Food, MealId, Nutrients, NutritionGoal, Profile, Targets } from './types';

export const ACTIVITY: Record<Activity, { label: string; factor: number }> = {
  sedentaire: { label: 'Sédentaire (peu ou pas de sport)', factor: 1.2 },
  leger: { label: 'Léger (1 à 3 séances par semaine)', factor: 1.375 },
  modere: { label: 'Modéré (3 à 5 séances par semaine)', factor: 1.55 },
  actif: { label: 'Actif (6 à 7 séances par semaine)', factor: 1.725 },
  'tres-actif': { label: 'Très actif (sport + travail physique)', factor: 1.9 },
};

export const NUTRITION_GOAL: Record<NutritionGoal, { label: string; delta: number; proteinPerKg: number }> = {
  perte: { label: 'Perdre du poids', delta: -400, proteinPerKg: 2.0 },
  maintien: { label: 'Garder mon poids', delta: 0, proteinPerKg: 1.8 },
  prise: { label: 'Prendre du poids', delta: 300, proteinPerKg: 1.8 },
};

export const MEALS: { id: MealId; label: string }[] = [
  { id: 'petit-dejeuner', label: 'Petit-déjeuner' },
  { id: 'diner', label: 'Dîner' },
  { id: 'souper', label: 'Souper' },
  { id: 'collations', label: 'Collations' },
];

export const ZERO: Nutrients = { kcal: 0, protein: 0, carbs: 0, fat: 0 };

export function age(birthYear: number, now: Date = new Date()): number {
  return now.getFullYear() - birthYear;
}

/** Métabolisme de base, formule de Mifflin-St Jeor. */
export function bmr(p: Profile, weightKg: number, now: Date = new Date()): number {
  return 10 * weightKg + 6.25 * p.heightCm - 5 * age(p.birthYear, now) + (p.sex === 'homme' ? 5 : -161);
}

/** Objectif du jour, indicatif. Jamais sous le métabolisme de base. */
export function computeTargets(p: Profile, weightKg: number, now: Date = new Date()): Targets {
  const base = bmr(p, weightKg, now);
  const goal = NUTRITION_GOAL[p.nutritionGoal];
  const computedKcal = Math.round(Math.max(base, base * ACTIVITY[p.activity].factor + goal.delta) / 10) * 10;
  const kcal = p.override?.kcal ?? computedKcal;
  const protein = p.override?.protein ?? Math.round(goal.proteinPerKg * weightKg);
  const fat = p.override?.fat ?? Math.round((kcal * 0.25) / 9);
  const carbs = p.override?.carbs ?? Math.max(0, Math.round((kcal - protein * 4 - fat * 9) / 4));
  return { kcal, protein, fat, carbs };
}

export function nutrientsFor(food: Food, grams: number): Nutrients {
  const k = grams / 100;
  return { kcal: food.per100.kcal * k, protein: food.per100.protein * k, carbs: food.per100.carbs * k, fat: food.per100.fat * k };
}

export function sumNutrients(list: Nutrients[]): Nutrients {
  return list.reduce((a, n) => ({ kcal: a.kcal + n.kcal, protein: a.protein + n.protein, carbs: a.carbs + n.carbs, fat: a.fat + n.fat }), { ...ZERO });
}

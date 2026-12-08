import { age, bmr, computeTargets, nutrientsFor, sumNutrients } from '../nutrition';
import type { Food, Profile } from '../types';

const now = new Date(2026, 11, 8);
const kylianLike: Profile = { sex: 'homme', birthYear: 2008, heightCm: 178, activity: 'modere', nutritionGoal: 'maintien' };

test('age from birth year', () => {
  expect(age(2008, now)).toBe(18);
});

test('Mifflin-St Jeor BMR', () => {
  expect(bmr(kylianLike, 70, now)).toBeCloseTo(1727.5);
});

test('maintenance targets for the spec example', () => {
  expect(computeTargets(kylianLike, 70, now)).toEqual({ kcal: 2680, protein: 126, fat: 74, carbs: 378 });
});

test('weight loss never goes below BMR and raises protein', () => {
  const p: Profile = { sex: 'femme', birthYear: 1996, heightCm: 165, activity: 'sedentaire', nutritionGoal: 'perte' };
  expect(computeTargets(p, 60, now)).toEqual({ kcal: 1320, protein: 120, fat: 37, carbs: 127 });
});

test('gain adds 300 kcal', () => {
  expect(computeTargets({ ...kylianLike, nutritionGoal: 'prise' }, 70, now).kcal).toBe(2980);
});

test('manual kcal override recomputes fat and carbs', () => {
  expect(computeTargets({ ...kylianLike, override: { kcal: 3000 } }, 70, now)).toEqual({ kcal: 3000, protein: 126, fat: 83, carbs: 437 });
  expect(computeTargets({ ...kylianLike, override: { protein: 150 } }, 70, now).protein).toBe(150);
});

const nutella: Food = { key: 'off:1', name: 'Nutella', per100: { kcal: 539, protein: 6.3, carbs: 57.5, fat: 30.9 }, source: 'off' };

test('nutrientsFor scales per 100 g', () => {
  const n = nutrientsFor(nutella, 15);
  expect(n.kcal).toBeCloseTo(80.85);
  expect(n.protein).toBeCloseTo(0.945);
});

test('sumNutrients adds', () => {
  expect(sumNutrients([nutrientsFor(nutella, 100), nutrientsFor(nutella, 100)]).kcal).toBeCloseTo(1078);
  expect(sumNutrients([])).toEqual({ kcal: 0, protein: 0, carbs: 0, fat: 0 });
});

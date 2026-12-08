import { lastPortion } from '../foodLog';
import type { Food, FoodEntry } from '../types';

const food = (key: string, servingG?: number): Food => ({ key, name: key, per100: { kcal: 1, protein: 1, carbs: 1, fat: 1 }, source: 'custom', servingG });
const e = (key: string, grams: number, at: number): FoodEntry => ({ id: `${key}${at}`, meal: 'diner', food: food(key), grams, at });

test('lastPortion returns the most recently logged grams for that food', () => {
  const logs = { '2026-12-07': [e('a', 120, 1)], '2026-12-08': [e('b', 50, 2), e('a', 80, 3)] };
  expect(lastPortion(logs, food('a'))).toBe(80);
});

test('lastPortion falls back to the serving size, then 100 g', () => {
  expect(lastPortion({}, food('c', 30))).toBe(30);
  expect(lastPortion({}, food('d'))).toBe(100);
});

import { mealForHour } from '../foodLog';

test('mealForHour picks the meal by time of day', () => {
  expect([7, 12, 16, 19, 23].map(mealForHour)).toEqual(['petit-dejeuner', 'diner', 'collations', 'souper', 'collations']);
});

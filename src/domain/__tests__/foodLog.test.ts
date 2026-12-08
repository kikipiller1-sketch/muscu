import { addEntries, pushRecent, removeEntry, toggleFood, updateEntry } from '../foodLog';
import type { Food } from '../types';

const food = (key: string): Food => ({ key, name: key, per100: { kcal: 100, protein: 1, carbs: 1, fat: 1 }, source: 'custom' });

test('addEntries adds to the right day and meal', () => {
  const logs = addEntries({}, '2026-12-08', 'diner', [{ food: food('a'), grams: 150 }, { food: food('b'), grams: 0 }], 5);
  expect(logs['2026-12-08']).toHaveLength(1);
  expect(logs['2026-12-08'][0]).toMatchObject({ meal: 'diner', grams: 150, at: 5 });
});

test('updateEntry and removeEntry change only the entry, empty days disappear', () => {
  let logs = addEntries({}, '2026-12-08', 'diner', [{ food: food('a'), grams: 150 }], 1);
  const id = logs['2026-12-08'][0].id;
  logs = updateEntry(logs, '2026-12-08', id, { grams: 80, meal: 'souper' });
  expect(logs['2026-12-08'][0]).toMatchObject({ grams: 80, meal: 'souper' });
  logs = removeEntry(logs, '2026-12-08', id);
  expect(logs).toEqual({});
});

test('pushRecent puts the food first without duplicates, max 30', () => {
  let r: Food[] = [];
  for (let i = 0; i < 35; i++) r = pushRecent(r, food(`f${i}`));
  r = pushRecent(r, food('f20'));
  expect(r).toHaveLength(30);
  expect(r[0].key).toBe('f20');
  expect(r.filter((f) => f.key === 'f20')).toHaveLength(1);
});

test('toggleFood adds then removes', () => {
  const on = toggleFood([], food('a'));
  expect(on.map((f) => f.key)).toEqual(['a']);
  expect(toggleFood(on, food('a'))).toEqual([]);
});

import { average7, dailyTotals, e1rm, exerciseHistory, exerciseRecords, exercisesDone, sessionsPerWeek } from '../stats';
import type { Food, FoodEntry, Session, SetLog } from '../types';

const s = (endedAt: number, exerciseId: string, sets: SetLog[], name = 'Squat (barre)'): Session => ({
  id: `s${endedAt}`, name: 'x', startedAt: endedAt - 1, endedAt,
  exercises: [{ id: 'e', exerciseId, exerciseName: name, repsMin: 6, repsMax: 10, restSec: 90, sets }],
});
const d = (y: number, m: number, day: number) => new Date(y, m - 1, day, 18).getTime();

test('Epley one-rep max', () => {
  expect(e1rm(100, 1)).toBe(100);
  expect(e1rm(100, 10)).toBeCloseTo(133.33, 1);
  expect(e1rm(0, 10)).toBe(0);
});

const sessions = [
  s(d(2026, 12, 1), 'squat', [{ weight: 100, reps: 5, done: true }, { weight: 110, reps: 2, done: true }, { weight: 200, reps: 5, done: false }]),
  s(d(2026, 12, 4), 'squat', [{ weight: 105, reps: 5, done: true }]),
  s(d(2026, 12, 2), 'curl-barre', [{ weight: 30, reps: 10, done: true }], 'Curl barre'),
  { ...s(d(2026, 12, 6), 'squat', [{ weight: 300, reps: 1, done: true }]), endedAt: undefined },
];

test('exerciseHistory: one point per finished session, done sets only, by date', () => {
  const h = exerciseHistory('squat', sessions);
  expect(h.map((p) => p.date)).toEqual([d(2026, 12, 1), d(2026, 12, 4)]);
  expect(h[0]).toMatchObject({ bestWeight: 110, volume: 720 });
  expect(h[0].bestE1rm).toBeCloseTo(117.33, 1);
});

test('exerciseRecords', () => {
  const r = exerciseRecords('squat', sessions)!;
  expect(r.maxWeight).toMatchObject({ weight: 110, reps: 2, date: d(2026, 12, 1) });
  expect(r.bestE1rm.value).toBeCloseTo(122.5, 1);
  expect(r.bestE1rm.date).toBe(d(2026, 12, 4));
  expect(r.maxVolume).toMatchObject({ value: 720, date: d(2026, 12, 1) });
  expect(exerciseRecords('inconnu', sessions)).toBeNull();
});

test('exercisesDone lists exercises with their latest name, most recent first', () => {
  expect(exercisesDone(sessions)).toEqual([
    { exerciseId: 'squat', name: 'Squat (barre)', lastAt: d(2026, 12, 4), count: 2 },
    { exerciseId: 'curl-barre', name: 'Curl barre', lastAt: d(2026, 12, 2), count: 1 },
  ]);
});

test('sessionsPerWeek counts finished sessions per Monday-based week, oldest first', () => {
  const w = sessionsPerWeek(sessions, 3, new Date(2026, 11, 8, 12));
  expect(w.map((x) => [x.weekStart, x.count])).toEqual([
    ['2026-11-23', 0],
    ['2026-11-30', 3],
    ['2026-12-07', 0],
  ]);
});

const food: Food = { key: 'f', name: 'Riz', per100: { kcal: 100, protein: 10, carbs: 20, fat: 1 }, source: 'custom' };
const entry = (grams: number): FoodEntry => ({ id: String(grams), meal: 'diner', food, grams, at: 0 });

test('dailyTotals sums entries', () => {
  expect(dailyTotals([entry(100), entry(50)])).toEqual({ kcal: 150, protein: 15, carbs: 30, fat: 1.5 });
});

test('average7 averages the logged days of the last 7 days', () => {
  const logs = { '2026-12-08': [entry(200)], '2026-12-05': [entry(100)], '2026-12-01': [entry(1000)], '2026-12-07': [] };
  expect(average7(logs, '2026-12-08')).toEqual({ kcal: 150, protein: 15, days: 2 });
  expect(average7({}, '2026-12-08')).toEqual({ kcal: 0, protein: 0, days: 0 });
});

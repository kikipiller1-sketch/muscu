import { lightFactor } from '../lightWeek';
import { lastDoneSets } from '../progression';
import { addExercise, replaceExercise, startSession } from '../session';
import { findExercise } from '../exercises';
import type { Block, LightWeek, Session, SetLog } from '../types';

const NOW = 1_000_000;
const weeks: LightWeek[] = [{ exerciseId: 'squat', until: NOW + 1000 }, { exerciseId: 'curl-barre', until: NOW - 1 }];

test('lightFactor matches active entries by id or for every exercise', () => {
  expect(lightFactor(weeks, 'squat', NOW)).toBe(0.9);
  expect(lightFactor(weeks, 'curl-barre', NOW)).toBe(1);
  expect(lightFactor(weeks, 'rowing-barre', NOW)).toBe(1);
  expect(lightFactor([{ exerciseId: '*', until: NOW + 1 }], 'rowing-barre', NOW)).toBe(0.9);
  expect(lightFactor([], 'squat', NOW)).toBe(1);
});

const sets = (w: number, r: number, n = 3): SetLog[] => Array.from({ length: n }, () => ({ weight: w, reps: r, done: true }));
const done = (endedAt: number, w: number, r: number, light = false): Session => ({
  id: `s${endedAt}`, name: 'x', startedAt: endedAt - 1, endedAt,
  exercises: [{ id: 'e', exerciseId: 'squat', exerciseName: 'Squat', repsMin: 6, repsMax: 10, restSec: 120, sets: sets(w, r), ...(light ? { light: true } : {}) }],
});
const block: Block = { id: 'b', exerciseId: 'squat', sets: 3, repsMin: 6, repsMax: 10, restSec: 120 };

test('startSession lowers prefilled weights during a light week, without increase', () => {
  const history = [done(1, 60, 10)];
  const s = startSession({ name: 'Bas', blocks: [block], custom: [], history, now: 2, light: () => 0.9 });
  expect(s.exercises[0].sets.map((x) => x.weight)).toEqual([54, 54, 54]);
  expect(s.exercises[0].increase).toBeUndefined();
  expect(s.exercises[0].light).toBe(true);
  const normal = startSession({ name: 'Bas', blocks: [block], custom: [], history, now: 2 });
  expect(normal.exercises[0].sets[0].weight).toBe(65);
  expect(normal.exercises[0].light).toBeUndefined();
});

test('light weights are rounded to 0.5 kg', () => {
  const s = startSession({ name: 'Bas', blocks: [block], custom: [], history: [done(1, 62.5, 8)], now: 2, light: () => 0.9 });
  expect(s.exercises[0].sets[0].weight).toBe(56.5);
});

test('addExercise and replaceExercise accept a light factor', () => {
  const base = startSession({ name: 'x', blocks: [], custom: [], history: [], now: 1 });
  const history = [done(1, 60, 8)];
  const a = addExercise(base, findExercise('squat')!, history, 0.9);
  expect(a.exercises[0]).toMatchObject({ light: true });
  expect(a.exercises[0].sets[0].weight).toBe(54);
  const r = replaceExercise(a, 0, findExercise('squat')!, history);
  expect(r.exercises[0].light).toBeUndefined();
  expect(r.exercises[0].sets[0].weight).toBe(60);
});

test('lastDoneSets ignores light-week entries when a normal one exists', () => {
  expect(lastDoneSets('squat', [done(1, 60, 8), done(2, 54, 8, true)])?.[0].weight).toBe(60);
  expect(lastDoneSets('squat', [done(2, 54, 8, true)])?.[0].weight).toBe(54);
});

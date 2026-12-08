import { EXERCISES, findExercise } from '../exercises';
import {
  addExercise, addSet, finishSession, removeExercise, replaceExercise, restRemaining, startSession, toggleSet, updateSet,
} from '../session';
import type { Block, Session } from '../types';

const blocks: Block[] = [
  { id: 'b1', exerciseId: 'squat', sets: 2, repsMin: 6, repsMax: 10, restSec: 120 },
  { id: 'b2', exerciseId: 'leg-extension', sets: 3, repsMin: 8, repsMax: 12, restSec: 75 },
];
const base = () => startSession({ name: 'Bas A', blocks, custom: [], history: [], now: 1000, programId: 'p', dayId: 'd' });

test('startSession builds exercises from blocks', () => {
  const s = base();
  expect(s).toMatchObject({ name: 'Bas A', programId: 'p', dayId: 'd', startedAt: 1000 });
  expect(s.endedAt).toBeUndefined();
  expect(s.exercises.map((e) => [e.exerciseId, e.exerciseName, e.sets.length, e.restSec])).toEqual([
    ['squat', 'Squat (barre)', 2, 120],
    ['leg-extension', 'Leg extension (machine)', 3, 75],
  ]);
});

test('startSession skips blocks whose exercise no longer exists', () => {
  const s = startSession({ name: 'x', blocks: [...blocks, { ...blocks[0], id: 'b3', exerciseId: 'supprime' }], custom: [], history: [], now: 1 });
  expect(s.exercises).toHaveLength(2);
});

test('toggleSet and updateSet change one set without mutating', () => {
  const s = base();
  const t = toggleSet(s, 0, 1);
  expect(t.exercises[0].sets[1].done).toBe(true);
  expect(s.exercises[0].sets[1].done).toBe(false);
  const u = updateSet(t, 0, 1, { weight: 70 });
  expect(u.exercises[0].sets[1]).toEqual({ weight: 70, reps: 6, done: true });
  expect(u.exercises[0].sets[0].weight).toBe(0);
});

test('addSet copies the last set, not done', () => {
  const s = updateSet(toggleSet(base(), 0, 1), 0, 1, { weight: 80, reps: 7 });
  expect(addSet(s, 0).exercises[0].sets[2]).toEqual({ weight: 80, reps: 7, done: false });
});

test('addExercise appends with default 3 x 8-12, 90 s', () => {
  const s = addExercise(base(), findExercise('curl-barre')!, []);
  const last = s.exercises[2];
  expect([last.exerciseId, last.repsMin, last.repsMax, last.restSec, last.sets.length]).toEqual(['curl-barre', 8, 12, 90, 3]);
});

test('replaceExercise keeps the plan but swaps the exercise', () => {
  const s = replaceExercise(base(), 0, findExercise('presse-cuisses')!, []);
  expect(s.exercises[0]).toMatchObject({ exerciseId: 'presse-cuisses', exerciseName: 'Presse à cuisses', repsMin: 6, repsMax: 10, restSec: 120 });
  expect(s.exercises[0].sets).toHaveLength(2);
});

test('removeExercise drops it', () => {
  expect(removeExercise(base(), 0).exercises.map((e) => e.exerciseId)).toEqual(['leg-extension']);
});

test('finishSession stamps the end and drops exercises without done sets', () => {
  const s: Session = finishSession(toggleSet(base(), 1, 0), 5000);
  expect(s.endedAt).toBe(5000);
  expect(s.exercises.map((e) => e.exerciseId)).toEqual(['leg-extension']);
  expect(s.exercises[0].sets).toHaveLength(1);
});

test('restRemaining counts down from the end timestamp', () => {
  expect(restRemaining(undefined, 1000)).toBe(0);
  expect(restRemaining(91_000, 1_000)).toBe(90);
  expect(restRemaining(1_500, 1_000)).toBe(1);
  expect(restRemaining(1_000, 5_000)).toBe(0);
});

test('library is usable for every block exercise', () => {
  expect(EXERCISES.find((e) => e.id === 'presse-cuisses')).toBeDefined();
});

import { setWeight } from '../session';

test('setWeight also updates following undone sets that had the same weight', () => {
  let s = base();
  s = updateSet(s, 1, 0, { weight: 40 });
  s = updateSet(s, 1, 1, { weight: 40 });
  s = updateSet(s, 1, 2, { weight: 35 });
  s = toggleSet(s, 1, 0);
  const t = setWeight(s, 1, 0, 45);
  expect(t.exercises[1].sets.map((x) => x.weight)).toEqual([45, 45, 35]);
  const u = setWeight(t, 1, 1, 50);
  expect(u.exercises[1].sets.map((x) => x.weight)).toEqual([45, 50, 35]);
});

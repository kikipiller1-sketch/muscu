import { findExercise } from '../exercises';
import { incrementFor, plannedSets } from '../progression';
import type { Session, SetLog } from '../types';

const ex = (id: string) => findExercise(id)!;
const sets = (...s: [number, number, boolean?][]): SetLog[] => s.map(([weight, reps, done = true]) => ({ weight, reps, done }));
const session = (endedAt: number, exerciseId: string, s: SetLog[]): Session => ({
  id: `s${endedAt}`, name: 'x', startedAt: endedAt - 10, endedAt,
  exercises: [{ id: 'e', exerciseId, exerciseName: 'x', repsMin: 8, repsMax: 12, restSec: 90, sets: s }],
});
const block = { exerciseId: 'developpe-couche-barre', sets: 3, repsMin: 8, repsMax: 12 };

test('increment depends on equipment and body part', () => {
  expect(incrementFor(ex('squat'))).toBe(5);
  expect(incrementFor(ex('souleve-de-terre'))).toBe(5);
  expect(incrementFor(ex('developpe-couche-halteres'))).toBe(2);
  expect(incrementFor(ex('developpe-couche-barre'))).toBe(2.5);
  expect(incrementFor(ex('leg-extension'))).toBe(2.5);
});

test('no history: empty weight, reps at range minimum', () => {
  expect(plannedSets(block, ex(block.exerciseId), [])).toEqual({ sets: sets([0, 8, false], [0, 8, false], [0, 8, false]), increase: 0 });
});

test('prefills last weights and reps when the range top was not reached', () => {
  const h = [session(1, block.exerciseId, sets([60, 10], [60, 9], [60, 8]))];
  expect(plannedSets(block, ex(block.exerciseId), h)).toEqual({ sets: sets([60, 10, false], [60, 9, false], [60, 8, false]), increase: 0 });
});

test('suggests a heavier weight when every planned set hit the top of the range', () => {
  const h = [session(1, block.exerciseId, sets([60, 12], [60, 12], [60, 13]))];
  expect(plannedSets(block, ex(block.exerciseId), h)).toEqual({ sets: sets([62.5, 8, false], [62.5, 8, false], [62.5, 8, false]), increase: 2.5 });
});

test('no increase when a set was missed or not done', () => {
  const notDone = [session(1, block.exerciseId, sets([60, 12], [60, 12], [60, 12, false]))];
  expect(plannedSets(block, ex(block.exerciseId), notDone).increase).toBe(0);
  const fewer = [session(1, block.exerciseId, sets([60, 12], [60, 12]))];
  expect(plannedSets(block, ex(block.exerciseId), fewer).increase).toBe(0);
});

test('no increase for bodyweight sets (weight 0)', () => {
  const b = { exerciseId: 'tractions', sets: 2, repsMin: 6, repsMax: 10 };
  const h = [session(1, 'tractions', sets([0, 10], [0, 11]))];
  expect(plannedSets(b, ex('tractions'), h)).toEqual({ sets: sets([0, 10, false], [0, 11, false]), increase: 0 });
});

test('extra planned sets copy the last set', () => {
  const b = { ...block, sets: 4 };
  const h = [session(1, block.exerciseId, sets([60, 10], [60, 9], [55, 9]))];
  expect(plannedSets(b, ex(block.exerciseId), h).sets[3]).toEqual({ weight: 55, reps: 9, done: false });
});

test('uses the most recent finished session with done sets', () => {
  const unfinished: Session = { ...session(99, block.exerciseId, sets([90, 12])), endedAt: undefined };
  const empty = session(50, block.exerciseId, sets([80, 12, false]));
  const h = [session(1, block.exerciseId, sets([50, 9])), session(10, block.exerciseId, sets([70, 9])), unfinished, empty];
  expect(plannedSets({ ...block, sets: 1 }, ex(block.exerciseId), h).sets).toEqual(sets([70, 9, false]));
});

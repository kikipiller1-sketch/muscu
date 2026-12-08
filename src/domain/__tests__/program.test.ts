import { EXERCISES } from '../exercises';
import { blockDefaults, emptyProgram, generateProgram, nextDay } from '../program';
import type { Session } from '../types';

const names = (d: number) => generateProgram({ goal: 'muscle', daysPerWeek: d, minutes: 60 }).days.map((x) => x.name);

test('templates per number of days', () => {
  expect(names(2)).toEqual(['Corps entier A', 'Corps entier B']);
  expect(names(3)).toEqual(['Corps entier A', 'Corps entier B', 'Corps entier C']);
  expect(names(4)).toEqual(['Haut A', 'Bas A', 'Haut B', 'Bas B']);
  expect(names(5)).toEqual(['Poussée', 'Tirage', 'Jambes', 'Haut', 'Bas']);
  expect(names(6)).toEqual(['Poussée A', 'Tirage A', 'Jambes A', 'Poussée B', 'Tirage B', 'Jambes B']);
});

test('number of exercises follows session length', () => {
  const count = (minutes: 45 | 60 | 75 | 90) =>
    generateProgram({ goal: 'force', daysPerWeek: 4, minutes }).days.map((d) => d.blocks.length);
  expect(count(45)).toEqual([4, 4, 4, 4]);
  expect(count(60)).toEqual([5, 5, 5, 5]);
  expect(count(75)).toEqual([6, 6, 6, 6]);
  expect(count(90)).toEqual([7, 7, 7, 7]);
});

test('every template exercise exists in the library', () => {
  const ids = new Set(EXERCISES.map((e) => e.id));
  for (let d = 2; d <= 6; d++) {
    for (const day of generateProgram({ goal: 'muscle', daysPerWeek: d, minutes: 90 }).days) {
      for (const b of day.blocks) expect(ids.has(b.exerciseId)).toBe(true);
    }
  }
});

test('block defaults per goal', () => {
  expect(blockDefaults('force', true)).toEqual({ sets: 4, repsMin: 3, repsMax: 6, restSec: 180 });
  expect(blockDefaults('force', false)).toEqual({ sets: 3, repsMin: 6, repsMax: 10, restSec: 90 });
  expect(blockDefaults('muscle', true)).toEqual({ sets: 3, repsMin: 6, repsMax: 10, restSec: 120 });
  expect(blockDefaults('muscle', false)).toEqual({ sets: 3, repsMin: 8, repsMax: 12, restSec: 75 });
  expect(blockDefaults('endurance', true)).toEqual({ sets: 3, repsMin: 12, repsMax: 20, restSec: 60 });
  expect(blockDefaults('endurance', false)).toEqual({ sets: 3, repsMin: 12, repsMax: 20, restSec: 60 });
});

test('generated program applies goal reps and has unique ids', () => {
  const p = generateProgram({ goal: 'force', daysPerWeek: 4, minutes: 60 });
  expect(p.goal).toBe('force');
  expect(p.name).toBe('Haut / Bas · 4 jours');
  const squat = p.days[1].blocks.find((b) => b.exerciseId === 'squat')!;
  expect([squat.repsMin, squat.repsMax]).toEqual([3, 6]);
  const ids = p.days.flatMap((d) => [d.id, ...d.blocks.map((b) => b.id)]);
  expect(new Set(ids).size).toBe(ids.length);
});

test('emptyProgram creates numbered empty days', () => {
  const p = emptyProgram('Mon programme', 3);
  expect(p.name).toBe('Mon programme');
  expect(p.days.map((d) => d.name)).toEqual(['Jour 1', 'Jour 2', 'Jour 3']);
  expect(p.days.every((d) => d.blocks.length === 0)).toBe(true);
});

describe('nextDay', () => {
  const program = { ...emptyProgram('P', 3), id: 'p1' };
  const [d1, d2, d3] = program.days;
  const done = (dayId: string, endedAt: number, programId = 'p1'): Session => ({
    id: `s${endedAt}`, programId, dayId, name: 'x', startedAt: endedAt - 1, endedAt, exercises: [],
  });

  test('starts with the first day', () => {
    expect(nextDay(program, [])?.id).toBe(d1.id);
  });
  test('follows the last finished day and wraps', () => {
    expect(nextDay(program, [done(d1.id, 1), done(d2.id, 2)])?.id).toBe(d3.id);
    expect(nextDay(program, [done(d3.id, 5), done(d2.id, 2)])?.id).toBe(d1.id);
  });
  test('ignores other programs and deleted days', () => {
    expect(nextDay(program, [done(d1.id, 1), done('x', 9, 'other')])?.id).toBe(d2.id);
    expect(nextDay(program, [done('deleted', 3)])?.id).toBe(d1.id);
  });
  test('returns undefined for a program without days', () => {
    expect(nextDay({ ...program, days: [] }, [])).toBeUndefined();
  });
});

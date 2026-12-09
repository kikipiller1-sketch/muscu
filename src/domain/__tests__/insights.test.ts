import { addDays, dayKey } from '../dates';
import { computeInsights, swapExercise, weightSlope, type InsightInput } from '../insights';
import type { Food, FoodEntry, Program, Profile, Session, SessionExercise, WeightEntry } from '../types';

const NOW = new Date(2026, 11, 9, 12); // mercredi
const DAY = 86_400_000;
const TODAY = dayKey(NOW);

type Ex = [exerciseId: string, weight: number, reps: number, sets?: number, light?: boolean];

let n = 0;
function sess(daysAgo: number, exs: Ex[], extra: Partial<Session> = {}): Session {
  const endedAt = NOW.getTime() - daysAgo * DAY;
  return {
    id: `s${n++}`,
    name: 'x',
    startedAt: endedAt - 3_600_000,
    endedAt,
    exercises: exs.map(([exerciseId, weight, reps, count = 3, light]): SessionExercise => ({
      id: `e${n++}`,
      exerciseId,
      exerciseName: exerciseId,
      repsMin: 6,
      repsMax: 10,
      restSec: 90,
      sets: Array.from({ length: count }, () => ({ weight, reps, done: true })),
      ...(light ? { light: true } : {}),
    })),
    ...extra,
  };
}

const base = (over: Partial<InsightInput>): InsightInput => ({
  sessions: [],
  program: null,
  custom: [],
  weights: [],
  profile: null,
  logs: {},
  lightWeeks: [],
  now: NOW,
  ...over,
});
const kinds = (input: InsightInput) => computeInsights(input).map((i) => i.id);
const has = (input: InsightInput, prefix: string) => kinds(input).some((id) => id.startsWith(prefix));

describe('stagnation', () => {
  const flat = [12, 9, 6, 3].map((d) => sess(d, [['squat', 100, 5]]));

  test('flags an exercise whose last 3 sessions did not beat the earlier best', () => {
    const [i] = computeInsights(base({ sessions: flat }));
    expect(i.id).toBe('stagnation:squat');
    expect(i.title).toContain('Squat (barre)');
    expect(i.actions.map((a) => a.type)).toEqual(['light', 'swap']);
    expect(i.actions[0]).toMatchObject({ exerciseId: 'squat' });
  });

  test('ignores progressing, too-short, bodyweight and old histories', () => {
    expect(has(base({ sessions: [100, 102.5, 105, 107.5].map((w, i) => sess(12 - 3 * i, [['squat', w, 5]])) }), 'stagnation')).toBe(false);
    expect(has(base({ sessions: flat.slice(1) }), 'stagnation')).toBe(false);
    expect(has(base({ sessions: [12, 9, 6, 3].map((d) => sess(d, [['tractions', 0, 10]])) }), 'stagnation')).toBe(false);
    expect(has(base({ sessions: [40, 35, 30, 25].map((d) => sess(d, [['squat', 100, 5]])) }), 'stagnation')).toBe(false);
  });

  test('a normal weight increase (reps restart low) is not stagnation', () => {
    const sets: [number, number][] = [[60, 9], [60, 10], [62.5, 6], [62.5, 7], [62.5, 8]];
    const sessions = sets.map(([wt, r], i) => sess(15 - 3 * i, [['squat', wt, r]]));
    expect(has(base({ sessions }), 'stagnation')).toBe(false);
  });

  test('stays quiet during a light week for that exercise', () => {
    expect(has(base({ sessions: flat, lightWeeks: [{ exerciseId: 'squat', until: NOW.getTime() + DAY }] }), 'stagnation')).toBe(false);
  });

  test('light-week sessions do not count as stagnation', () => {
    const sessions = [100, 102.5, 105, 107.5].map((w, i) => sess(15 - 3 * i, [['squat', w, 5]]));
    sessions.push(sess(2, [['squat', 97, 5, 3, true]]));
    expect(has(base({ sessions }), 'stagnation')).toBe(false);
  });
});

describe('fatigue', () => {
  const three: Ex[] = [['squat', 100, 5], ['developpe-couche-barre', 80, 5], ['rowing-barre', 70, 8]];
  const lower = (light = false): Ex[] => three.map(([id, w, r]) => [id, w * 0.9, r, 3, light]);

  test('flags 3 exercises down by 5 % or more this week', () => {
    const [i] = computeInsights(base({ sessions: [sess(10, three), sess(2, lower())] }));
    expect(i.id).toBe('fatigue');
    expect(i.actions).toEqual([expect.objectContaining({ type: 'light', exerciseId: '*' })]);
  });

  test('needs 3 exercises, ignores light sessions and an active full light week', () => {
    expect(kinds(base({ sessions: [sess(10, three), sess(2, lower().slice(0, 2))] }))).toEqual([]);
    expect(kinds(base({ sessions: [sess(10, three), sess(2, lower(true))] }))).toEqual([]);
    expect(kinds(base({ sessions: [sess(10, three), sess(2, lower())], lightWeeks: [{ exerciseId: '*', until: NOW.getTime() + DAY }] }))).toEqual([]);
  });
});

const ppl: Program = {
  id: 'p',
  name: 'PPL',
  goal: 'muscle',
  createdAt: 0,
  days: [
    { id: 'push', name: 'Poussée', blocks: [] },
    { id: 'pull', name: 'Tirage', blocks: [] },
    { id: 'legs', name: 'Jambes', blocks: [] },
  ],
};
const PUSH: Ex[] = [['developpe-couche-barre', 80, 8, 6], ['developpe-militaire', 40, 8, 4], ['extension-poulie-corde', 20, 12, 3]];
const PULL: Ex[] = [['rowing-barre', 70, 8, 6], ['curl-barre', 30, 10, 3]];
const LEGS: Ex[] = [['squat', 100, 6, 6], ['souleve-roumain', 80, 8, 4]];

describe('equilibre', () => {
  const day = (id: string) => ({ programId: 'p', dayId: id });

  test('a full balanced rotation is fine', () => {
    const sessions = [sess(5, PUSH, day('push')), sess(3, PULL, day('pull')), sess(1, LEGS, day('legs'))];
    expect(kinds(base({ sessions, program: ppl }))).toEqual([]);
  });

  test('mid-rotation (not a full rotation yet) is not judged', () => {
    const sessions = [sess(3, PUSH, day('push')), sess(1, PULL, day('pull'))];
    expect(kinds(base({ sessions, program: ppl }))).toEqual([]);
  });

  test('flags muscles barely trained over the last rotation, with a link to the next day', () => {
    const sessions = [sess(5, PUSH, day('push')), sess(3, PULL, day('pull')), sess(1, PUSH, day('push'))];
    const [i] = computeInsights(base({ sessions, program: ppl }));
    expect(i.id).toBe('equilibre');
    expect(i.text).toContain('Quadriceps');
    expect(i.text).toContain('Ischio-jambiers');
    expect(i.actions).toEqual([expect.objectContaining({ type: 'jour', programId: 'p', dayId: 'pull' })]);
  });

  test('flags too much pushing compared to pulling', () => {
    const push: Ex[] = [['developpe-couche-barre', 80, 8, 9], ['developpe-militaire', 40, 8, 4], ['extension-poulie-corde', 20, 12, 3]];
    const pull: Ex[] = [['rowing-barre', 70, 8, 4], ['curl-barre', 30, 10, 2]];
    const sessions = [sess(5, push, day('push')), sess(3, pull, day('pull')), sess(1, LEGS, day('legs'))];
    const [i] = computeInsights(base({ sessions, program: ppl }));
    expect(i.id).toBe('equilibre');
    expect(i.text).toContain('poussée');
  });

  test('without a program it uses the last 7 days and needs 2 sessions', () => {
    expect(kinds(base({ sessions: [sess(1, PUSH)] }))).toEqual([]);
    const [i] = computeInsights(base({ sessions: [sess(3, PUSH), sess(1, PULL)] }));
    expect(i.id).toBe('equilibre');
    expect(i.actions).toEqual([]);
  });
});

describe('regularite', () => {
  const four: Program = { ...ppl, id: 'p4', days: [...ppl.days, { id: 'd4', name: 'Bras', blocks: [] }] };
  // Semaines complètes : 16–22 nov., 23–29 nov., 30 nov.–6 déc.
  const at = (m: number, d: number) => sess((NOW.getTime() - new Date(2026, m - 1, d, 18).getTime()) / DAY, [['curl-barre', 0, 10, 1]]);

  test('flags less than 70 % of planned sessions over 3 complete weeks', () => {
    const sessions = [at(11, 10), at(11, 17), at(11, 24), at(11, 26), at(12, 1)];
    const [i] = computeInsights(base({ sessions, program: four }));
    expect(i.id).toBe('regularite');
    expect(i.actions).toEqual([expect.objectContaining({ type: 'generer', days: 3, goal: 'muscle' })]);
  });

  test('quiet at 75 %, for new users, and for 2-day programs', () => {
    const good = [at(11, 10), ...[16, 17, 18, 23, 24, 25, 30].map((d) => at(11, d)), at(12, 1), at(12, 2)];
    expect(has(base({ sessions: good, program: four }), 'regularite')).toBe(false);
    expect(has(base({ sessions: [at(11, 24), at(12, 1)], program: four }), 'regularite')).toBe(false);
    const two = { ...ppl, days: ppl.days.slice(0, 2) };
    expect(has(base({ sessions: [at(11, 10), at(11, 17)], program: two }), 'regularite')).toBe(false);
  });
});

const food: Food = { key: 'f', name: 'Riz', per100: { kcal: 100, protein: 10, carbs: 15, fat: 1 }, source: 'custom' };
/** `days` jours notés parmi les derniers, avec `grams` par jour. */
function logsFor(days: number[], grams = 500): Record<string, FoodEntry[]> {
  return Object.fromEntries(days.map((d) => [addDays(TODAY, -d), [{ id: `l${d}`, meal: 'diner' as const, food, grams, at: 0 }]]));
}
const fullWeek = logsFor([0, 1, 2, 3, 4], 1300);

const w = (daysAgo: number, kg: number): WeightEntry => ({ day: addDays(TODAY, -daysAgo), kg });
const flatWeights = [w(20, 70), w(13, 70.1), w(6, 70), w(0, 70)];
const profile = (goal: Profile['nutritionGoal'], kcal?: number): Profile => ({
  sex: 'homme', birthYear: 2008, heightCm: 178, activity: 'modere', nutritionGoal: goal, ...(kcal ? { override: { kcal } } : {}),
});

describe('weightSlope', () => {
  test('percent of body weight per week over the last 21 days', () => {
    const s = weightSlope([w(21, 70), w(14, 70.35), w(7, 70.7), w(0, 71.05)], NOW);
    expect(s).toBeCloseTo(0.496, 2);
  });
  test('needs 4 weigh-ins spanning 14 days', () => {
    expect(weightSlope([w(10, 70), w(7, 70), w(3, 70), w(0, 70)], NOW)).toBeNull();
    expect(weightSlope([w(20, 70), w(10, 70), w(0, 70)], NOW)).toBeNull();
    expect(weightSlope([w(60, 70), w(50, 70), w(40, 70), w(0, 70)], NOW)).toBeNull();
  });
});

describe('poids', () => {
  const poids = (input: Partial<InsightInput>) => computeInsights(base({ logs: fullWeek, ...input })).find((i) => i.id === 'poids');

  test('gain goal with a flat weight: +150 kcal', () => {
    expect(poids({ weights: flatWeights, profile: profile('prise') })?.actions).toEqual([expect.objectContaining({ type: 'kcal', kcal: 3130 })]);
  });

  test('gain goal gaining too fast: −150 kcal', () => {
    const fast = [w(21, 70), w(14, 70.8), w(7, 71.6), w(0, 72.4)];
    expect(poids({ weights: fast, profile: profile('prise') })?.actions[0]).toMatchObject({ kcal: 2860 });
  });

  test('loss goal: −150 kcal, never below BMR', () => {
    expect(poids({ weights: flatWeights, profile: profile('perte') })?.actions[0]).toMatchObject({ kcal: 2130 });
    expect(poids({ weights: flatWeights, profile: profile('perte', 1800) })?.actions[0]).toMatchObject({ kcal: 1730 });
    const atFloor = poids({ weights: flatWeights, profile: profile('perte', 1730) });
    expect(atFloor?.actions).toEqual([]);
  });

  test('maintain goal drifting up: −150 kcal; on track: nothing', () => {
    const up = [w(21, 70), w(14, 70.3), w(7, 70.6), w(0, 70.9)];
    expect(poids({ weights: up, profile: profile('maintien') })?.actions[0]).toMatchObject({ kcal: 2540 });
    expect(poids({ weights: flatWeights, profile: profile('maintien') })).toBeUndefined();
  });

  test('silent without profile or with an incomplete food log', () => {
    expect(poids({ weights: flatWeights })).toBeUndefined();
    expect(poids({ weights: flatWeights, profile: profile('prise'), logs: logsFor([0, 3]) })).toBeUndefined();
  });
});

describe('proteines and journal', () => {
  test('low protein average', () => {
    const ids = kinds(base({ logs: logsFor([0, 1, 2, 3, 4], 600), profile: profile('maintien'), weights: [w(0, 70)] }));
    expect(ids).toContain('proteines');
    expect(kinds(base({ logs: fullWeek, profile: profile('maintien'), weights: [w(0, 70)] }))).not.toContain('proteines');
  });

  test('incomplete journal is reported only if food logging is in use', () => {
    expect(kinds(base({ logs: logsFor([0, 3]), profile: profile('maintien'), weights: [w(0, 70)] }))).toEqual(['journal']);
    expect(kinds(base({ logs: {} }))).toEqual([]);
    expect(kinds(base({ logs: logsFor([20]) }))).toEqual([]);
  });
});

test('insights are sorted by priority', () => {
  const three: Ex[] = [['squat', 100, 5], ['developpe-couche-barre', 80, 5], ['rowing-barre', 70, 8]];
  const sessions = [sess(10, three), sess(2, three.map(([id, wt, r]) => [id, wt * 0.9, r] as Ex))];
  expect(kinds(base({ sessions, logs: logsFor([0, 3]) }))).toEqual(['fatigue', 'journal']);
});

test('swapExercise replaces an exercise everywhere in a program', () => {
  const p: Program = {
    ...ppl,
    days: [
      { id: 'a', name: 'A', blocks: [{ id: 'b1', exerciseId: 'squat', sets: 3, repsMin: 6, repsMax: 10, restSec: 120 }, { id: 'b2', exerciseId: 'curl-barre', sets: 3, repsMin: 8, repsMax: 12, restSec: 75 }] },
      { id: 'b', name: 'B', blocks: [{ id: 'b3', exerciseId: 'squat', sets: 4, repsMin: 3, repsMax: 6, restSec: 180 }] },
    ],
  };
  const q = swapExercise(p, 'squat', 'presse-cuisses');
  expect(q.days.flatMap((d) => d.blocks.map((b) => `${b.id}:${b.exerciseId}:${b.sets}`))).toEqual([
    'b1:presse-cuisses:3',
    'b2:curl-barre:3',
    'b3:presse-cuisses:4',
  ]);
});

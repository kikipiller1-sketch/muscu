import { findExercise } from './exercises';
import { uid } from './id';
import { MANUAL_BLOCK } from './program';
import { plannedSets } from './progression';
import type { Block, Exercise, Session, SessionExercise, SetLog } from './types';

function makeSessionExercise(
  ex: Exercise,
  plan: { sets: number; repsMin: number; repsMax: number; restSec: number },
  history: Session[],
  factor = 1,
): SessionExercise {
  const { sets, increase } = plannedSets({ exerciseId: ex.id, ...plan }, ex, history, factor);
  return {
    id: uid(),
    exerciseId: ex.id,
    exerciseName: ex.name,
    repsMin: plan.repsMin,
    repsMax: plan.repsMax,
    restSec: plan.restSec,
    sets,
    ...(increase > 0 ? { increase } : {}),
    ...(factor < 1 ? { light: true } : {}),
  };
}

export function startSession(args: {
  name: string;
  blocks: Block[];
  custom: Exercise[];
  history: Session[];
  now: number;
  programId?: string;
  dayId?: string;
  /** Facteur de charge par exercice (0,9 pendant une semaine légère). */
  light?: (exerciseId: string) => number;
}): Session {
  const exercises: SessionExercise[] = [];
  for (const b of args.blocks) {
    const ex = findExercise(b.exerciseId, args.custom);
    if (ex) exercises.push(makeSessionExercise(ex, b, args.history, args.light?.(ex.id) ?? 1));
  }
  return {
    id: uid(),
    name: args.name,
    startedAt: args.now,
    exercises,
    ...(args.programId ? { programId: args.programId } : {}),
    ...(args.dayId ? { dayId: args.dayId } : {}),
  };
}

function mapExercise(s: Session, exIdx: number, fn: (e: SessionExercise) => SessionExercise): Session {
  return { ...s, exercises: s.exercises.map((e, i) => (i === exIdx ? fn(e) : e)) };
}

function mapSet(s: Session, exIdx: number, setIdx: number, fn: (x: SetLog) => SetLog): Session {
  return mapExercise(s, exIdx, (e) => ({ ...e, sets: e.sets.map((x, j) => (j === setIdx ? fn(x) : x)) }));
}

export const toggleSet = (s: Session, exIdx: number, setIdx: number) => mapSet(s, exIdx, setIdx, (x) => ({ ...x, done: !x.done }));

export const updateSet = (s: Session, exIdx: number, setIdx: number, patch: Partial<SetLog>) =>
  mapSet(s, exIdx, setIdx, (x) => ({ ...x, ...patch }));

export const addSet = (s: Session, exIdx: number) =>
  mapExercise(s, exIdx, (e) => {
    const last = e.sets[e.sets.length - 1] ?? { weight: 0, reps: e.repsMin };
    return { ...e, sets: [...e.sets, { weight: last.weight, reps: last.reps, done: false }] };
  });

export const removeSet = (s: Session, exIdx: number, setIdx: number) =>
  mapExercise(s, exIdx, (e) => ({ ...e, sets: e.sets.filter((_, j) => j !== setIdx) }));

export const addExercise = (s: Session, ex: Exercise, history: Session[], factor = 1): Session => ({
  ...s,
  exercises: [...s.exercises, makeSessionExercise(ex, MANUAL_BLOCK, history, factor)],
});

export const replaceExercise = (s: Session, exIdx: number, ex: Exercise, history: Session[], factor = 1) =>
  mapExercise(s, exIdx, (e) =>
    makeSessionExercise(ex, { sets: e.sets.length, repsMin: e.repsMin, repsMax: e.repsMax, restSec: e.restSec }, history, factor),
  );

export const removeExercise = (s: Session, exIdx: number): Session => ({ ...s, exercises: s.exercises.filter((_, i) => i !== exIdx) });

/** Termine la séance : ne garde que les séries faites. */
export function finishSession(s: Session, now: number): Session {
  return {
    ...s,
    endedAt: now,
    exercises: s.exercises.map((e) => ({ ...e, sets: e.sets.filter((x) => x.done) })).filter((e) => e.sets.length > 0),
  };
}

export const doneSetCount = (s: Session) => s.exercises.reduce((n, e) => n + e.sets.filter((x) => x.done).length, 0);

/** Secondes de repos restantes, calculées depuis l'heure de fin (survit à la fermeture de l'appli). */
export function restRemaining(restEndsAt: number | undefined | null, now: number): number {
  if (!restEndsAt) return 0;
  return Math.max(0, Math.ceil((restEndsAt - now) / 1000));
}

/** Change la charge d'une série et des séries suivantes non faites qui avaient la même charge. */
export function setWeight(s: Session, exIdx: number, setIdx: number, weight: number): Session {
  const old = s.exercises[exIdx]?.sets[setIdx]?.weight;
  return mapExercise(s, exIdx, (e) => ({
    ...e,
    sets: e.sets.map((x, j) => (j === setIdx || (j > setIdx && !x.done && x.weight === old) ? { ...x, weight } : x)),
  }));
}

import { addDays, dayKey, weekStart } from './dates';
import { nutrientsFor, sumNutrients } from './nutrition';
import type { FoodEntry, Nutrients, Session } from './types';

/** 1RM estimé, formule d'Epley. */
export function e1rm(weight: number, reps: number): number {
  if (weight <= 0 || reps <= 0) return 0;
  return reps === 1 ? weight : weight * (1 + reps / 30);
}

export interface ExercisePoint {
  date: number;
  bestWeight: number;
  bestReps: number;
  bestE1rm: number;
  volume: number;
}

const finished = (sessions: Session[]) => sessions.filter((s): s is Session & { endedAt: number } => s.endedAt !== undefined);

export function exerciseHistory(exerciseId: string, sessions: Session[]): ExercisePoint[] {
  const points: ExercisePoint[] = [];
  for (const s of finished(sessions)) {
    const sets = s.exercises.filter((e) => e.exerciseId === exerciseId).flatMap((e) => e.sets.filter((x) => x.done));
    if (sets.length === 0) continue;
    let best = sets[0];
    for (const x of sets) if (x.weight > best.weight || (x.weight === best.weight && x.reps > best.reps)) best = x;
    points.push({
      date: s.endedAt,
      bestWeight: best.weight,
      bestReps: best.reps,
      bestE1rm: Math.max(...sets.map((x) => e1rm(x.weight, x.reps))),
      volume: sets.reduce((v, x) => v + x.weight * x.reps, 0),
    });
  }
  return points.sort((a, b) => a.date - b.date);
}

export interface ExerciseRecords {
  maxWeight: { weight: number; reps: number; date: number };
  bestE1rm: { value: number; date: number };
  maxVolume: { value: number; date: number };
  sessions: number;
}

export function exerciseRecords(exerciseId: string, sessions: Session[]): ExerciseRecords | null {
  const h = exerciseHistory(exerciseId, sessions);
  if (h.length === 0) return null;
  const pick = (score: (p: ExercisePoint) => number) => h.reduce((a, b) => (score(b) > score(a) ? b : a));
  const w = pick((p) => p.bestWeight);
  const e = pick((p) => p.bestE1rm);
  const v = pick((p) => p.volume);
  return {
    maxWeight: { weight: w.bestWeight, reps: w.bestReps, date: w.date },
    bestE1rm: { value: e.bestE1rm, date: e.date },
    maxVolume: { value: v.volume, date: v.date },
    sessions: h.length,
  };
}

export interface DoneExercise {
  exerciseId: string;
  name: string;
  lastAt: number;
  count: number;
}

export function exercisesDone(sessions: Session[]): DoneExercise[] {
  const map = new Map<string, DoneExercise>();
  for (const s of finished(sessions)) {
    for (const e of s.exercises) {
      if (!e.sets.some((x) => x.done)) continue;
      const cur = map.get(e.exerciseId);
      if (!cur) map.set(e.exerciseId, { exerciseId: e.exerciseId, name: e.exerciseName, lastAt: s.endedAt, count: 1 });
      else {
        cur.count += 1;
        if (s.endedAt > cur.lastAt) Object.assign(cur, { lastAt: s.endedAt, name: e.exerciseName });
      }
    }
  }
  return [...map.values()].sort((a, b) => b.lastAt - a.lastAt);
}

export function sessionsPerWeek(sessions: Session[], weeks: number, now: Date = new Date()): { weekStart: string; count: number }[] {
  const current = dayKey(weekStart(now));
  const starts = Array.from({ length: weeks }, (_, i) => addDays(current, -7 * (weeks - 1 - i)));
  const counts = new Map(starts.map((w) => [w, 0]));
  for (const s of finished(sessions)) {
    const w = dayKey(weekStart(new Date(s.endedAt)));
    if (counts.has(w)) counts.set(w, counts.get(w)! + 1);
  }
  return starts.map((w) => ({ weekStart: w, count: counts.get(w)! }));
}

export function dailyTotals(entries: FoodEntry[]): Nutrients {
  return sumNutrients(entries.map((e) => nutrientsFor(e.food, e.grams)));
}

/** Moyenne des 7 derniers jours, sur les jours où quelque chose a été noté. */
export function average7(logs: Record<string, FoodEntry[]>, endDay: string): { kcal: number; protein: number; days: number } {
  let kcal = 0;
  let protein = 0;
  let days = 0;
  for (let i = 0; i < 7; i++) {
    const entries = logs[addDays(endDay, -i)];
    if (!entries || entries.length === 0) continue;
    const t = dailyTotals(entries);
    kcal += t.kcal;
    protein += t.protein;
    days += 1;
  }
  return days === 0 ? { kcal: 0, protein: 0, days: 0 } : { kcal: kcal / days, protein: protein / days, days };
}

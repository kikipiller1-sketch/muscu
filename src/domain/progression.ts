import type { Exercise, Session, SetLog } from './types';

const LOWER_BODY = new Set(['quadriceps', 'ischios', 'fessiers']);
const HEAVY_PULLS = new Set(['souleve-de-terre']);

/** Pas d'augmentation de charge suggéré (kg). */
export function incrementFor(ex: Exercise): number {
  if (ex.equipment === 'halteres') return 2;
  if (ex.equipment === 'barre' && ex.compound && (LOWER_BODY.has(ex.muscle) || HEAVY_PULLS.has(ex.id))) return 5;
  return 2.5;
}

export interface PlanLike {
  exerciseId: string;
  sets: number;
  repsMin: number;
  repsMax: number;
}

/** Dernières séries réellement faites pour cet exercice (séance terminée la plus récente). */
export function lastDoneSets(exerciseId: string, history: Session[]): SetLog[] | undefined {
  let best: { at: number; sets: SetLog[] } | undefined;
  for (const s of history) {
    if (s.endedAt === undefined || (best && s.endedAt <= best.at)) continue;
    const done = s.exercises.filter((e) => e.exerciseId === exerciseId).flatMap((e) => e.sets.filter((x) => x.done));
    if (done.length > 0) best = { at: s.endedAt, sets: done };
  }
  return best?.sets;
}

/** Séries préremplies pour la prochaine séance, avec suggestion de hausse de charge. */
export function plannedSets(plan: PlanLike, ex: Exercise, history: Session[]): { sets: SetLog[]; increase: number } {
  const count = Math.max(1, plan.sets);
  const last = lastDoneSets(plan.exerciseId, history);
  if (!last) {
    return { sets: Array.from({ length: count }, () => ({ weight: 0, reps: plan.repsMin, done: false })), increase: 0 };
  }
  const topWeight = Math.max(...last.map((s) => s.weight));
  const allTop = last.length >= count && last.slice(0, count).every((s) => s.reps >= plan.repsMax);
  if (allTop && topWeight > 0) {
    const increase = incrementFor(ex);
    const weight = Math.round((topWeight + increase) * 100) / 100;
    return { sets: Array.from({ length: count }, () => ({ weight, reps: plan.repsMin, done: false })), increase };
  }
  return {
    sets: Array.from({ length: count }, (_, i) => {
      const src = last[Math.min(i, last.length - 1)];
      return { weight: src.weight, reps: src.reps, done: false };
    }),
    increase: 0,
  };
}

import type { LightWeek } from './types';

export const LIGHT_FACTOR = 0.9;
export const WEEK_MS = 7 * 24 * 3600 * 1000;

/** 0,9 si une semaine légère active couvre cet exercice, sinon 1. */
export function lightFactor(weeks: LightWeek[], exerciseId: string, now: number): number {
  return weeks.some((w) => w.until > now && (w.exerciseId === '*' || w.exerciseId === exerciseId)) ? LIGHT_FACTOR : 1;
}

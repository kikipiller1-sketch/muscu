import { weekStart } from './dates';
import { nextDay } from './program';
import type { Program, ProgramDay, Session } from './types';

export interface WeekDay {
  day: ProgramDay;
  /** Fait depuis lundi. */
  done: boolean;
  /** Prochain jour de la rotation. */
  next: boolean;
}

/** La semaine en un coup d'œil : les jours du programme, faits ou non, et le prochain. */
export function weekStrip(program: Program, sessions: Session[], now: number): WeekDay[] {
  const since = weekStart(new Date(now)).getTime();
  const doneIds = new Set(sessions.filter((s) => s.programId === program.id && s.endedAt !== undefined && s.endedAt >= since).map((s) => s.dayId));
  const upcoming = nextDay(program, sessions);
  return program.days.map((day) => ({ day, done: doneIds.has(day.id), next: day.id === upcoming?.id }));
}

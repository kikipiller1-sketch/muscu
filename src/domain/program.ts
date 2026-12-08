import { findExercise } from './exercises';
import { uid } from './id';
import type { Block, FitnessGoal, Program, ProgramDay, Session } from './types';

export type SessionMinutes = 45 | 60 | 75 | 90;

export interface GenerateOptions {
  goal: FitnessGoal;
  daysPerWeek: number;
  minutes: SessionMinutes;
}

export const GOAL_LABEL: Record<FitnessGoal, string> = {
  force: 'Force',
  muscle: 'Prise de muscle',
  endurance: 'Endurance',
};

/** Exercices par jour, du plus important au moins important (7 max). */
const DAY: Record<string, string[]> = {
  'Corps entier A': ['squat', 'developpe-couche-barre', 'rowing-barre', 'developpe-epaules-halteres', 'souleve-roumain', 'curl-halteres', 'extension-poulie-corde'],
  'Corps entier B': ['souleve-de-terre', 'developpe-incline-halteres', 'tirage-vertical', 'presse-cuisses', 'elevations-laterales', 'barre-front', 'crunch-poulie'],
  'Corps entier C': ['fentes-halteres', 'developpe-militaire', 'tractions', 'developpe-couche-halteres', 'hip-thrust', 'curl-marteau', 'releve-jambes'],
  'Haut A': ['developpe-couche-barre', 'rowing-barre', 'developpe-epaules-halteres', 'tirage-vertical', 'elevations-laterales', 'curl-barre', 'extension-poulie-corde'],
  'Bas A': ['squat', 'souleve-roumain', 'presse-cuisses', 'leg-curl-assis', 'mollets-debout', 'crunch-poulie', 'leg-extension'],
  'Haut B': ['developpe-militaire', 'tractions', 'developpe-incline-halteres', 'tirage-horizontal', 'face-pull', 'curl-marteau', 'barre-front'],
  'Bas B': ['souleve-de-terre', 'squat-bulgare', 'hip-thrust', 'leg-extension', 'leg-curl-allonge', 'mollets-assis', 'releve-jambes'],
  'Poussée A': ['developpe-couche-barre', 'developpe-epaules-halteres', 'developpe-incline-halteres', 'elevations-laterales', 'ecarte-poulie', 'extension-poulie-corde', 'extension-nuque-poulie'],
  'Tirage A': ['tractions', 'rowing-barre', 'tirage-horizontal', 'face-pull', 'curl-barre', 'curl-marteau', 'shrug-halteres'],
  'Jambes A': ['squat', 'souleve-roumain', 'presse-cuisses', 'leg-curl-assis', 'leg-extension', 'mollets-debout', 'crunch-poulie'],
  'Poussée B': ['developpe-militaire', 'developpe-incline-barre', 'dips-pectoraux', 'elevations-laterales-poulie', 'pec-deck', 'barre-front', 'extension-poulie-barre'],
  'Tirage B': ['souleve-de-terre', 'tirage-vertical', 'rowing-haltere', 'pec-deck-inverse', 'curl-incline', 'curl-poulie', 'hyperextensions'],
  'Jambes B': ['hack-squat', 'hip-thrust', 'squat-bulgare', 'leg-curl-allonge', 'leg-extension', 'mollets-assis', 'releve-jambes'],
};

interface Template {
  name: string;
  days: { name: string; source: string }[];
}

const same = (...names: string[]) => names.map((n) => ({ name: n, source: n }));

const TEMPLATES: Record<number, Template> = {
  2: { name: 'Corps entier', days: same('Corps entier A', 'Corps entier B') },
  3: { name: 'Corps entier', days: same('Corps entier A', 'Corps entier B', 'Corps entier C') },
  4: { name: 'Haut / Bas', days: same('Haut A', 'Bas A', 'Haut B', 'Bas B') },
  5: {
    name: 'Poussée / Tirage / Jambes + Haut / Bas',
    days: [
      { name: 'Poussée', source: 'Poussée A' },
      { name: 'Tirage', source: 'Tirage A' },
      { name: 'Jambes', source: 'Jambes A' },
      { name: 'Haut', source: 'Haut B' },
      { name: 'Bas', source: 'Bas B' },
    ],
  },
  6: { name: 'Poussée / Tirage / Jambes', days: same('Poussée A', 'Tirage A', 'Jambes A', 'Poussée B', 'Tirage B', 'Jambes B') },
};

const PER_DAY: Record<SessionMinutes, number> = { 45: 4, 60: 5, 75: 6, 90: 7 };

export function blockDefaults(goal: FitnessGoal, compound: boolean): Omit<Block, 'id' | 'exerciseId'> {
  if (goal === 'force') return compound ? { sets: 4, repsMin: 3, repsMax: 6, restSec: 180 } : { sets: 3, repsMin: 6, repsMax: 10, restSec: 90 };
  if (goal === 'muscle') return compound ? { sets: 3, repsMin: 6, repsMax: 10, restSec: 120 } : { sets: 3, repsMin: 8, repsMax: 12, restSec: 75 };
  return { sets: 3, repsMin: 12, repsMax: 20, restSec: 60 };
}

/** Valeurs d'un exercice ajouté à la main. */
export const MANUAL_BLOCK: Omit<Block, 'id' | 'exerciseId'> = { sets: 3, repsMin: 8, repsMax: 12, restSec: 90 };

export function makeBlock(exerciseId: string, goal?: FitnessGoal, compound = false): Block {
  return { id: uid(), exerciseId, ...(goal ? blockDefaults(goal, compound) : MANUAL_BLOCK) };
}

export function generateProgram({ goal, daysPerWeek, minutes }: GenerateOptions): Program {
  const days = Math.min(6, Math.max(2, Math.round(daysPerWeek)));
  const template = TEMPLATES[days];
  const count = PER_DAY[minutes] ?? 5;
  return {
    id: uid(),
    name: `${template.name} · ${days} jours`,
    goal,
    createdAt: Date.now(),
    days: template.days.map(({ name, source }) => ({
      id: uid(),
      name,
      blocks: DAY[source].slice(0, count).map((exerciseId) => makeBlock(exerciseId, goal, findExercise(exerciseId)?.compound ?? false)),
    })),
  };
}

export function emptyProgram(name: string, days: number): Program {
  return {
    id: uid(),
    name,
    createdAt: Date.now(),
    days: Array.from({ length: days }, (_, i): ProgramDay => ({ id: uid(), name: `Jour ${i + 1}`, blocks: [] })),
  };
}

/** Jour suivant dans la rotation, d'après la dernière séance terminée de ce programme. */
export function nextDay(program: Program, sessions: Session[]): ProgramDay | undefined {
  if (program.days.length === 0) return undefined;
  let last: Session | undefined;
  for (const s of sessions) {
    if (s.programId !== program.id || s.endedAt === undefined) continue;
    if (!last || s.endedAt > (last.endedAt ?? 0)) last = s;
  }
  const index = last ? program.days.findIndex((d) => d.id === last!.dayId) : -1;
  return program.days[index === -1 ? 0 : (index + 1) % program.days.length];
}

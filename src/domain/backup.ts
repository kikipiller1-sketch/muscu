import type { Exercise, Food, FoodEntry, Profile, Program, SavedMeal, Session, WeightEntry } from './types';

export const BACKUP_VERSION = 1;

export interface BackupData {
  profile: { profile: Profile | null; weights: WeightEntry[] };
  programs: { programs: Program[]; activeProgramId: string | null; customExercises: Exercise[] };
  history: { sessions: Session[] };
  food: { logs: Record<string, FoodEntry[]>; customFoods: Food[]; favorites: string[]; recents: Food[]; savedMeals: SavedMeal[] };
}

export function makeBackup(data: BackupData, now: Date = new Date()): string {
  return JSON.stringify({ app: 'muscu', version: BACKUP_VERSION, exportedAt: now.toISOString(), data });
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const arr = Array.isArray;

export function parseBackup(text: string): { ok: true; data: BackupData } | { ok: false; error: string } {
  const notOurs = { ok: false as const, error: "Ce fichier n'est pas une sauvegarde Muscu." };
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    return notOurs;
  }
  if (!isObj(json) || json.app !== 'muscu' || typeof json.version !== 'number') return notOurs;
  if (json.version > BACKUP_VERSION) return { ok: false, error: "Cette sauvegarde vient d'une version plus récente de Muscu." };
  const d = json.data;
  const valid =
    isObj(d) &&
    isObj(d.profile) && arr(d.profile.weights) && (d.profile.profile === null || isObj(d.profile.profile)) &&
    isObj(d.programs) && arr(d.programs.programs) && arr(d.programs.customExercises) &&
    isObj(d.history) && arr(d.history.sessions) &&
    isObj(d.food) && isObj(d.food.logs) && arr(d.food.customFoods) && arr(d.food.favorites) && arr(d.food.recents) && arr(d.food.savedMeals);
  if (!valid) return { ok: false, error: 'Sauvegarde incomplète ou abîmée : rien n\'a été modifié.' };
  return { ok: true, data: d as unknown as BackupData };
}

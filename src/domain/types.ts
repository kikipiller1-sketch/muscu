export type Muscle =
  | 'pectoraux'
  | 'dos'
  | 'epaules'
  | 'biceps'
  | 'triceps'
  | 'avant-bras'
  | 'quadriceps'
  | 'ischios'
  | 'fessiers'
  | 'mollets'
  | 'abdos';

export type Equipment = 'barre' | 'halteres' | 'machine' | 'poulie' | 'poids-du-corps' | 'kettlebell';

export interface Exercise {
  id: string;
  name: string;
  muscle: Muscle;
  equipment: Equipment;
  /** Polyarticulaire (squat, développé…) ou isolation (curl…). */
  compound: boolean;
  custom?: boolean;
}

export type FitnessGoal = 'force' | 'muscle' | 'endurance';

export interface Block {
  id: string;
  exerciseId: string;
  sets: number;
  repsMin: number;
  repsMax: number;
  restSec: number;
}

export interface ProgramDay {
  id: string;
  name: string;
  blocks: Block[];
}

export interface Program {
  id: string;
  name: string;
  goal?: FitnessGoal;
  days: ProgramDay[];
  createdAt: number;
}

export interface SetLog {
  weight: number;
  reps: number;
  done: boolean;
}

export interface SessionExercise {
  id: string;
  exerciseId: string;
  /** Copie du nom, pour que l'historique reste lisible si l'exercice est supprimé. */
  exerciseName: string;
  repsMin: number;
  repsMax: number;
  restSec: number;
  sets: SetLog[];
  /** Hausse de charge suggérée (kg) par rapport à la dernière fois. */
  increase?: number;
  /** Prévu pendant une semaine légère (charges −10 %). */
  light?: boolean;
}

export interface Session {
  id: string;
  programId?: string;
  dayId?: string;
  name: string;
  startedAt: number;
  endedAt?: number;
  exercises: SessionExercise[];
}

export interface Nutrients {
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
}

export type Targets = Nutrients;

export interface Food {
  key: string;
  name: string;
  brand?: string;
  barcode?: string;
  per100: Nutrients;
  servingG?: number;
  source: 'off' | 'custom';
}

export type MealId = 'petit-dejeuner' | 'diner' | 'souper' | 'collations';

export interface FoodEntry {
  id: string;
  meal: MealId;
  food: Food;
  grams: number;
  at: number;
}

export interface SavedMeal {
  id: string;
  name: string;
  items: { food: Food; grams: number }[];
}

export type Sex = 'homme' | 'femme';
export type Activity = 'sedentaire' | 'leger' | 'modere' | 'actif' | 'tres-actif';
export type NutritionGoal = 'perte' | 'maintien' | 'prise';

export interface Profile {
  sex: Sex;
  birthYear: number;
  heightCm: number;
  activity: Activity;
  nutritionGoal: NutritionGoal;
  /** Valeurs saisies à la main, prioritaires sur le calcul. */
  override?: Partial<Targets>;
}

export interface WeightEntry {
  /** Jour au format AAAA-MM-JJ. */
  day: string;
  kg: number;
}

/** Semaine légère : charges préremplies −10 % jusqu'à `until`. `'*'` = tous les exercices. */
export interface LightWeek {
  exerciseId: string;
  until: number;
}

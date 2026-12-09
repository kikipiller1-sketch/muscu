import { addDays, dayKey, parseDay, weekStart } from './dates';
import { findExercise, MUSCLE_LABEL } from './exercises';
import { lightFactor } from './lightWeek';
import { bmr, computeTargets } from './nutrition';
import { nextDay } from './program';
import { average7, exerciseHistory } from './stats';
import type { Exercise, FitnessGoal, FoodEntry, LightWeek, Muscle, Profile, Program, Session, WeightEntry } from './types';

export type InsightKind = 'fatigue' | 'poids' | 'stagnation' | 'equilibre' | 'proteines' | 'regularite' | 'journal';

export type InsightAction =
  | { type: 'light'; exerciseId: string; label: string }
  | { type: 'swap'; exerciseId: string; label: string }
  | { type: 'kcal'; kcal: number; label: string }
  | { type: 'generer'; days: number; goal?: FitnessGoal; label: string }
  | { type: 'jour'; programId: string; dayId: string; label: string };

export interface Insight {
  id: string;
  kind: InsightKind;
  title: string;
  text: string;
  actions: InsightAction[];
}

export interface InsightInput {
  sessions: Session[];
  program: Program | null;
  custom: Exercise[];
  weights: WeightEntry[];
  profile: Profile | null;
  logs: Record<string, FoodEntry[]>;
  lightWeeks: LightWeek[];
  now: Date;
}

const PRIORITY: InsightKind[] = ['fatigue', 'poids', 'stagnation', 'equilibre', 'proteines', 'regularite', 'journal'];
const DAY = 86_400_000;
const plural = (n: number, word: string) => `${n} ${word}${n > 1 ? 's' : ''}`;

type Finished = Session & { endedAt: number };
const finished = (sessions: Session[]): Finished[] =>
  sessions.filter((s): s is Finished => s.endedAt !== undefined).sort((a, b) => a.endedAt - b.endedAt);

/** Séances sans les exercices faits en semaine légère (qui fausseraient les comparaisons). */
const withoutLight = (sessions: Finished[]): Finished[] => sessions.map((s) => ({ ...s, exercises: s.exercises.filter((e) => !e.light) }));

const exerciseName = (id: string, input: InsightInput, sessions: Session[]) =>
  findExercise(id, input.custom)?.name ?? sessions.flatMap((s) => s.exercises).find((e) => e.exerciseId === id)?.exerciseName ?? id;

function stagnation(input: InsightInput, normal: Finished[]): Insight[] {
  const now = input.now.getTime();
  const ids = [...new Set(normal.flatMap((s) => s.exercises.map((e) => e.exerciseId)))];
  const out: Insight[] = [];
  for (const id of ids) {
    if (lightFactor(input.lightWeeks, id, now) < 1) continue;
    const h = exerciseHistory(id, normal);
    if (h.length < 4 || now - h[h.length - 1].date > 21 * DAY) continue;
    const before = Math.max(...h.slice(0, -3).map((p) => p.bestE1rm));
    const recent = Math.max(...h.slice(-3).map((p) => p.bestE1rm));
    // Une charge plus lourde qu'avant compte comme un progrès (après une hausse, les répétitions repartent du bas).
    const heavier = Math.max(...h.slice(-3).map((p) => p.bestWeight)) > Math.max(...h.slice(0, -3).map((p) => p.bestWeight));
    if (before <= 0 || recent > before || heavier) continue;
    const name = exerciseName(id, input, normal);
    out.push({
      id: `stagnation:${id}`,
      kind: 'stagnation',
      title: `${name} : bloqué depuis 3 séances`,
      text: 'Ton meilleur 1RM estimé ne progresse plus. Une semaine plus légère (−10 %) aide souvent à repartir. Tu peux aussi changer d’exercice.',
      actions: [
        { type: 'light', exerciseId: id, label: 'Semaine légère' },
        { type: 'swap', exerciseId: id, label: 'Changer d’exercice' },
      ],
    });
  }
  return out;
}

function fatigue(input: InsightInput, normal: Finished[]): Insight[] {
  const now = input.now.getTime();
  if (input.lightWeeks.some((w) => w.exerciseId === '*' && w.until > now)) return [];
  const recentIds = new Set(normal.filter((s) => now - s.endedAt <= 7 * DAY).flatMap((s) => s.exercises.map((e) => e.exerciseId)));
  let down = 0;
  for (const id of recentIds) {
    const h = exerciseHistory(id, normal);
    const dropped = h.some((p, i) => i > 0 && now - p.date <= 7 * DAY && h[i - 1].bestE1rm > 0 && p.bestE1rm <= h[i - 1].bestE1rm * 0.95);
    if (dropped) down += 1;
  }
  if (down < 3) return [];
  return [
    {
      id: 'fatigue',
      kind: 'fatigue',
      title: 'Signes de fatigue',
      text: `${plural(down, 'exercice')} en baisse cette semaine. Une semaine de récupération (−10 % partout pendant 7 jours) t’aide à repartir plus fort.`,
      actions: [{ type: 'light', exerciseId: '*', label: 'Semaine de récupération' }],
    },
  ];
}

function regularite(input: InsightInput, all: Finished[]): Insight[] {
  const p = input.program;
  if (!p || p.days.length < 3 || all.length === 0) return [];
  const windowStart = parseDay(addDays(dayKey(weekStart(input.now)), -21)).getTime();
  const windowEnd = weekStart(input.now).getTime();
  if (all[0].endedAt >= windowStart) return [];
  const count = all.filter((s) => s.endedAt >= windowStart && s.endedAt < windowEnd).length;
  const avg = count / 3;
  if (avg >= 0.7 * p.days.length) return [];
  const shown = Math.round(avg * 10) / 10;
  return [
    {
      id: 'regularite',
      kind: 'regularite',
      title: 'Programme difficile à tenir',
      text: `${String(shown).replace('.', ',')} séance${shown > 1 ? 's' : ''} par semaine en moyenne sur 3 semaines, pour ${p.days.length} prévues. Un programme sur ${p.days.length - 1} jours serait plus facile à suivre.`,
      actions: [{ type: 'generer', days: p.days.length - 1, goal: p.goal, label: `Proposer ${p.days.length - 1} jours` }],
    },
  ];
}

const MAJOR: Muscle[] = ['pectoraux', 'dos', 'epaules', 'quadriceps', 'ischios'];

function equilibre(input: InsightInput, all: Finished[]): Insight[] {
  const now = input.now.getTime();
  let window: Finished[];
  if (input.program && input.program.days.length > 0) {
    const n = input.program.days.length;
    window = all.slice(-n);
    if (window.length < n || now - window[0].endedAt > 14 * DAY) return [];
  } else {
    window = all.filter((s) => now - s.endedAt <= 7 * DAY);
    if (window.length < 2) return [];
  }
  const sets: Partial<Record<Muscle, number>> = {};
  for (const s of window) {
    for (const e of s.exercises) {
      const ex = findExercise(e.exerciseId, input.custom);
      if (ex) sets[ex.muscle] = (sets[ex.muscle] ?? 0) + e.sets.filter((x) => x.done).length;
    }
  }
  const get = (m: Muscle) => sets[m] ?? 0;
  const weak = MAJOR.filter((m) => get(m) < 4);
  const push = get('pectoraux') + get('triceps');
  const pull = get('dos') + get('biceps');
  const unbalanced = push > 1.5 * pull && push >= 6;
  if (weak.length === 0 && !unbalanced) return [];

  const parts: string[] = [];
  if (weak.length) parts.push(`Peu de séries pour : ${weak.map((m) => `${MUSCLE_LABEL[m]} (${get(m)})`).join(', ')}.`);
  if (unbalanced) parts.push(`Beaucoup plus de poussée que de tirage (${push} séries contre ${pull}).`);
  parts.push('Ajoute quelques séries dans ta prochaine séance.');

  const actions: InsightAction[] = [];
  if (input.program) {
    const day = nextDay(input.program, input.sessions);
    if (day) actions.push({ type: 'jour', programId: input.program.id, dayId: day.id, label: `Ouvrir ${day.name}` });
  }
  return [
    {
      id: 'equilibre',
      kind: 'equilibre',
      title: weak.length && !unbalanced ? 'Muscles peu travaillés' : weak.length ? 'Équilibre des muscles' : 'Déséquilibre poussée / tirage',
      text: parts.join(' '),
      actions,
    },
  ];
}

/** Pente du poids (régression linéaire, 21 derniers jours) en % du poids par semaine. */
export function weightSlope(weights: WeightEntry[], now: Date): number | null {
  const from = addDays(dayKey(now), -21);
  const pts = weights.filter((w) => w.day >= from).map((w) => ({ x: parseDay(w.day).getTime() / DAY, y: w.kg }));
  if (pts.length < 4) return null;
  const xs = pts.map((p) => p.x);
  if (Math.max(...xs) - Math.min(...xs) < 14) return null;
  const mx = xs.reduce((a, b) => a + b, 0) / pts.length;
  const my = pts.reduce((a, p) => a + p.y, 0) / pts.length;
  const sxx = pts.reduce((a, p) => a + (p.x - mx) ** 2, 0);
  const sxy = pts.reduce((a, p) => a + (p.x - mx) * (p.y - my), 0);
  return ((sxy / sxx) * 7 * 100) / my;
}

function poids(input: InsightInput): Insight[] {
  const { profile, weights, now } = input;
  const kg = weights[weights.length - 1]?.kg;
  if (!profile || kg === undefined) return [];
  const slope = weightSlope(weights, now);
  if (slope === null) return [];
  const goal = profile.nutritionGoal;
  let delta = 0;
  let title = '';
  let why = '';
  const pct = `${slope >= 0 ? '+' : '−'}${String(Math.abs(Math.round(slope * 100) / 100)).replace('.', ',')} % par semaine`;
  if (goal === 'prise' && slope < 0.1) [delta, title, why] = [150, 'Poids stable', 'Tu vises la prise de masse, mais ton poids ne monte presque pas'];
  else if (goal === 'prise' && slope > 0.5) [delta, title, why] = [-150, 'Poids qui monte vite', 'Tu prends du poids plus vite que prévu, souvent du gras en plus'];
  else if (goal === 'perte' && slope > -0.25) [delta, title, why] = [-150, 'Poids qui ne baisse pas', 'Tu vises la perte de poids, mais ton poids ne descend presque pas'];
  else if (goal === 'perte' && slope < -1) [delta, title, why] = [150, 'Poids qui baisse vite', 'Tu perds du poids trop vite, au risque de perdre du muscle'];
  else if (goal === 'maintien' && Math.abs(slope) > 0.25)
    [delta, title, why] = [slope > 0 ? -150 : 150, slope > 0 ? 'Poids qui monte' : 'Poids qui baisse', 'Tu veux garder ton poids, mais il bouge'];
  if (delta === 0) return [];

  const current = computeTargets(profile, kg, now).kcal;
  const floor = Math.ceil(bmr(profile, kg, now) / 10) * 10;
  const next = Math.max(current + delta, floor);
  const actions: InsightAction[] = next !== current && (delta > 0 || next < current) ? [{ type: 'kcal', kcal: next, label: `Passer à ${next} kcal` }] : [];
  const advice = actions.length
    ? `Je te propose ${next} kcal par jour au lieu de ${current}.`
    : `Ton objectif est déjà à ton minimum (${floor} kcal) : bouge un peu plus plutôt que de manger moins.`;
  return [{ id: 'poids', kind: 'poids', title, text: `${why} (${pct} sur 3 semaines). ${advice}`, actions }];
}

function loggedDays(logs: Record<string, FoodEntry[]>, today: string, days: number): number {
  let n = 0;
  for (let i = 0; i < days; i++) if ((logs[addDays(today, -i)] ?? []).length > 0) n += 1;
  return n;
}

export function computeInsights(input: InsightInput): Insight[] {
  const all = finished(input.sessions);
  const normal = withoutLight(all);
  const today = dayKey(input.now);
  const last7 = loggedDays(input.logs, today, 7);
  const journalOk = last7 >= 4;
  const usesFood = loggedDays(input.logs, today, 14) > 0;

  const out: Insight[] = [...fatigue(input, normal), ...stagnation(input, normal), ...equilibre(input, all), ...regularite(input, all)];

  if (journalOk) {
    out.push(...poids(input));
    const kg = input.weights[input.weights.length - 1]?.kg;
    if (input.profile && kg !== undefined) {
      const target = computeTargets(input.profile, kg, input.now).protein;
      const avg = average7(input.logs, today);
      if (avg.protein < 0.85 * target) {
        out.push({
          id: 'proteines',
          kind: 'proteines',
          title: 'Protéines trop basses',
          text: `${Math.round(avg.protein)} g par jour en moyenne sur 7 jours, pour un objectif de ${target} g. Ajoute une source de protéines à un ou deux repas.`,
          actions: [],
        });
      }
    }
  } else if (usesFood) {
    out.push({
      id: 'journal',
      kind: 'journal',
      title: 'Journal incomplet',
      text: `Repas notés ${plural(last7, 'jour')} sur 7. Les conseils sur l’alimentation attendent au moins 4 jours notés.`,
      actions: [],
    });
  }

  return out.sort((a, b) => PRIORITY.indexOf(a.kind) - PRIORITY.indexOf(b.kind));
}

/** Remplace un exercice partout dans un programme, en gardant séries, répétitions et repos. */
export function swapExercise(program: Program, fromId: string, toId: string): Program {
  return {
    ...program,
    days: program.days.map((d) => ({ ...d, blocks: d.blocks.map((b) => (b.exerciseId === fromId ? { ...b, exerciseId: toId } : b)) })),
  };
}

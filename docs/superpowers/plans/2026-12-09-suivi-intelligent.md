# Suivi intelligent Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rule-based "Bilan" that spots what blocks progress (training, weight, food) and offers one-tap, undoable adjustments.

**Architecture:** Pure rules in `src/domain/insights.ts` computed on render from existing stores. Light weeks ("semaine légère/récupération") are a small persisted list read by `startSession`. A new tiny store holds light weeks and dismissed insights. UI: card on Today (max 3), full list in Progrès.

**Tech Stack:** existing (Expo SDK 58, TypeScript, zustand + AsyncStorage, jest-expo).

**Spec:** `docs/superpowers/specs/2026-12-09-suivi-intelligent-design.md` (approved by Kylian 2026-12-09).

## Global Constraints

- No AI, no network, no notifications; nothing changes without a tap; direct changes (light week, kcal) are undoable.
- Calorie target never below BMR.
- Today shows at most 3 insights, priority: fatigue > poids > stagnation > equilibre > proteines > regularite > journal.
- « Plus tard » hides an insight for 7 days.
- French UI copy.

## Review Focus

1. A light week lowers prefilled loads, then the next normal session must go back to the pre-light-week weights (not the −10 % ones). → Task 1 test `lastDoneSets ignores light-week entries`.
2. Light-week sessions must not trigger "fatigue" or "stagnation" afterwards. → Task 2 tests.
3. Bodyweight exercises (weight 0) never flagged as stagnating. → Task 2 test.
4. Someone who never logs food must not be nagged by "journal incomplet" forever. → Task 2 test (silent if nothing logged in 14 days).
5. Split programs (Poussée/Tirage/Jambes) mid-rotation must not trigger "équilibre" for legs. → Task 2 test (evaluated on the last full rotation).

---

### Task 1: Light weeks in the domain

**Files:** Modify `src/domain/types.ts`, `src/domain/progression.ts`, `src/domain/session.ts`; Create `src/domain/lightWeek.ts`; Test `src/domain/__tests__/lightWeek.test.ts`.

**Produces:**
- `SessionExercise.light?: boolean` (set when the exercise was planned during a light week).
- `interface LightWeek { exerciseId: string | '*'; until: number }` in `types.ts`.
- `lightFactor(weeks: LightWeek[], exerciseId: string, now: number): number` → `0.9` if an active entry matches the id or `'*'`, else `1`.
- `lastDoneSets` skips `light` entries unless no other entry exists.
- `startSession(args & { light?: (exerciseId: string) => number })`, `addExercise(s, ex, history, factor = 1)`, `replaceExercise(s, idx, ex, history, factor = 1)`: when factor < 1, weights × factor rounded to 0.5 kg, no `increase`, `light: true`.

- [ ] Tests: `lightFactor` active/expired/'*'; `startSession` with factor 0.9 turns 60 kg into 54 kg, no increase, `light: true`; `lastDoneSets` returns the pre-light weights when the latest session is light; returns light weights when only light exist.
- [ ] Run (fail), implement, run (pass), commit.

### Task 2: Insight rules

**Files:** Create `src/domain/insights.ts`, `src/domain/__tests__/insights.test.ts`.

**Produces:**
```ts
type InsightKind = 'fatigue' | 'poids' | 'stagnation' | 'equilibre' | 'proteines' | 'regularite' | 'journal';
type InsightAction =
  | { type: 'light'; exerciseId: string | '*'; label: string }
  | { type: 'swap'; exerciseId: string; label: string }
  | { type: 'kcal'; kcal: number; label: string }
  | { type: 'generer'; days: number; goal?: FitnessGoal; label: string }
  | { type: 'jour'; programId: string; dayId: string; label: string };
interface Insight { id: string; kind: InsightKind; title: string; text: string; actions: InsightAction[] }
interface InsightInput { sessions: Session[]; program: Program | null; custom: Exercise[]; weights: WeightEntry[]; profile: Profile | null; logs: Record<string, FoodEntry[]>; lightWeeks: LightWeek[]; now: Date }
computeInsights(input: InsightInput): Insight[]   // sorted by priority
weightSlope(weights: WeightEntry[], now: Date): number | null  // % of body weight per week
swapExercise(program: Program, fromId: string, toId: string): Program
```
Ids: `fatigue`, `poids`, `stagnation:<exerciseId>`, `equilibre`, `proteines`, `regularite`, `journal`.

Rules (spec values):
- stagnation: ≥4 non-light points, last point ≤21 days old, best e1RM before last 3 > 0, max(last 3) ≤ best before; skipped while a light week covers it. Actions: light(id), swap(id).
- fatigue: sessions of last 7 days (non-light), ≥3 distinct exercises with e1RM ≤ 95 % of their previous non-light point; skipped during a `'*'` light week. Action: light('*').
- regularite: program with ≥3 days, first finished session before the 3 complete weeks window, average sessions/week over those 3 weeks < 70 % of `program.days.length`. Action: generer(days − 1, goal).
- equilibre: last N finished non-light sessions where N = program days (else sessions of last 7 days, needs ≥2), all within 14 days; a group among pectoraux/dos/epaules/quadriceps/ischios with < 4 done sets, or push (pectoraux+triceps) / pull (dos+biceps) > 1.5. Action: jour(next day) when a program exists.
- poids: profile set, ≥4 weigh-ins within 21 days spanning ≥14 days, journal not incomplete. Prise: slope < 0.1 → +150; > 0.5 → −150. Perte: > −0.25 → −150 floored at BMR rounded up to 10 (no action if already there); < −1 → +150. Maintien: |slope| > 0.25 → ∓150. Base = current target kcal.
- proteines: ≥4 logged days in last 7, average < 85 % of target, journal OK.
- journal: something logged in last 14 days and < 4 logged days in last 7.

- [ ] Tests per rule (positive + the Review Focus negatives), then implement, run, commit.

### Task 3: Store, actions and screens

**Files:** Create `src/store/insights.ts`, `src/ui/useInsights.ts`, `src/ui/InsightCard.tsx`; Modify `src/ui/Toast.tsx` (optional action button), `src/ui/actions.ts` (pass light factor), `src/app/exercices.tsx` (mode `swap`, light factor in session modes), `src/app/generer.tsx` (initial `days`/`goal` params), `src/app/(tabs)/index.tsx` (Bilan card), `src/app/(tabs)/progres.tsx` (Bilan section), `src/app/seance.tsx` (light badge).

- `useInsightsStore`: `{ lightWeeks: LightWeek[]; dismissed: Record<string, number>; addLight(w); removeLight(w); dismiss(id, until); }`, persisted `muscu-insights`.
- `applyInsightAction(action): (() => void) | null` — light and kcal change state and return an undo; swap/generer/jour navigate and return null.
- [ ] `npx tsc --noEmit`, lint, web screenshots with seeded data showing insights; commit.

### Task 4: Verify and deliver
- [ ] `npx jest`, tsc, lint, expo-doctor; merge to main; new zip.

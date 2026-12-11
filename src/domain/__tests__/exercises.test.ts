import { EXERCISES, findExercise, MUSCLE_LABEL, normalize } from '../exercises';
import type { Exercise, Muscle } from '../types';

test('library has 90 to 120 exercises with unique ids', () => {
  expect(EXERCISES.length).toBeGreaterThanOrEqual(90);
  expect(EXERCISES.length).toBeLessThanOrEqual(120);
  expect(new Set(EXERCISES.map((e) => e.id)).size).toBe(EXERCISES.length);
});

test('every muscle group has exercises', () => {
  for (const m of Object.keys(MUSCLE_LABEL) as Muscle[]) {
    expect(EXERCISES.some((e) => e.muscle === m)).toBe(true);
  }
});

test('findExercise looks in library then custom list', () => {
  expect(findExercise('squat')?.name).toBe('Squat (barre)');
  const custom: Exercise = { id: 'perso-1', name: 'Mon exo', muscle: 'dos', equipment: 'machine', compound: false, custom: true };
  expect(findExercise('perso-1', [custom])?.name).toBe('Mon exo');
  expect(findExercise('inconnu')).toBeUndefined();
});

test('normalize removes French accents without relying on String.normalize', () => {
  const original = String.prototype.normalize;
  // Simule un moteur sans normalize()
  (String.prototype as unknown as { normalize: undefined }).normalize = undefined;
  try {
    expect(normalize('  Développé ÉLÉVATIONS Œuf à la crème, façon île ')).toBe('developpe elevations oeuf a la creme, facon ile');
  } finally {
    // eslint-disable-next-line no-extend-native -- on remet la fonction d'origine
    String.prototype.normalize = original;
  }
});

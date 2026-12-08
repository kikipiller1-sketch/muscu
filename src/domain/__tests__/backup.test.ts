import { BACKUP_VERSION, makeBackup, parseBackup, type BackupData } from '../backup';

const data: BackupData = {
  profile: { profile: null, weights: [{ day: '2026-12-08', kg: 70 }] },
  programs: { programs: [], activeProgramId: null, customExercises: [] },
  history: { sessions: [] },
  food: { logs: {}, customFoods: [], favorites: [], recents: [], savedMeals: [] },
};

test('round trip', () => {
  const text = makeBackup(data, new Date(2026, 11, 8));
  const parsed = parseBackup(text);
  expect(parsed).toEqual({ ok: true, data });
  expect(JSON.parse(text)).toMatchObject({ app: 'muscu', version: BACKUP_VERSION });
});

test('rejects text that is not JSON', () => {
  expect(parseBackup('pas du json')).toEqual({ ok: false, error: "Ce fichier n'est pas une sauvegarde Muscu." });
});

test('rejects JSON from another app or with missing parts', () => {
  expect(parseBackup(JSON.stringify({ app: 'autre' })).ok).toBe(false);
  const missing = JSON.parse(makeBackup(data));
  delete missing.data.history;
  expect(parseBackup(JSON.stringify(missing)).ok).toBe(false);
  const bad = JSON.parse(makeBackup(data));
  bad.data.history.sessions = 'x';
  expect(parseBackup(JSON.stringify(bad)).ok).toBe(false);
});

test('rejects a newer backup version', () => {
  const newer = { ...JSON.parse(makeBackup(data)), version: BACKUP_VERSION + 1 };
  expect(parseBackup(JSON.stringify(newer))).toEqual({ ok: false, error: "Cette sauvegarde vient d'une version plus récente de Muscu." });
});

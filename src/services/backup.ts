import * as DocumentPicker from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';

import { dayKey } from '@/domain/dates';
import { makeBackup, parseBackup, type BackupData } from '@/domain/backup';
import { useFood } from '@/store/food';
import { useHistory } from '@/store/history';
import { useProfile } from '@/store/profile';
import { usePrograms } from '@/store/programs';

function collect(): BackupData {
  const p = useProfile.getState();
  const g = usePrograms.getState();
  const f = useFood.getState();
  return {
    profile: { profile: p.profile, weights: p.weights },
    programs: { programs: g.programs, activeProgramId: g.activeProgramId, customExercises: g.customExercises },
    history: { sessions: useHistory.getState().sessions },
    food: { logs: f.logs, customFoods: f.customFoods, favorites: f.favorites, recents: f.recents, savedMeals: f.savedMeals },
  };
}

/** Crée le fichier de sauvegarde et ouvre le menu de partage (Fichiers, AirDrop, e-mail…). */
export async function exportBackup(): Promise<void> {
  const text = makeBackup(collect());
  const name = `muscu-sauvegarde-${dayKey()}.json`;
  if (Platform.OS === 'web') {
    const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    a.click();
    URL.revokeObjectURL(url);
    return;
  }
  const file = new File(Paths.cache, name);
  if (file.exists) file.delete();
  file.create();
  await file.write(text);
  await Sharing.shareAsync(file.uri, { mimeType: 'application/json', UTI: 'public.json', dialogTitle: 'Sauvegarde Muscu' });
}

/** Lit un fichier choisi par l'utilisateur. `null` si annulé. */
export async function pickBackup(): Promise<ReturnType<typeof parseBackup> | null> {
  const res = await DocumentPicker.getDocumentAsync({ type: ['application/json', 'public.json', 'text/plain', '*/*'], copyToCacheDirectory: true });
  if (res.canceled || !res.assets?.[0]) return null;
  const asset = res.assets[0];
  const text = Platform.OS === 'web' ? await (asset.file ? asset.file.text() : fetch(asset.uri).then((r) => r.text())) : await new File(asset.uri).text();
  return parseBackup(text);
}

/** Remplace toutes les données par celles de la sauvegarde. */
export function applyBackup(d: BackupData) {
  useProfile.setState({ profile: d.profile.profile, weights: d.profile.weights });
  usePrograms.setState({ programs: d.programs.programs, activeProgramId: d.programs.activeProgramId, customExercises: d.programs.customExercises });
  useHistory.setState({ sessions: d.history.sessions });
  useFood.setState({ logs: d.food.logs, customFoods: d.food.customFoods, favorites: d.food.favorites, recents: d.food.recents, savedMeals: d.food.savedMeals });
}

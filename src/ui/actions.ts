import { router } from 'expo-router';

import { lightFactor } from '@/domain/lightWeek';
import { startSession } from '@/domain/session';
import type { Program, ProgramDay } from '@/domain/types';
import { useActive } from '@/store/active';
import { useHistory } from '@/store/history';
import { useInsightsStore } from '@/store/insights';
import { usePrograms } from '@/store/programs';
import { confirm } from './dialogs';

/** Démarre la séance d'un jour de programme (ou une séance libre). */
export async function beginSession(program: Program | null, day: ProgramDay | null) {
  const active = useActive.getState();
  if (active.session) {
    const ok = await confirm(
      'Une séance est déjà en cours',
      `« ${active.session.name} » n'est pas terminée. La remplacer ? Les séries notées seront perdues.`,
      'Remplacer',
      true,
    );
    if (!ok) return router.push('/seance');
  }
  const session = startSession({
    name: day?.name ?? 'Séance libre',
    blocks: day?.blocks ?? [],
    custom: usePrograms.getState().customExercises,
    history: useHistory.getState().sessions,
    now: Date.now(),
    programId: program?.id,
    dayId: day?.id,
    light: (id) => lightFactor(useInsightsStore.getState().lightWeeks, id, Date.now()),
  });
  active.start(session);
  router.push('/seance');
}

import { router } from 'expo-router';

import type { Insight, InsightAction } from '@/domain/insights';
import { WEEK_MS } from '@/domain/lightWeek';
import { useInsightsStore } from '@/store/insights';
import { useProfile } from '@/store/profile';

const DAY = 86_400_000;

/**
 * Exécute l'action d'un conseil. Pour les changements directs (semaine légère, calories),
 * renvoie le message de confirmation et la fonction qui annule. Pour les autres, ouvre l'écran voulu.
 */
export function applyInsightAction(insight: Insight, a: InsightAction): { message: string; undo: () => void } | null {
  const store = useInsightsStore.getState();
  switch (a.type) {
    case 'light': {
      const entry = { exerciseId: a.exerciseId, until: Date.now() + WEEK_MS };
      store.addLight(entry);
      store.dismiss(insight.id, entry.until);
      return {
        message: a.exerciseId === '*' ? 'Semaine de récupération : −10 % pendant 7 jours' : 'Semaine légère : −10 % pendant 7 jours',
        undo: () => {
          useInsightsStore.getState().removeLight(entry);
          useInsightsStore.getState().undismiss(insight.id);
        },
      };
    }
    case 'kcal': {
      const before = useProfile.getState().profile;
      if (!before) return null;
      useProfile.getState().setProfile({ ...before, override: { ...before.override, kcal: a.kcal } });
      // Il faut 2 à 3 semaines pour voir l'effet sur le poids.
      store.dismiss(insight.id, Date.now() + 14 * DAY);
      return {
        message: `Objectif : ${a.kcal} kcal par jour`,
        undo: () => {
          useProfile.getState().setProfile(before);
          useInsightsStore.getState().undismiss(insight.id);
        },
      };
    }
    case 'swap':
      router.push({ pathname: '/exercices', params: { mode: 'swap', exerciseId: a.exerciseId } });
      return null;
    case 'generer':
      router.push({ pathname: '/generer', params: { days: String(a.days), goal: a.goal ?? '' } });
      return null;
    case 'jour':
      router.push({ pathname: '/jour', params: { programId: a.programId, dayId: a.dayId } });
      return null;
  }
}

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import type { LightWeek } from '@/domain/types';
import { storage } from './storage';

interface InsightsState {
  lightWeeks: LightWeek[];
  /** Conseils masqués : id → masqué jusqu'à (ms). */
  dismissed: Record<string, number>;
  addLight: (w: LightWeek) => void;
  removeLight: (w: LightWeek) => void;
  dismiss: (id: string, until: number) => void;
  undismiss: (id: string) => void;
}

export const useInsightsStore = create<InsightsState>()(
  persist(
    (set) => ({
      lightWeeks: [],
      dismissed: {},
      addLight: (w) => set((s) => ({ lightWeeks: [...s.lightWeeks.filter((x) => x.until > Date.now()), w] })),
      removeLight: (w) => set((s) => ({ lightWeeks: s.lightWeeks.filter((x) => !(x.exerciseId === w.exerciseId && x.until === w.until)) })),
      dismiss: (id, until) => set((s) => ({ dismissed: { ...s.dismissed, [id]: until } })),
      undismiss: (id) =>
        set((s) => {
          const next = { ...s.dismissed };
          delete next[id];
          return { dismissed: next };
        }),
    }),
    { name: 'muscu-insights', storage, version: 1 },
  ),
);

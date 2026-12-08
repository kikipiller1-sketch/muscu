import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import type { Session } from '@/domain/types';
import { storage } from './storage';

interface HistoryState {
  sessions: Session[];
  add: (s: Session) => void;
  remove: (id: string) => void;
}

export const useHistory = create<HistoryState>()(
  persist(
    (set) => ({
      sessions: [],
      add: (s) => set((st) => ({ sessions: [...st.sessions, s] })),
      remove: (id) => set((st) => ({ sessions: st.sessions.filter((s) => s.id !== id) })),
    }),
    { name: 'muscu-history', storage, version: 1 },
  ),
);

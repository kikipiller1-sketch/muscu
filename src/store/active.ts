import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { finishSession, toggleSet } from '@/domain/session';
import type { Session } from '@/domain/types';
import { cancelRestAlert, scheduleRestAlert } from '@/services/restTimer';
import { useHistory } from './history';
import { storage } from './storage';

interface ActiveState {
  session: Session | null;
  restEndsAt: number | null;
  restTotal: number;
  restNotifId: string | null;
  start: (s: Session) => void;
  edit: (fn: (s: Session) => Session) => void;
  validateSet: (exIdx: number, setIdx: number) => void;
  startRest: (seconds: number) => void;
  adjustRest: (delta: number) => void;
  stopRest: () => void;
  finish: () => Session | null;
  cancel: () => void;
}

function nextLabel(s: Session): string {
  for (const e of s.exercises) {
    const i = e.sets.findIndex((x) => !x.done);
    if (i >= 0) return `Prochaine série : ${e.exerciseName} (${i + 1}/${e.sets.length})`;
  }
  return 'Toutes les séries sont faites.';
}

export const useActive = create<ActiveState>()(
  persist(
    (set, get) => ({
      session: null,
      restEndsAt: null,
      restTotal: 0,
      restNotifId: null,
      start: (session) => {
        void cancelRestAlert(get().restNotifId);
        set({ session, restEndsAt: null, restTotal: 0, restNotifId: null });
      },
      edit: (fn) => {
        const s = get().session;
        if (s) set({ session: fn(s) });
      },
      validateSet: (exIdx, setIdx) => {
        const s = get().session;
        if (!s) return;
        const next = toggleSet(s, exIdx, setIdx);
        set({ session: next });
        if (next.exercises[exIdx]?.sets[setIdx]?.done) get().startRest(next.exercises[exIdx].restSec);
      },
      startRest: (seconds) => {
        const { restNotifId, session } = get();
        void cancelRestAlert(restNotifId);
        if (seconds <= 0 || !session) return set({ restEndsAt: null, restNotifId: null, restTotal: 0 });
        const endsAt = Date.now() + seconds * 1000;
        set({ restEndsAt: endsAt, restTotal: seconds, restNotifId: null });
        void scheduleRestAlert(seconds, nextLabel(session)).then((id) => {
          if (get().restEndsAt === endsAt) set({ restNotifId: id ?? null });
          else void cancelRestAlert(id);
        });
      },
      adjustRest: (delta) => {
        const { restEndsAt, restTotal } = get();
        if (!restEndsAt) return;
        const left = Math.max(0, Math.round((restEndsAt - Date.now()) / 1000) + delta);
        get().startRest(left);
        set({ restTotal: Math.max(restTotal + delta, left) });
      },
      stopRest: () => {
        void cancelRestAlert(get().restNotifId);
        set({ restEndsAt: null, restNotifId: null, restTotal: 0 });
      },
      finish: () => {
        const s = get().session;
        if (!s) return null;
        const done = finishSession(s, Date.now());
        if (done.exercises.length > 0) useHistory.getState().add(done);
        get().stopRest();
        set({ session: null });
        return done.exercises.length > 0 ? done : null;
      },
      cancel: () => {
        get().stopRest();
        set({ session: null });
      },
    }),
    {
      name: 'muscu-active',
      storage,
      version: 1,
      partialize: (s) => ({ session: s.session, restEndsAt: s.restEndsAt, restTotal: s.restTotal, restNotifId: s.restNotifId }),
    },
  ),
);

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { computeTargets } from '@/domain/nutrition';
import type { Profile, Targets, WeightEntry } from '@/domain/types';
import { storage } from './storage';

interface ProfileState {
  profile: Profile | null;
  weights: WeightEntry[];
  setProfile: (p: Profile) => void;
  setWeight: (day: string, kg: number) => void;
  removeWeight: (day: string) => void;
}

export const useProfile = create<ProfileState>()(
  persist(
    (set) => ({
      profile: null,
      weights: [],
      setProfile: (profile) => set({ profile }),
      setWeight: (day, kg) =>
        set((s) => ({ weights: [...s.weights.filter((w) => w.day !== day), { day, kg }].sort((a, b) => a.day.localeCompare(b.day)) })),
      removeWeight: (day) => set((s) => ({ weights: s.weights.filter((w) => w.day !== day) })),
    }),
    { name: 'muscu-profile', storage, version: 1 },
  ),
);

export const latestWeight = (weights: WeightEntry[]): number | undefined => weights[weights.length - 1]?.kg;

/** Objectifs du jour, ou `null` tant que le profil n'est pas rempli. */
export function useTargets(): Targets | null {
  const profile = useProfile((s) => s.profile);
  const weights = useProfile((s) => s.weights);
  const kg = latestWeight(weights);
  if (!profile || kg === undefined) return null;
  return computeTargets(profile, kg);
}

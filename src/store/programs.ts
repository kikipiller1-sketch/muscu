import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { uid } from '@/domain/id';
import type { Exercise, Program } from '@/domain/types';
import { storage } from './storage';

interface ProgramsState {
  programs: Program[];
  activeProgramId: string | null;
  customExercises: Exercise[];
  add: (p: Program, activate?: boolean) => void;
  update: (id: string, fn: (p: Program) => Program) => void;
  remove: (id: string) => void;
  setActive: (id: string) => void;
  addCustomExercise: (e: Omit<Exercise, 'id' | 'custom'>) => Exercise;
}

export const usePrograms = create<ProgramsState>()(
  persist(
    (set) => ({
      programs: [],
      activeProgramId: null,
      customExercises: [],
      add: (p, activate = true) =>
        set((s) => ({ programs: [...s.programs, p], activeProgramId: activate || !s.activeProgramId ? p.id : s.activeProgramId })),
      update: (id, fn) => set((s) => ({ programs: s.programs.map((p) => (p.id === id ? fn(p) : p)) })),
      remove: (id) =>
        set((s) => {
          const programs = s.programs.filter((p) => p.id !== id);
          return { programs, activeProgramId: s.activeProgramId === id ? (programs[0]?.id ?? null) : s.activeProgramId };
        }),
      setActive: (id) => set({ activeProgramId: id }),
      addCustomExercise: (e) => {
        const ex: Exercise = { ...e, id: `perso-${uid()}`, custom: true };
        set((s) => ({ customExercises: [...s.customExercises, ex] }));
        return ex;
      },
    }),
    { name: 'muscu-programs', storage, version: 1 },
  ),
);

export const useActiveProgram = () =>
  usePrograms((s) => s.programs.find((p) => p.id === s.activeProgramId) ?? null);

import { findExercise } from './exercises';
import { uid } from './id';
import { makeBlock } from './program';
import type { Block, Program, ProgramDay } from './types';

const mapDay = (p: Program, dayId: string, fn: (d: ProgramDay) => ProgramDay): Program => ({
  ...p,
  days: p.days.map((d) => (d.id === dayId ? fn(d) : d)),
});

function move<T extends { id: string }>(list: T[], id: string, delta: number): T[] {
  const i = list.findIndex((x) => x.id === id);
  const j = i + delta;
  if (i < 0 || j < 0 || j >= list.length) return list;
  const copy = [...list];
  [copy[i], copy[j]] = [copy[j], copy[i]];
  return copy;
}

export const addBlock = (p: Program, dayId: string, exerciseId: string, compound = findExercise(exerciseId)?.compound ?? false) =>
  mapDay(p, dayId, (d) => ({ ...d, blocks: [...d.blocks, makeBlock(exerciseId, p.goal, compound)] }));

export const updateBlock = (p: Program, dayId: string, blockId: string, patch: Partial<Omit<Block, 'id'>>) =>
  mapDay(p, dayId, (d) => ({
    ...d,
    blocks: d.blocks.map((b) => {
      if (b.id !== blockId) return b;
      const n = { ...b, ...patch };
      n.sets = Math.max(1, Math.round(n.sets));
      n.repsMin = Math.max(1, Math.round(n.repsMin));
      n.repsMax = Math.max(n.repsMin, Math.round(n.repsMax));
      n.restSec = Math.max(0, Math.round(n.restSec));
      return n;
    }),
  }));

export const removeBlock = (p: Program, dayId: string, blockId: string) =>
  mapDay(p, dayId, (d) => ({ ...d, blocks: d.blocks.filter((b) => b.id !== blockId) }));

export const moveBlock = (p: Program, dayId: string, blockId: string, delta: number): Program => {
  const day = p.days.find((d) => d.id === dayId);
  if (!day) return p;
  const blocks = move(day.blocks, blockId, delta);
  return blocks === day.blocks ? p : mapDay(p, dayId, (d) => ({ ...d, blocks }));
};

export const addDay = (p: Program): Program => ({
  ...p,
  days: [...p.days, { id: uid(), name: `Jour ${p.days.length + 1}`, blocks: [] }],
});

export const renameDay = (p: Program, dayId: string, name: string) =>
  name.trim() ? mapDay(p, dayId, (d) => ({ ...d, name: name.trim() })) : p;

export const removeDay = (p: Program, dayId: string): Program => ({ ...p, days: p.days.filter((d) => d.id !== dayId) });

export const moveDay = (p: Program, dayId: string, delta: number): Program => {
  const days = move(p.days, dayId, delta);
  return days === p.days ? p : { ...p, days };
};

/** Déplace un exercice à la position `to` (glisser-déposer) ; renvoie le même programme si rien ne change. */
export function moveBlockTo(p: Program, dayId: string, blockId: string, to: number): Program {
  const day = p.days.find((d) => d.id === dayId);
  const from = day ? day.blocks.findIndex((b) => b.id === blockId) : -1;
  if (!day || from < 0) return p;
  const target = Math.max(0, Math.min(day.blocks.length - 1, Math.round(to)));
  if (target === from) return p;
  const blocks = [...day.blocks];
  const [moved] = blocks.splice(from, 1);
  blocks.splice(target, 0, moved);
  return mapDay(p, dayId, (d) => ({ ...d, blocks }));
}

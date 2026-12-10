import { EXERCISES } from '../domain/exercises';
import type { Exercise } from '../domain/types';
import { solveFront } from './front';
import { type Anim, ANIMS } from './library';
import { FLOOR, frontFigure, line, type Shape, sideFigure } from './shapes';
import { solve } from './skeleton';
import { TIPS } from './tips';

export { type Anim, ANIMS } from './library';
export { phase } from './skeleton';
export type { Shape, Tone } from './shapes';

export const ASPECT = 160 / 180;

/** Cadre de vue complet : x, y, largeur, hauteur. */
export function boxOf(anim: Anim): [number, number, number, number] {
  const [x, y, w] = anim.box ?? [0, 0, 180];
  return [x, y, w, w * ASPECT];
}

/** Tout ce qu'il faut dessiner à la phase u (0 = départ, 1 = fin du mouvement), du fond vers l'avant. */
export function drawFrame(anim: Anim, u: number): Shape[] {
  const [x, , w] = boxOf(anim);
  const floor = anim.floor === undefined ? FLOOR : anim.floor;
  const out: Shape[] = floor === null ? [] : [line([x + 8, floor], [x + w - 8, floor], 2, 'frame')];
  out.push(...(anim.scene ?? []));
  if (anim.view === 'side') {
    const j = solve(anim.at(u));
    out.push(...(anim.behind?.(j, u) ?? []), ...sideFigure(j), ...(anim.gear?.(j, u) ?? []));
  } else {
    const j = solveFront(anim.at(u));
    out.push(...(anim.behind?.(j, u) ?? []), ...frontFigure(j, anim.legs ?? true), ...(anim.gear?.(j, u) ?? []));
  }
  return out;
}

/** Animation de l'exercice ; un exercice perso emprunte celle d'un exercice du même muscle. */
export function animFor(ex: Exercise): Anim | undefined {
  const own = ANIMS[ex.id];
  if (own) return own;
  const twin = EXERCISES.find((e) => e.muscle === ex.muscle && e.equipment === ex.equipment) ?? EXERCISES.find((e) => e.muscle === ex.muscle);
  return twin ? ANIMS[twin.id] : undefined;
}

export function tipsFor(ex: Exercise): string[] {
  return TIPS[ex.id] ?? [];
}

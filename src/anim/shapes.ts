/** Formes simples (traits, disques, rectangles) : le même dessin sert à l'appli et aux tests. */
import type { FrontJoints } from './front';
import { along, type Joints, LEN, type Pt } from './skeleton';

export type Tone = 'body' | 'back' | 'gear' | 'frame' | 'cable' | 'cut';

export type Shape =
  | { k: 'line'; a: Pt; b: Pt; w: number; tone: Tone }
  | { k: 'circle'; c: Pt; r: number; tone: Tone }
  | { k: 'rect'; x: number; y: number; w: number; h: number; r: number; tone: Tone };

export const FLOOR = 151;
/** Hauteur de la cheville d'un pied posé au sol. */
export const GY = 146;

export const line = (a: Pt, b: Pt, w: number, tone: Tone): Shape => ({ k: 'line', a, b, w, tone });
export const disc = (c: Pt, r: number, tone: Tone): Shape => ({ k: 'circle', c, r, tone });
export const rect = (x: number, y: number, w: number, h: number, tone: Tone, r = 2): Shape => ({ k: 'rect', x, y, w, h, r, tone });

const W = { foot: 7, shin: 10, thigh: 12, torso: 15, neck: 8, upper: 9, fore: 8, gap: 4 };

/** Le bras passe devant le corps : un liseré couleur du fond le détache. */
function limb(a: Pt, b: Pt, c: Pt, w1: number, w2: number, tone: Tone): Shape[] {
  return [line(a, b, w1 + W.gap, 'cut'), line(b, c, w2 + W.gap, 'cut'), line(a, b, w1, tone), line(b, c, w2, tone)];
}

export function sideFigure(j: Joints): Shape[] {
  const out: Shape[] = [];
  if (j.knee2 && j.ankle2 && j.toe2) {
    out.push(line(j.ankle2, j.toe2, W.foot, 'back'), line(j.knee2, j.ankle2, W.shin, 'back'), line(j.hip, j.knee2, W.thigh, 'back'));
  }
  if (j.elbow2 && j.wrist2) out.push(line(j.shoulder, j.elbow2, W.upper, 'back'), line(j.elbow2, j.wrist2, W.fore, 'back'));
  out.push(
    line(j.hip, j.shoulder, W.torso, 'body'),
    line(j.shoulder, j.neck, W.neck, 'body'),
    disc(j.head, LEN.head, 'body'),
    ...limb(j.hip, j.knee, j.ankle, W.thigh, W.shin, 'body'),
    line(j.ankle, j.toe, W.foot, 'body'),
    ...limb(j.shoulder, j.elbow, j.wrist, W.upper, W.fore, 'body'),
  );
  return out;
}

export function frontFigure(j: FrontJoints, legs = true): Shape[] {
  const out: Shape[] = [];
  if (legs) {
    out.push(
      line(j.hipL, j.kneeL, W.thigh, 'body'),
      line(j.kneeL, j.ankleL, W.shin, 'body'),
      line(j.hipR, j.kneeR, W.thigh, 'body'),
      line(j.kneeR, j.ankleR, W.shin, 'body'),
    );
  }
  out.push(
    line(j.hipL, j.hipR, W.thigh, 'body'),
    line(j.hip, j.neck, W.torso + 4, 'body'),
    line(j.shoulderL, j.shoulderR, W.upper + 1, 'body'),
    line(j.neck, [j.head[0], j.head[1] + 6], W.neck, 'body'),
    disc(j.head, LEN.head, 'body'),
    ...limb(j.shoulderL, j.elbowL, j.wristL, W.upper, W.fore, 'body'),
    ...limb(j.shoulderR, j.elbowR, j.wristR, W.upper, W.fore, 'body'),
  );
  return out;
}

// ——— Matériel ———

/** Disque de barre vu de profil. */
export const plate = (c: Pt, r = 12): Shape[] => [disc(c, r, 'gear'), disc(c, r * 0.28, 'cut')];
export const dumbbell = (c: Pt): Shape[] => [disc(c, 7, 'gear'), disc(c, 2, 'cut')];
/** Kettlebell suspendu sous la main (ou posé dessus si `angle` vaut -90). */
export function kettlebell(hand: Pt, angle = 90): Shape[] {
  const bell = along(hand, angle, 10);
  return [line(hand, along(hand, angle, 4), 3, 'gear'), disc(bell, 8, 'gear')];
}
/** Câble depuis une poulie jusqu'à la main, avec une poignée. */
export function cable(pulley: Pt, hand: Pt): Shape[] {
  return [line(pulley, hand, 1.6, 'cable'), disc(pulley, 4, 'frame'), disc(hand, 3, 'gear')];
}
export const pad = (a: Pt, b: Pt, w = 8): Shape => line(a, b, w, 'frame');
/** Pied de banc ou de machine jusqu'au sol. */
export const post = (x: number, top: number, w = 5): Shape => line([x, top], [x, FLOOR], w, 'frame');
export function bench(x1: number, x2: number, y: number): Shape[] {
  return [post(x1 + 10, y), post(x2 - 10, y), pad([x1, y], [x2, y])];
}
export const grip = (c: Pt, angle = 90, len = 10): Shape => line(along(c, angle + 180, len / 2), along(c, angle, len / 2), 4, 'gear');

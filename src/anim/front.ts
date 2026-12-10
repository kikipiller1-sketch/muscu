/**
 * Silhouette vue de face, pour les mouvements qui se font sur le côté (élévations latérales,
 * shrugs, abducteurs, pec deck, rotations). Les angles sont ceux du côté droit de l'image ;
 * le côté gauche est leur miroir, sauf si arm2 / leg2 le précisent.
 */
import { along, ik, LEN, type Pt } from './skeleton';

export interface FrontPose {
  /** Milieu des hanches. */
  hip: Pt;
  /** 1 = buste droit ; moins quand le buste penche vers l'avant (vu raccourci). */
  lean: number;
  shrug?: number;
  /** Décalage latéral des épaules (rotations du buste). */
  shift?: number;
  arm: [number, number];
  arm2?: [number, number];
  leg: [number, number];
  leg2?: [number, number];
  /** Raccourcis (bras / avant-bras, cuisse / tibia) : < 1 quand le membre vient vers nous, négatif s'il passe de l'autre côté. */
  armScale?: [number, number];
  legScale?: [number, number];
  /** Les deux mains tiennent la même charge à ce point (les coudes restent vers le bas). */
  hands?: Pt;
}

export interface FrontJoints {
  hip: Pt;
  neck: Pt;
  head: Pt;
  shoulderR: Pt;
  shoulderL: Pt;
  elbowR: Pt;
  elbowL: Pt;
  wristR: Pt;
  wristL: Pt;
  hipR: Pt;
  hipL: Pt;
  kneeR: Pt;
  kneeL: Pt;
  ankleR: Pt;
  ankleL: Pt;
}

export const FRONT = { shoulder: 13, hip: 7 };

const mirror = (a: number) => 180 - a;

export function solveFront(p: FrontPose): FrontJoints {
  const [hx, hy] = p.hip;
  const shift = p.shift ?? 0;
  const top = hy - LEN.torso * p.lean;
  const lift = p.shrug ?? 0;
  const neck: Pt = [hx + shift, top - lift];
  const shoulderR: Pt = [hx + shift + FRONT.shoulder, top - lift];
  const shoulderL: Pt = [hx + shift - FRONT.shoulder, top - lift];
  // Buste penché vers nous : la tête passe devant, à hauteur des épaules.
  const head: Pt = [hx + shift, top - (LEN.neck + LEN.head) * (2 * p.lean - 1) - lift * 0.3];
  const armL = p.arm2 ?? [mirror(p.arm[0]), mirror(p.arm[1])];
  const legL = p.leg2 ?? [mirror(p.leg[0]), mirror(p.leg[1])];
  const [ua, fa] = p.armScale ?? [1, 1];
  const [ul, sl] = p.legScale ?? [1, 1];
  let elbowR = along(shoulderR, p.arm[0], LEN.upper * ua);
  let elbowL = along(shoulderL, armL[0], LEN.upper * ua);
  let wristR = along(elbowR, p.arm[1], LEN.fore * fa);
  let wristL = along(elbowL, armL[1], LEN.fore * fa);
  if (p.hands) {
    const r = ik(shoulderR, p.hands, LEN.upper, LEN.fore, 1);
    const l = ik(shoulderL, p.hands, LEN.upper, LEN.fore, -1);
    [elbowR, wristR, elbowL, wristL] = [r.joint, r.end, l.joint, l.end];
  }
  const hipR: Pt = [hx + FRONT.hip, hy];
  const hipL: Pt = [hx - FRONT.hip, hy];
  const kneeR = along(hipR, p.leg[0], LEN.thigh * ul);
  const kneeL = along(hipL, legL[0], LEN.thigh * ul);
  return {
    hip: p.hip,
    neck,
    head,
    shoulderR,
    shoulderL,
    elbowR,
    elbowL,
    wristR,
    wristL,
    hipR,
    hipL,
    kneeR,
    kneeL,
    ankleR: along(kneeR, p.leg[1], LEN.shin * sl),
    ankleL: along(kneeL, legL[1], LEN.shin * sl),
  };
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerp2 = (a: [number, number], b: [number, number], t: number): [number, number] => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];

export function mixFront(a: FrontPose, b: FrontPose, t: number): FrontPose {
  const out: FrontPose = {
    hip: lerp2(a.hip, b.hip, t),
    lean: lerp(a.lean, b.lean, t),
    arm: lerp2(a.arm, b.arm, t),
    leg: lerp2(a.leg, b.leg, t),
  };
  if (a.shrug !== undefined || b.shrug !== undefined) out.shrug = lerp(a.shrug ?? 0, b.shrug ?? 0, t);
  if (a.shift !== undefined || b.shift !== undefined) out.shift = lerp(a.shift ?? 0, b.shift ?? 0, t);
  if (a.arm2 || b.arm2) out.arm2 = lerp2(a.arm2 ?? [mirror(a.arm[0]), mirror(a.arm[1])], b.arm2 ?? [mirror(b.arm[0]), mirror(b.arm[1])], t);
  if (a.armScale || b.armScale) out.armScale = lerp2(a.armScale ?? [1, 1], b.armScale ?? [1, 1], t);
  if (a.legScale || b.legScale) out.legScale = lerp2(a.legScale ?? [1, 1], b.legScale ?? [1, 1], t);
  if (a.hands && b.hands) out.hands = lerp2(a.hands, b.hands, t);
  if (a.leg2 || b.leg2) out.leg2 = lerp2(a.leg2 ?? [mirror(a.leg[0]), mirror(a.leg[1])], b.leg2 ?? [mirror(b.leg[0]), mirror(b.leg[1])], t);
  return out;
}

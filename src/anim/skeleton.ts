/**
 * Squelette vu de profil, tourné vers la droite. Repère SVG : x vers la droite, y vers le bas,
 * angles en degrés (0 = droite, 90 = bas, -90 = haut). Les genoux et coudes sont placés par
 * cinématique inverse : une pose ne donne que la hanche, l'angle du buste, la main et le pied.
 */
export type Pt = [number, number];

export const LEN = { shin: 34, thigh: 36, torso: 46, neck: 6, upper: 25, fore: 23, foot: 12, head: 9 };

/** Main : point absolu, décalage depuis l'épaule, ou angles bras / avant-bras (sans cinématique inverse). */
export type HandTarget = Pt | { fromShoulder: Pt } | { angles: [number, number] };
/** Pied : point posé au sol, ou angles cuisse / tibia depuis la hanche. */
export type FootTarget = Pt | { angles: [number, number] };

export interface Pose {
  hip: Pt;
  /** Angle hanche → épaule. */
  torso: number;
  hand: HandTarget;
  foot: FootTarget;
  /** Angle cou → tête (par défaut celui du buste). */
  head?: number;
  /** Angle cheville → pointe du pied (0 = vers l'avant). */
  toe?: number;
  /** Côté de flexion du genou (1 = vers l'avant) et du coude (-1 = vers l'arrière). */
  knee?: 1 | -1;
  elbow?: 1 | -1;
  /** Jambe et bras du fond, dessinés derrière (fentes, rowing un bras…). */
  foot2?: FootTarget;
  toe2?: number;
  knee2?: 1 | -1;
  hand2?: HandTarget;
  elbow2?: 1 | -1;
}

export interface Joints {
  hip: Pt;
  shoulder: Pt;
  neck: Pt;
  head: Pt;
  knee: Pt;
  ankle: Pt;
  toe: Pt;
  elbow: Pt;
  wrist: Pt;
  knee2?: Pt;
  ankle2?: Pt;
  toe2?: Pt;
  elbow2?: Pt;
  wrist2?: Pt;
  torsoAngle: number;
  /** Faux si une main ou un pied posé n'est pas atteignable (il glisserait). */
  reach: { foot: boolean; hand: boolean; foot2?: boolean; hand2?: boolean };
}

const rad = (deg: number) => (deg * Math.PI) / 180;

export function dist(a: Pt, b: Pt): number {
  return Math.hypot(b[0] - a[0], b[1] - a[1]);
}

export function along(p: Pt, angle: number, len: number): Pt {
  return [p[0] + Math.cos(rad(angle)) * len, p[1] + Math.sin(rad(angle)) * len];
}

export function angleOf(a: Pt, b: Pt): number {
  return (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
}

/**
 * Deux segments (l1 puis l2) partant de root et visant target. `bend` choisit le côté de
 * l'articulation du milieu : 1 = à droite du trajet root → target (vers l'avant pour une jambe
 * debout). Une cible trop loin est visée bras ou jambe tendus.
 */
export function ik(root: Pt, target: Pt, l1: number, l2: number, bend: 1 | -1): { joint: Pt; end: Pt; reached: boolean } {
  const d = dist(root, target);
  const base = angleOf(root, target);
  const reach = l1 + l2;
  if (d >= reach - 1e-9 || d < 1e-9) {
    const joint = along(root, base, l1);
    return { joint, end: along(joint, base, l2), reached: d <= reach + 1e-6 && d >= 1e-9 };
  }
  const near = Math.max(d, Math.abs(l1 - l2) + 1e-6);
  const cos = (l1 * l1 + near * near - l2 * l2) / (2 * l1 * near);
  const offset = (Math.acos(Math.min(1, Math.max(-1, cos))) * 180) / Math.PI;
  const joint = along(root, base - bend * offset, l1);
  return { joint, end: [target[0], target[1]], reached: true };
}

const isPt = (v: unknown): v is Pt => Array.isArray(v);

function handPoint(hand: HandTarget, shoulder: Pt): Pt {
  if (isPt(hand)) return hand;
  if ('fromShoulder' in hand) return [shoulder[0] + hand.fromShoulder[0], shoulder[1] + hand.fromShoulder[1]];
  return along(along(shoulder, hand.angles[0], LEN.upper), hand.angles[1], LEN.fore);
}

function footPoint(foot: FootTarget, hip: Pt): Pt {
  return isPt(foot) ? foot : along(along(hip, foot.angles[0], LEN.thigh), foot.angles[1], LEN.shin);
}

function leg(hip: Pt, foot: FootTarget, bend: 1 | -1, toe: number) {
  if (!isPt(foot)) {
    const knee = along(hip, foot.angles[0], LEN.thigh);
    const ankle = along(knee, foot.angles[1], LEN.shin);
    return { knee, ankle, toe: along(ankle, toe, LEN.foot), reached: true };
  }
  const r = ik(hip, foot, LEN.thigh, LEN.shin, bend);
  return { knee: r.joint, ankle: r.end, toe: along(r.end, toe, LEN.foot), reached: r.reached };
}

function arm(shoulder: Pt, hand: HandTarget, bend: 1 | -1) {
  if (!isPt(hand) && 'angles' in hand) {
    const elbow = along(shoulder, hand.angles[0], LEN.upper);
    return { elbow, wrist: along(elbow, hand.angles[1], LEN.fore), reached: true };
  }
  const r = ik(shoulder, handPoint(hand, shoulder), LEN.upper, LEN.fore, bend);
  return { elbow: r.joint, wrist: r.end, reached: r.reached };
}

export function solve(p: Pose): Joints {
  const shoulder = along(p.hip, p.torso, LEN.torso);
  const neck = along(shoulder, p.torso, LEN.neck);
  const head = along(neck, p.head ?? p.torso, LEN.head);
  const f = leg(p.hip, p.foot, p.knee ?? 1, p.toe ?? 0);
  const a = arm(shoulder, p.hand, p.elbow ?? -1);
  const j: Joints = {
    hip: p.hip,
    shoulder,
    neck,
    head,
    knee: f.knee,
    ankle: f.ankle,
    toe: f.toe,
    elbow: a.elbow,
    wrist: a.wrist,
    torsoAngle: p.torso,
    reach: { foot: f.reached, hand: a.reached },
  };
  if (p.foot2) {
    const back = leg(p.hip, p.foot2, p.knee2 ?? p.knee ?? 1, p.toe2 ?? p.toe ?? 0);
    j.knee2 = back.knee;
    j.ankle2 = back.ankle;
    j.toe2 = back.toe;
    j.reach.foot2 = back.reached;
  }
  if (p.hand2) {
    const b = arm(shoulder, p.hand2, p.elbow2 ?? p.elbow ?? -1);
    j.elbow2 = b.elbow;
    j.wrist2 = b.wrist;
    j.reach.hand2 = b.reached;
  }
  return j;
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerpPt = (a: Pt, b: Pt, t: number): Pt => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];

const lerp2 = (a: [number, number], b: [number, number], t: number): [number, number] => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];

function mixHand(a: HandTarget, b: HandTarget, t: number, sa: Pt, sb: Pt): HandTarget {
  if (!isPt(a) && !isPt(b)) {
    if ('angles' in a && 'angles' in b) return { angles: lerp2(a.angles, b.angles, t) };
    if ('fromShoulder' in a && 'fromShoulder' in b) return { fromShoulder: lerpPt(a.fromShoulder, b.fromShoulder, t) };
  }
  return lerpPt(handPoint(a, sa), handPoint(b, sb), t);
}

function mixFoot(a: FootTarget, b: FootTarget, t: number, ha: Pt, hb: Pt): FootTarget {
  if (!isPt(a) && !isPt(b)) return { angles: lerp2(a.angles, b.angles, t) };
  return lerpPt(footPoint(a, ha), footPoint(b, hb), t);
}

/** Pose intermédiaire : on interpole la pose (pas les articulations), puis on résout. */
export function mixPose(a: Pose, b: Pose, t: number): Pose {
  const out: Pose = { ...a, hip: lerpPt(a.hip, b.hip, t), torso: lerp(a.torso, b.torso, t), foot: mixFoot(a.foot, b.foot, t, a.hip, b.hip) };
  const sa = along(a.hip, a.torso, LEN.torso);
  const sb = along(b.hip, b.torso, LEN.torso);
  out.hand = mixHand(a.hand, b.hand, t, sa, sb);
  if (a.head !== undefined || b.head !== undefined) out.head = lerp(a.head ?? a.torso, b.head ?? b.torso, t);
  if (a.toe !== undefined || b.toe !== undefined) out.toe = lerp(a.toe ?? 0, b.toe ?? 0, t);
  if (a.foot2 && b.foot2) out.foot2 = mixFoot(a.foot2, b.foot2, t, a.hip, b.hip);
  if (a.toe2 !== undefined || b.toe2 !== undefined) out.toe2 = lerp(a.toe2 ?? a.toe ?? 0, b.toe2 ?? b.toe ?? 0, t);
  if (a.hand2 && b.hand2) out.hand2 = mixHand(a.hand2, b.hand2, t, sa, sb);
  return out;
}

const smooth = (u: number) => u * u * (3 - 2 * u);

/** Cycle d'une répétition : pause en position de départ, montée, pause, retour. */
export function phase(t: number): number {
  const x = ((t % 1) + 1) % 1;
  if (x < 0.12) return 0;
  if (x < 0.5) return smooth((x - 0.12) / 0.38);
  if (x < 0.62) return 1;
  return 1 - smooth((x - 0.62) / 0.38);
}

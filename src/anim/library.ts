/**
 * Une animation par exercice : deux positions clés (ou une fonction de la phase u ∈ [0, 1]),
 * le décor (banc, machine…) et la charge tenue. Coordonnées dans un cadre 180 × 160, sol à y = 151.
 */
import { mixFront, type FrontJoints, type FrontPose } from './front';
import { bench, cable, disc, dumbbell, FLOOR, grip, GY, kettlebell, line, pad, plate, post, rect, type Shape } from './shapes';
import { along, angleOf, type HandTarget, type Joints, mixPose, type Pose, type Pt } from './skeleton';

/** Cadre de vue : x, y, largeur (la hauteur suit le format 180 × 160). */
export type Box = [number, number, number];

interface Common {
  box?: Box;
  /** Hauteur du sol, ou null pour ne pas le dessiner. */
  floor?: number | null;
  scene?: Shape[];
}
export interface SideAnim extends Common {
  view: 'side';
  at: (u: number) => Pose;
  behind?: (j: Joints, u: number) => Shape[];
  gear?: (j: Joints, u: number) => Shape[];
}
export interface FrontAnim extends Common {
  view: 'front';
  at: (u: number) => FrontPose;
  legs?: boolean;
  behind?: (j: FrontJoints, u: number) => Shape[];
  gear?: (j: FrontJoints, u: number) => Shape[];
}
export type Anim = SideAnim | FrontAnim;

const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const kf = (a: Pose, b: Pose) => (u: number) => mixPose(a, b, u);
const kff = (a: FrontPose, b: FrontPose) => (u: number) => mixFront(a, b, u);

type Held = 'barre' | 'halteres' | 'kettlebell';
function held(kind: Held, r = 12) {
  return (j: Joints): Shape[] => (kind === 'barre' ? plate(j.wrist, r) : kind === 'halteres' ? dumbbell(j.wrist) : kettlebell(j.wrist));
}
/** Haltère vu dans sa longueur (prise neutre). */
function dumbbellSide(c: Pt, angle: number): Shape[] {
  const a = along(c, angle, 8);
  const b = along(c, angle + 180, 8);
  return [line(a, b, 3, 'gear'), line(along(a, angle, -1), along(a, angle, 3), 9, 'gear'), line(along(b, angle, 1), along(b, angle, -3), 9, 'gear')];
}
const foreAngle = (j: Joints) => angleOf(j.elbow, j.wrist);

// Bras placés par rapport au buste (ils suivent quand le buste bascule).
const crossed = (t: number): HandTarget => ({ angles: [t + 160, t + 20] });
const barOnBack = (t: number): HandTarget => ({ angles: [t + 206, t + 11] });
const frontRack = (t: number): HandTarget => ({ angles: [t + 92, t + 245] });
const goblet = (t: number): HandTarget => ({ angles: [t + 160, t + 28] });
const atHead = (t: number): HandTarget => ({ angles: [t + 150, t - 5] });
const onBack = (j: Joints) => along(along(j.shoulder, j.torsoAngle - 90, 9), j.torsoAngle, -4);

// ——— Pectoraux ———

const FLAT = { hip: [118, 95] as Pt, torso: 180, foot: [142, GY] as Pt };
const FLAT_BENCH = bench(40, 132, 105);

function benchPress(kind: Held): SideAnim {
  return { view: 'side', scene: FLAT_BENCH, at: kf({ ...FLAT, hand: [78, 80] }, { ...FLAT, hand: [73, 49] }), gear: held(kind) };
}

function inclinePress(kind: Held): SideAnim {
  const base = { hip: [108, 112] as Pt, torso: -145, foot: [140, GY] as Pt };
  return {
    view: 'side',
    scene: [post(104, 123), post(66, 95), pad([96, 123], [128, 123]), pad([101.7, 121], [59, 91])],
    at: kf({ ...base, hand: [82, 70] }, { ...base, hand: [76, 39] }),
    gear: held(kind),
  };
}

const DECLINE: SideAnim = {
  view: 'side',
  scene: [post(112, 101), post(70, 115), pad([118.8, 100.6], [64.7, 115.1]), line([122, 99], [152, 116], 4, 'frame'), disc([162.6, 113.2], 5, 'frame')],
  at: kf(
    { hip: [116, 90], torso: 165, foot: { angles: [-15, 80] }, toe: 0, hand: [76, 88] },
    { hip: [116, 90], torso: 165, foot: { angles: [-15, 80] }, toe: 0, hand: [68, 56] },
  ),
  gear: held('barre'),
};

function dips(torso: number): SideAnim {
  const hipFor = (s: Pt): Pt => along(s, torso + 180, 46);
  const legs = { foot: { angles: [100, 175] as [number, number] }, toe: 60, hand: [100, 80] as Pt };
  return {
    view: 'side',
    scene: [line([118, 82], [118, FLOOR], 5, 'frame'), line([84, 82], [126, 82], 4, 'gear')],
    at: kf({ hip: hipFor([101, 33.5]), torso, ...legs }, { hip: hipFor([98, 58]), torso, ...legs }),
  };
}

const PUSHUP: SideAnim = {
  view: 'side',
  at: (u) => {
    const ankle: Pt = [32, 139];
    const t = lerp(-20, -8, u);
    return { hip: along(ankle, t, 70), torso: t, foot: ankle, toe: 75, hand: [138, 146] };
  },
};

const SEAT = { hip: [70, 110] as Pt, torso: -94, foot: [114, GY] as Pt };
const SEAT_SCENE = [post(66, 119), pad([50, 119], [84, 119]), pad([58, 112], [55, 58])];

const CHEST_PRESS: SideAnim = {
  view: 'side',
  scene: [rect(14, 30, 16, 121, 'frame'), ...SEAT_SCENE],
  at: kf({ ...SEAT, hand: [80, 70] }, { ...SEAT, hand: [112, 70] }),
  gear: (j) => [grip(j.wrist)],
};

/** Écarté couché vu d'au-dessus : les bras s'ouvrent puis se rejoignent au-dessus de la poitrine. */
const FLY: FrontAnim = {
  view: 'front',
  floor: null,
  scene: [rect(78, 26, 24, 106, 'frame', 4)],
  at: kff(
    { hip: [90, 100], lean: 1, arm: [8, 30], leg: [94, 90], legScale: [0.7, 0.7] },
    { hip: [90, 100], lean: 1, arm: [0, 0], armScale: [-0.24, -0.2], leg: [94, 90], legScale: [0.7, 0.7] },
  ),
  gear: (j) => [...dumbbell(j.wristL), ...dumbbell(j.wristR)],
};

const STAND_FRONT = { hip: [90, 78] as Pt, lean: 1, leg: [84, 90] as [number, number] };

const CROSSOVER: FrontAnim = {
  view: 'front',
  scene: [line([10, 8], [10, FLOOR], 5, 'frame'), line([170, 8], [170, FLOOR], 5, 'frame')],
  at: kff({ ...STAND_FRONT, arm: [-20, -10] }, { ...STAND_FRONT, arm: [75, 135] }),
  gear: (j) => [...cable([170, 14], j.wristR), ...cable([10, 14], j.wristL)],
};

const SEAT_FRONT = { hip: [90, 104] as Pt, lean: 1, leg: [80, 92] as [number, number], legScale: [0.3, 1] as [number, number] };
const SEAT_FRONT_SCENE = [rect(78, 48, 24, 60, 'frame', 4), pad([66, 112], [114, 112])];

const PEC_DECK: FrontAnim = {
  view: 'front',
  scene: SEAT_FRONT_SCENE,
  at: kff({ ...SEAT_FRONT, arm: [0, -90] }, { ...SEAT_FRONT, arm: [0, -90], armScale: [-0.24, 1] }),
  behind: (j) => [line(j.elbowR, j.wristR, 12, 'frame'), line(j.elbowL, j.wristL, 12, 'frame')],
};

// ——— Dos ———

const PULL_BAR = [line([150, 15], [150, FLOOR], 5, 'frame'), line([60, 15], [152, 15], 4, 'gear')];
const PULLUP: SideAnim = {
  view: 'side',
  scene: PULL_BAR,
  at: kf(
    { hip: [98.4, 107], torso: -88, hand: [104, 15], foot: { angles: [110, 175] }, toe: 20 },
    { hip: [88, 71.3], torso: -80, hand: [104, 15], foot: { angles: [110, 175] }, toe: 20 },
  ),
};

const PULLDOWN: SideAnim = {
  view: 'side',
  scene: [line([150, 4], [150, FLOOR], 6, 'frame'), line([90, 4], [150, 4], 4, 'frame'), post(84, 120), pad([66, 120], [100, 120])],
  at: kf({ hip: [84, 112], torso: -98, foot: [118, GY], hand: [90, 21] }, { hip: [84, 112], torso: -98, foot: [118, GY], hand: [90, 62] }),
  behind: (j) => [disc([j.knee[0] - 2, j.knee[1] - 10], 5, 'frame')],
  gear: (j) => [...cable([90, 8], j.wrist), grip(j.wrist, 0, 26)],
};

function bentRow(torso: number, kind: Held): SideAnim {
  const base = { hip: [72, 90] as Pt, torso, head: torso + 8, foot: [96, GY] as Pt };
  const s = along(base.hip, torso, 46);
  return { view: 'side', at: kf({ ...base, hand: { fromShoulder: [0, 45] } }, { ...base, hand: [s[0] - 17, 98] }), gear: held(kind) };
}

const ONE_ARM_ROW: SideAnim = {
  view: 'side',
  scene: bench(106, 166, 106),
  at: kf(
    { hip: [66, 88], torso: -12, head: -5, foot: [100, GY], foot2: [48, GY], hand2: [132, 102], hand: { fromShoulder: [0, 44] } },
    { hip: [66, 88], torso: -12, head: -5, foot: [100, GY], foot2: [48, GY], hand2: [132, 102], hand: [94, 96] },
  ),
  gear: held('halteres'),
};

const CABLE_ROW: SideAnim = {
  view: 'side',
  scene: [line([150, 100], [150, FLOOR], 6, 'frame'), line([130, 112], [130, GY], 5, 'frame'), post(58, 126), pad([36, 126], [80, 126])],
  at: kf(
    { hip: [60, 118], torso: -60, foot: [122, 128], toe: -70, hand: [120, 100] },
    { hip: [60, 118], torso: -96, foot: [122, 128], toe: -70, hand: [82, 96] },
  ),
  gear: (j) => cable([150, 112], j.wrist),
};

const MACHINE_ROW: SideAnim = {
  view: 'side',
  scene: [rect(130, 40, 16, 111, 'frame'), post(60, 124), pad([40, 124], [80, 124]), pad([86, 72], [88, 104])],
  at: kf({ hip: [60, 116], torso: -86, foot: [100, GY], hand: [108, 86] }, { hip: [60, 116], torso: -86, foot: [100, GY], hand: [78, 90] }),
  gear: (j) => [grip(j.wrist)],
};

const DEADLIFT: SideAnim = {
  view: 'side',
  at: kf(
    { hip: [70, 110], torso: -29, head: -20, foot: [98, GY], hand: { fromShoulder: [-4, 47] } },
    { hip: [90, 79], torso: -90, foot: [98, GY], hand: { fromShoulder: [4, 46] } },
  ),
  gear: held('barre'),
};

const PULLOVER: SideAnim = {
  view: 'side',
  scene: [line([164, 4], [164, FLOOR], 6, 'frame')],
  at: kf({ hip: [82, 82], torso: -70, head: -75, foot: [96, GY], hand: { angles: [-40, -36] } }, { hip: [82, 82], torso: -70, head: -75, foot: [96, GY], hand: { angles: [100, 98] } }),
  gear: (j) => cable([160, 8], j.wrist),
};

const SHRUG: FrontAnim = {
  view: 'front',
  at: kff({ ...STAND_FRONT, arm: [88, 90] }, { ...STAND_FRONT, arm: [88, 90], shrug: 7 }),
  gear: (j) => [...dumbbell(j.wristL), ...dumbbell(j.wristR)],
};

const HYPEREXTENSION: SideAnim = {
  view: 'side',
  scene: [line([44, 150], [62, 132], 5, 'frame'), post(86, 111), pad([100.1, 89.8], [85, 111])],
  at: kf({ hip: [92, 84], torso: 60, foot: [52, 140], toe: 10, hand: crossed(60) }, { hip: [92, 84], torso: -50, foot: [52, 140], toe: 10, hand: crossed(-50) }),
  gear: (j) => [disc(along(j.ankle, -144.5, 7), 5, 'frame')],
};

// ——— Épaules ———

const STAND = { hip: [90, 79] as Pt, torso: -90, foot: [90, GY] as Pt };

const MILITARY: SideAnim = {
  view: 'side',
  box: [-20, -30, 214],
  at: kf({ ...STAND, hand: [100, 36] }, { ...STAND, hand: [94, -13] }),
  gear: held('barre'),
};

const SEATED = { hip: [78, 112] as Pt, torso: -92, foot: [118, GY] as Pt };
const SEATED_SCENE = [post(78, 120), pad([62, 120], [96, 120]), pad([64, 118], [62, 40])];

function seatedPress(start: Pt, gear: SideAnim['gear'], extra: Shape[] = []): SideAnim {
  return { view: 'side', scene: [...extra, ...SEATED_SCENE], at: kf({ ...SEATED, hand: start }, { ...SEATED, hand: [80, 20] }), gear };
}

const UPRIGHT_ROW: SideAnim = {
  view: 'side',
  at: kf({ ...STAND, hand: [93, 78], elbow: 1 }, { ...STAND, hand: [100, 40], elbow: 1 }),
  gear: held('barre', 10),
};

function lateralRaise(withCable: boolean): FrontAnim {
  return {
    view: 'front',
    scene: withCable ? [line([26, 100], [26, FLOOR], 5, 'frame'), line([154, 100], [154, FLOOR], 5, 'frame')] : [],
    at: kff({ ...STAND_FRONT, arm: [86, 88] }, { ...STAND_FRONT, arm: [2, 6] }),
    gear: (j) => (withCable ? [...cable([30, 140], j.wristR), ...cable([150, 140], j.wristL)] : [...dumbbell(j.wristL), ...dumbbell(j.wristR)]),
  };
}

const FRONT_RAISE: SideAnim = {
  view: 'side',
  at: kf({ ...STAND, hand: { angles: [84, 82] } }, { ...STAND, hand: { angles: [-4, -4] } }),
  gear: (j) => dumbbellSide(j.wrist, foreAngle(j) + 90),
};

const REAR_FLY: FrontAnim = {
  view: 'front',
  at: kff({ hip: [90, 80], lean: 0.2, arm: [92, 90], leg: [80, 95] }, { hip: [90, 80], lean: 0.2, arm: [-6, 4], leg: [80, 95] }),
  gear: (j) => [...dumbbell(j.wristL), ...dumbbell(j.wristR)],
};

const REVERSE_PEC_DECK: FrontAnim = {
  view: 'front',
  scene: [pad([90, 64], [90, 100], 20), pad([66, 112], [114, 112])],
  at: kff({ ...SEAT_FRONT, arm: [0, 0], armScale: [-0.2, -0.2] }, { ...SEAT_FRONT, arm: [0, 0] }),
  gear: (j) => [grip(j.wristL), grip(j.wristR)],
};

const FACE_PULL: SideAnim = {
  view: 'side',
  scene: [line([164, 20], [164, FLOOR], 6, 'frame')],
  at: kf(
    { hip: [88, 79], torso: -94, foot: [92, GY], hand: [130, 38], elbow: 1 },
    { hip: [88, 79], torso: -94, foot: [92, GY], hand: [96, 22], elbow: 1 },
  ),
  gear: (j) => [...cable([160, 38], j.wrist), line(j.wrist, [j.wrist[0] - 4, j.wrist[1] + 7], 2.5, 'gear')],
};

// ——— Bras ———

function curl(gear: (j: Joints) => Shape[], scene: Shape[] = []): SideAnim {
  return { view: 'side', scene, at: kf({ ...STAND, hand: { angles: [90, 86] } }, { ...STAND, hand: { angles: [90, -62] } }), gear };
}

const INCLINE_CURL: SideAnim = {
  view: 'side',
  scene: [post(104, 122), post(66, 80), pad([88, 122], [118, 122]), pad([91, 118.3], [60, 74])],
  at: kf({ hip: [100, 112], torso: -125, foot: [134, GY], hand: { angles: [92, 90] } }, { hip: [100, 112], torso: -125, foot: [134, GY], hand: { angles: [92, -55] } }),
  gear: held('halteres'),
};

const PREACHER: SideAnim = {
  view: 'side',
  scene: [post(70, 120), pad([54, 120], [84, 120]), line([88, 96], [88, FLOOR], 5, 'frame'), pad([75.8, 75], [91.3, 93.5])],
  at: kf({ hip: [70, 112], torso: -80, foot: [112, GY], hand: { angles: [50, 55] } }, { hip: [70, 112], torso: -80, foot: [112, GY], hand: { angles: [50, -70] } }),
  gear: held('barre', 10),
};

const CONCENTRATION: SideAnim = {
  view: 'side',
  scene: bench(40, 84, 122),
  at: kf(
    { hip: [66, 114], torso: -48, head: -40, foot: [118, GY], hand: { angles: [92, 92] } },
    { hip: [66, 114], torso: -48, head: -40, foot: [118, GY], hand: { angles: [92, -45] } },
  ),
  gear: held('halteres'),
};

const SKULL_CRUSHER: SideAnim = {
  view: 'side',
  scene: FLAT_BENCH,
  at: kf({ ...FLAT, hand: { angles: [-100, 125] } }, { ...FLAT, hand: { angles: [-100, 265] } }),
  gear: held('barre', 10),
};

function pushdown(rope: boolean): SideAnim {
  const base = { hip: [88, 79] as Pt, torso: -82, foot: [94, GY] as Pt };
  return {
    view: 'side',
    scene: [line([126, 4], [126, FLOOR], 6, 'frame')],
    at: kf({ ...base, hand: { angles: [92, -25] } }, { ...base, hand: { angles: [92, 88] } }),
    gear: (j) => [
      ...cable([121, 6], j.wrist),
      ...(rope ? [line(j.wrist, [j.wrist[0] - 3, j.wrist[1] + 8], 2.5, 'gear'), line(j.wrist, [j.wrist[0] + 3, j.wrist[1] + 8], 2.5, 'gear')] : [grip(j.wrist, 0, 18)]),
    ],
  };
}

const OVERHEAD_DB: SideAnim = {
  view: 'side',
  scene: SEATED_SCENE,
  at: kf({ ...SEATED, hand: { angles: [-95, 115] } }, { ...SEATED, hand: { angles: [-95, 265] } }),
  gear: held('halteres'),
};

const OVERHEAD_CABLE: SideAnim = {
  view: 'side',
  box: [-8, -14, 192],
  scene: [line([24, 4], [24, FLOOR], 6, 'frame')],
  at: kf(
    { hip: [84, 80], torso: -60, foot: [104, GY], foot2: [66, GY], hand: { angles: [-50, 160] } },
    { hip: [84, 80], torso: -60, foot: [104, GY], foot2: [66, GY], hand: { angles: [-50, 315] } },
  ),
  gear: (j) => cable([30, 10], j.wrist),
};

const KICKBACK: SideAnim = {
  view: 'side',
  scene: bench(106, 166, 106),
  at: kf(
    { hip: [66, 86], torso: -15, head: -8, foot: [100, GY], foot2: [52, GY], hand2: [130, 102], hand: { angles: [165, 90] } },
    { hip: [66, 86], torso: -15, head: -8, foot: [100, GY], foot2: [52, GY], hand2: [130, 102], hand: { angles: [165, 165] } },
  ),
  gear: held('halteres'),
};

const WRIST_CURL: SideAnim = {
  view: 'side',
  scene: bench(30, 76, 120),
  at: () => ({ hip: [66, 112], torso: -55, foot: [114, GY], hand: { angles: [95.6, 5] } }),
  gear: (j, u) => {
    const h = along(j.wrist, lerp(70, -50, u), 7);
    return [line(j.wrist, h, 6, 'body'), ...plate(h, 9)];
  },
};

// ——— Jambes ———

function squat(front: boolean): SideAnim {
  const top = front ? -88 : -86;
  const low = front ? -64 : -50;
  const hold = front ? frontRack : barOnBack;
  return {
    view: 'side',
    at: kf(
      { hip: [88, 79], torso: top, head: top + 6, foot: [92, GY], hand: hold(top) },
      { hip: front ? [64, 114] : [60, 116], torso: low, head: low + (front ? 8 : 14), foot: [92, GY], hand: hold(low) },
    ),
    gear: (j) => plate(front ? along(along(j.shoulder, j.torsoAngle + 90, 9), j.torsoAngle, -4) : onBack(j), 11),
  };
}

const LEG_PRESS_SCENE = [line([96, 132], [160, 68], 4, 'frame'), post(56, 131), post(30, 108), pad([64.8, 131.7], [18.9, 107.3]), pad([56, 131], [86, 131])];
const pressSled = (c: Pt): Shape[] => [line(along(c, 45, 14), along(c, -135, 18), 6, 'frame'), ...plate(along(c, -45, 10), 9)];

const LEG_PRESS: SideAnim = {
  view: 'side',
  scene: LEG_PRESS_SCENE,
  at: kf({ hip: [70, 122], torso: -152, head: -160, foot: [100, 92], toe: -60, hand: [62, 116] }, { hip: [70, 122], torso: -152, head: -160, foot: [118, 74], toe: -60, hand: [62, 116] }),
  gear: (j) => pressSled(along(j.ankle, -45, 6)),
};

const HACK_SQUAT: SideAnim = {
  view: 'side',
  scene: [line([87.4, 121.4], [56.6, 36.8], 4, 'frame'), line([96, 150], [128, 140], 5, 'frame')],
  at: kf(
    { hip: [84, 80], torso: -110, head: -100, foot: [106, GY], hand: { fromShoulder: [8, -2] } },
    { hip: [95.6, 111.9], torso: -110, head: -100, foot: [106, GY], hand: { fromShoulder: [8, -2] } },
  ),
  behind: (j) => [pad(along(j.hip, 160, 11), along(j.shoulder, 160, 11))],
  gear: (j) => [disc(along(j.shoulder, -110, 6), 5, 'frame')],
};

const LUNGE: SideAnim = {
  view: 'side',
  at: kf(
    { hip: [86, 82], torso: -88, foot: [112, GY], foot2: [58, 141], toe2: 40, hand: { fromShoulder: [2, 45] } },
    { hip: [84, 110], torso: -88, foot: [112, GY], foot2: [58, 141], toe2: 40, hand: { fromShoulder: [2, 45] } },
  ),
  gear: held('halteres'),
};

const BULGARIAN: SideAnim = {
  view: 'side',
  scene: bench(8, 56, 124),
  at: kf(
    { hip: [78, 84], torso: -86, foot: [108, GY], foot2: [40, 116], toe2: 180, hand: { fromShoulder: [2, 45] } },
    { hip: [74, 112], torso: -80, foot: [108, GY], foot2: [40, 116], toe2: 180, hand: { fromShoulder: [2, 45] } },
  ),
  gear: held('halteres'),
};

const GOBLET: SideAnim = {
  view: 'side',
  at: kf({ hip: [90, 79], torso: -88, foot: [94, GY], hand: goblet(-88) }, { hip: [66, 116], torso: -64, head: -56, foot: [94, GY], hand: goblet(-64) }),
  gear: (j) => kettlebell(j.wrist),
};

const STEP_UP: SideAnim = {
  view: 'side',
  box: [-24, -30, 214],
  scene: [rect(104, 116, 48, 35, 'frame', 3)],
  at: kf(
    { hip: [90, 82], torso: -86, foot: [124, 112], foot2: [70, GY], hand: { fromShoulder: [2, 45] } },
    { hip: [120, 44], torso: -86, foot: [124, 112], foot2: [116, 112], hand: { fromShoulder: [2, 45] } },
  ),
  gear: held('halteres'),
};

const LEG_EXTENSION: SideAnim = {
  view: 'side',
  scene: [post(80, 114), pad([54, 114], [104, 114]), pad([56, 110], [52, 56])],
  at: kf({ hip: [70, 104], torso: -96, foot: { angles: [0, 100] }, toe: 10, hand: [80, 100] }, { hip: [70, 104], torso: -96, foot: { angles: [0, 2] }, toe: -80, hand: [80, 100] }),
  gear: (j) => {
    const roller = along(j.ankle, angleOf(j.knee, j.ankle) - 90, 6);
    return [line(j.knee, roller, 3, 'frame'), disc(roller, 5, 'frame'), grip(j.wrist)];
  },
};

// ——— Ischios, fessiers ———

function hinge(torso: number, hold: 'barre' | 'halteres' | 'dos'): SideAnim {
  const hand = (t: number, dx: number): HandTarget => (hold === 'dos' ? barOnBack(t) : { fromShoulder: [dx, 45] });
  return {
    view: 'side',
    at: kf({ hip: [90, 79], torso: -88, head: -86, foot: [96, GY], hand: hand(-88, 3) }, { hip: [70, 84], torso, head: torso + 10, foot: [96, GY], hand: hand(torso, -4) }),
    gear: (j) => (hold === 'dos' ? plate(onBack(j)) : held(hold)(j)),
  };
}

const LYING_LEG_CURL: SideAnim = {
  view: 'side',
  scene: [post(56, 112), post(136, 112), pad([46, 112], [150, 112])],
  at: kf(
    { hip: [80, 100], torso: -4, head: -8, foot: { angles: [182, 182] }, toe: 100, hand: [140, 114] },
    { hip: [80, 100], torso: -4, head: -8, foot: { angles: [182, 290] }, toe: 100, hand: [140, 114] },
  ),
  gear: (j) => [disc(along(j.ankle, angleOf(j.knee, j.ankle) + 90, 6), 5, 'frame')],
};

const SEATED_LEG_CURL: SideAnim = {
  view: 'side',
  scene: [post(70, 112), pad([50, 112], [98, 112]), pad([46, 108], [42, 56])],
  at: kf({ hip: [64, 104], torso: -100, foot: { angles: [0, 10] }, toe: -70, hand: [80, 96] }, { hip: [64, 104], torso: -100, foot: { angles: [0, 102] }, toe: 10, hand: [80, 96] }),
  gear: (j) => [disc([j.knee[0] - 8, j.knee[1] - 11], 6, 'frame'), disc(along(j.ankle, angleOf(j.knee, j.ankle) + 90, 6), 5, 'frame'), grip(j.wrist)],
};

const NORDIC: SideAnim = {
  view: 'side',
  scene: [rect(56, 146, 28, 5, 'frame'), line([36, 136], [36, FLOOR], 4, 'frame'), disc([36, 136], 5, 'frame')],
  at: (u) => {
    const t = lerp(-90, -38, u);
    return { hip: along([70, 144], t, 36), torso: t, foot: { angles: [t + 180, 180] }, toe: 160, hand: crossed(t) };
  },
};

function hipThrust(machine: boolean): SideAnim {
  const S: Pt = [58, 104];
  return {
    view: 'side',
    scene: bench(12, 56, 116),
    at: (u) => {
      const a = lerp(62, 4, u);
      const hip = along(S, a, 46);
      return { hip, torso: a + 180, head: a + 160, foot: [118, GY], hand: along(hip, a + 270, 10) };
    },
    gear: (j) => {
      const top = along(j.hip, j.torsoAngle + 90, 10);
      return machine ? [pad(along(top, j.torsoAngle, 12), along(top, j.torsoAngle, -12), 9)] : plate(top);
    },
  };
}

const SWING: SideAnim = {
  view: 'side',
  at: kf({ hip: [70, 86], torso: -25, head: -12, foot: [98, GY], hand: { angles: [97, 97] } }, { hip: [90, 79], torso: -86, foot: [98, GY], hand: { angles: [-4, -4] } }),
  gear: (j) => kettlebell(j.wrist, foreAngle(j)),
};

const ABDUCTORS: FrontAnim = {
  view: 'front',
  scene: SEAT_FRONT_SCENE,
  at: kff(
    { hip: [90, 102], lean: 1, arm: [80, 90], leg: [70, 92], legScale: [0.4, 1] },
    { hip: [90, 102], lean: 1, arm: [80, 90], leg: [20, 96], legScale: [0.6, 1] },
  ),
  gear: (j) => [disc([j.kneeR[0] + 8, j.kneeR[1]], 6, 'frame'), disc([j.kneeL[0] - 8, j.kneeL[1]], 6, 'frame'), grip(j.wristL), grip(j.wristR)],
};

const CABLE_KICKBACK: SideAnim = {
  view: 'side',
  scene: [line([146, 40], [146, FLOOR], 6, 'frame')],
  at: kf(
    { hip: [90, 79], torso: -80, foot: { angles: [92, 92] }, foot2: [90, GY], hand: [136, 58] },
    { hip: [90, 79], torso: -80, foot: { angles: [122, 112] }, foot2: [90, GY], hand: [136, 58] },
  ),
  gear: (j) => cable([140, 140], j.ankle),
};

// ——— Mollets ———

/** Pointe de pied fixe sur la marche, le talon monte et descend. */
const heelOn = (tip: Pt, u: number, low: number, high: number): Pt => along(tip, lerp(low, high, u) + 180, 12);

const STANDING_CALF: SideAnim = {
  view: 'side',
  box: [-12, -14, 196],
  scene: [rect(108, 141, 42, 10, 'frame'), line([64, 0], [64, FLOOR], 6, 'frame')],
  at: (u) => {
    const ankle = heelOn([112, 140], u, -25, 45);
    return { hip: [ankle[0] - 3, ankle[1] - 66], torso: -90, foot: ankle, toe: lerp(-25, 45, u), hand: { fromShoulder: [8, -6] } };
  },
  gear: (j) => [line([64, j.shoulder[1] - 6], [j.shoulder[0] + 12, j.shoulder[1] - 6], 7, 'frame')],
};

const SEATED_CALF: SideAnim = {
  view: 'side',
  scene: [rect(116, 139, 34, 12, 'frame'), post(70, 112), pad([50, 112], [86, 112])],
  at: (u) => ({ hip: [70, 104], torso: -80, foot: heelOn([120, 138], u, -25, 40), toe: lerp(-25, 40, u), hand: [100, 96] }),
  gear: (j) => [pad([j.knee[0] - 10, j.knee[1] - 9], [j.knee[0] + 8, j.knee[1] - 9], 9)],
};

const CALF_PRESS: SideAnim = {
  view: 'side',
  scene: LEG_PRESS_SCENE,
  at: (u) => ({ hip: [70, 122], torso: -152, head: -160, foot: [114, 78], toe: lerp(-150, -100, u), hand: [62, 116] }),
  gear: (j) => pressSled(j.toe),
};

// ——— Abdos ———

const CRUNCH: SideAnim = {
  view: 'side',
  at: kf({ hip: [92, 141], torso: 180, foot: [128, GY], hand: crossed(180) }, { hip: [92, 141], torso: 208, head: 220, foot: [128, GY], hand: crossed(208) }),
};

const CABLE_CRUNCH: SideAnim = {
  view: 'side',
  scene: [line([104, 4], [160, 4], 4, 'frame'), line([160, 4], [160, FLOOR], 6, 'frame')],
  at: kf(
    { hip: [86, 106], torso: -92, head: -80, foot: [52, GY], toe: 180, hand: atHead(-92) },
    { hip: [82, 110], torso: -15, head: 20, foot: [52, GY], toe: 180, hand: atHead(-15) },
  ),
  gear: (j) => [...cable([104, 8], j.wrist), line(j.wrist, [j.wrist[0] - 3, j.wrist[1] + 7], 2.5, 'gear')],
};

const HANGING_RAISE: SideAnim = {
  view: 'side',
  box: [-24, -4, 224],
  floor: 192,
  scene: [line([150, 15], [150, 192], 5, 'frame'), line([60, 15], [152, 15], 4, 'gear')],
  at: kf(
    { hip: [98.4, 107], torso: -88, hand: [104, 15], foot: { angles: [93, 92] }, toe: 80 },
    { hip: [90, 107.7], torso: -80, hand: [104, 15], foot: { angles: [-6, -6] }, toe: -10 },
  ),
};

const CAPTAINS_CHAIR: SideAnim = {
  view: 'side',
  scene: [post(78, 82), post(110, 59), pad([75, 82], [75, 26]), pad([82, 59], [114, 59], 7)],
  at: kf(
    { hip: [86, 74], torso: -90, hand: { angles: [90, 0] }, foot: { angles: [92, 92] }, toe: 30 },
    { hip: [86, 74], torso: -90, hand: { angles: [90, 0] }, foot: { angles: [-15, 75] }, toe: 30 },
  ),
};

const AB_WHEEL: SideAnim = {
  view: 'side',
  scene: [rect(36, 147, 30, 4, 'frame')],
  at: (u) => {
    const knee: Pt = [50, 144];
    const k = lerp(-62, -18, u);
    const t = lerp(-18, -8, u);
    return { hip: along(knee, k, 36), torso: t, head: t + 4, foot: { angles: [k + 180, 180] }, toe: 160, hand: [lerp(112, 168, u), 137] };
  },
  gear: (j) => [disc([j.wrist[0], j.wrist[1] + 7], 7, 'gear'), disc([j.wrist[0], j.wrist[1] + 7], 2, 'cut')],
};

const RUSSIAN_TWIST: FrontAnim = {
  view: 'front',
  at: (u) => ({ hip: [90, 140], lean: 0.85, shift: lerp(-8, 8, u), arm: [90, 90], hands: [lerp(62, 118, u), 128], leg: [-60, 80], legScale: [0.5, 0.7] }),
  gear: (j) => plate(j.wristR, 8),
};


// ——— Exercices ajoutés ———

const BENCH_DIPS: SideAnim = {
  view: 'side',
  scene: bench(24, 72, 108),
  at: kf({ hip: [66, 103], torso: -90, foot: [116, GY], hand: [62, 104] }, { hip: [68, 126], torso: -90, foot: [116, GY], hand: [62, 104] }),
};

const GLUTE_BRIDGE: SideAnim = {
  view: 'side',
  at: (u) => {
    const S: Pt = [50, 140];
    const a = lerp(0, -28, u);
    return { hip: along(S, a, 46), torso: a + 180, head: 180, foot: [122, GY], hand: { angles: [a - 4, a + 4] } };
  },
};

const PLANK: SideAnim = {
  view: 'side',
  at: (u) => {
    const ankle: Pt = [34, 139];
    const t = lerp(-12, -14, u);
    return { hip: along(ankle, t, 70), torso: t, foot: ankle, toe: 75, hand: { angles: [89 - t - 12, 0] } };
  },
};

const REVERSE_CRUNCH: SideAnim = {
  view: 'side',
  at: kf(
    { hip: [92, 141], torso: 180, foot: { angles: [-60, 0] }, toe: -30, hand: { angles: [-4, 4] } },
    { hip: [88, 136], torso: 182, foot: { angles: [-110, -10] }, toe: -30, hand: { angles: [-4, 4] } },
  ),
};

const LYING_LEG_RAISE: SideAnim = {
  view: 'side',
  at: kf({ hip: [92, 141], torso: 180, foot: { angles: [-2, -2] }, toe: -80, hand: { angles: [-4, 4] } }, { hip: [92, 141], torso: 180, foot: { angles: [-88, -88] }, toe: -170, hand: { angles: [-4, 4] } }),
};

const SUMO_SQUAT: SideAnim = {
  view: 'side',
  at: kf({ hip: [90, 79], torso: -88, foot: [94, GY], hand: { fromShoulder: [2, 44] } }, { hip: [76, 112], torso: -76, foot: [94, GY], hand: { fromShoulder: [2, 40] } }),
  gear: (j) => kettlebell(j.wrist),
};

const INVERTED_ROW: SideAnim = {
  view: 'side',
  scene: [line([160, 52], [160, FLOOR], 5, 'frame'), line([120, 52], [162, 52], 4, 'gear')],
  at: (u) => {
    const ankle: Pt = [40, 139];
    const t = lerp(-25, -32, u);
    return { hip: along(ankle, t, 70), torso: t, foot: ankle, toe: -60, hand: [146, 52] };
  },
};

const DB_PULLOVER: SideAnim = {
  view: 'side',
  scene: FLAT_BENCH,
  at: kf({ ...FLAT, hand: { angles: [-88, -90] } }, { ...FLAT, hand: { angles: [-170, -172] } }),
  gear: held('halteres'),
};

const ADDUCTORS: FrontAnim = { ...ABDUCTORS, at: (u) => ABDUCTORS.at(1 - u) };

// ——— Catalogue ———

export const ANIMS: Record<string, Anim> = {
  'developpe-couche-barre': benchPress('barre'),
  'developpe-couche-halteres': benchPress('halteres'),
  'developpe-incline-barre': inclinePress('barre'),
  'developpe-incline-halteres': inclinePress('halteres'),
  'developpe-decline': DECLINE,
  'dips-pectoraux': dips(-70),
  pompes: PUSHUP,
  'presse-pectoraux': CHEST_PRESS,
  'ecarte-halteres': FLY,
  'ecarte-poulie': CROSSOVER,
  'pec-deck': PEC_DECK,

  tractions: PULLUP,
  'tractions-supination': PULLUP,
  'tirage-vertical': PULLDOWN,
  'tirage-vertical-serre': PULLDOWN,
  'rowing-barre': bentRow(-20, 'barre'),
  'rowing-haltere': ONE_ARM_ROW,
  'tirage-horizontal': CABLE_ROW,
  'rowing-machine': MACHINE_ROW,
  'rowing-t-bar': bentRow(-32, 'barre'),
  'souleve-de-terre': DEADLIFT,
  'pull-over-poulie': PULLOVER,
  'shrug-halteres': SHRUG,
  hyperextensions: HYPEREXTENSION,

  'developpe-militaire': MILITARY,
  'developpe-epaules-halteres': seatedPress([88, 64], held('halteres')),
  'presse-epaules': seatedPress([88, 64], (j) => [grip(j.wrist)], [rect(14, 20, 16, 131, 'frame')]),
  'developpe-arnold': seatedPress([92, 50], held('halteres')),
  'rowing-menton': UPRIGHT_ROW,
  'elevations-laterales': lateralRaise(false),
  'elevations-laterales-poulie': lateralRaise(true),
  'elevations-frontales': FRONT_RAISE,
  'oiseau-halteres': REAR_FLY,
  'pec-deck-inverse': REVERSE_PEC_DECK,
  'face-pull': FACE_PULL,

  'curl-barre': curl(held('barre', 10)),
  'curl-ez': curl(held('barre', 10)),
  'curl-halteres': curl(held('halteres')),
  'curl-marteau': curl((j) => dumbbellSide(j.wrist, foreAngle(j) + 90)),
  'curl-incline': INCLINE_CURL,
  'curl-pupitre': PREACHER,
  'curl-poulie': curl((j) => [...cable([126, 140], j.wrist), grip(j.wrist, 0, 16)], [rect(120, 128, 16, 23, 'frame')]),
  'curl-concentre': CONCENTRATION,

  'dips-triceps': dips(-88),
  'developpe-couche-serre': benchPress('barre'),
  'barre-front': SKULL_CRUSHER,
  'extension-poulie-corde': pushdown(true),
  'extension-poulie-barre': pushdown(false),
  'extension-nuque-haltere': OVERHEAD_DB,
  'extension-nuque-poulie': OVERHEAD_CABLE,
  kickback: KICKBACK,

  'curl-poignets': WRIST_CURL,
  'curl-poignets-inverse': WRIST_CURL,

  squat: squat(false),
  'squat-avant': squat(true),
  'presse-cuisses': LEG_PRESS,
  'hack-squat': HACK_SQUAT,
  'fentes-halteres': LUNGE,
  'squat-bulgare': BULGARIAN,
  'goblet-squat': GOBLET,
  'montees-banc': STEP_UP,
  'leg-extension': LEG_EXTENSION,

  'souleve-roumain': hinge(-16, 'barre'),
  'souleve-roumain-halteres': hinge(-16, 'halteres'),
  'good-morning': hinge(-8, 'dos'),
  'leg-curl-allonge': LYING_LEG_CURL,
  'leg-curl-assis': SEATED_LEG_CURL,
  'nordic-curl': NORDIC,

  'hip-thrust': hipThrust(false),
  'hip-thrust-machine': hipThrust(true),
  'kettlebell-swing': SWING,
  abducteurs: ABDUCTORS,
  'extension-hanche-poulie': CABLE_KICKBACK,

  'mollets-debout': STANDING_CALF,
  'mollets-assis': SEATED_CALF,
  'mollets-presse': CALF_PRESS,

  crunch: CRUNCH,
  'crunch-poulie': CABLE_CRUNCH,
  'releve-jambes': HANGING_RAISE,
  'releve-genoux-chaise': CAPTAINS_CHAIR,
  'roue-abdos': AB_WHEEL,
  'rotation-russe': RUSSIAN_TWIST,

  'pompes-diamant': PUSHUP,
  'pull-over-haltere': DB_PULLOVER,
  'souleve-de-terre-sumo': DEADLIFT,
  'rowing-inverse': INVERTED_ROW,
  'dips-banc': BENCH_DIPS,
  'fentes-arriere': LUNGE,
  'fentes-marchees': LUNGE,
  'squat-sumo': SUMO_SQUAT,
  'pont-fessier': GLUTE_BRIDGE,
  adducteurs: ADDUCTORS,
  planche: PLANK,
  'crunch-inverse': REVERSE_CRUNCH,
  'releve-jambes-sol': LYING_LEG_RAISE,
};

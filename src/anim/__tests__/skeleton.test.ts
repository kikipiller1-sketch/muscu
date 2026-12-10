import { dist, ik, LEN, mixPose, phase, solve, type Pose } from '../skeleton';

const near = (a: number, b: number, eps = 0.01) => Math.abs(a - b) < eps;

test('ik reaches a reachable target and keeps bone lengths', () => {
  const r = ik([0, 0], [30, 20], 25, 23, 1);
  expect(near(dist([0, 0], r.joint), 25)).toBe(true);
  expect(near(dist(r.joint, r.end), 23)).toBe(true);
  expect(near(r.end[0], 30) && near(r.end[1], 20)).toBe(true);
  expect(r.reached).toBe(true);
});

test('ik bend side flips the middle joint', () => {
  const a = ik([0, 0], [40, 0], 25, 23, 1).joint;
  const b = ik([0, 0], [40, 0], 25, 23, -1).joint;
  expect(a[1]).toBeCloseTo(-b[1], 5);
  expect(a[1]).not.toBeCloseTo(0, 2);
});

test('ik stretches toward an unreachable target without breaking lengths', () => {
  const r = ik([0, 0], [100, 0], 25, 23, 1);
  expect(r.reached).toBe(false);
  expect(near(dist([0, 0], r.joint), 25)).toBe(true);
  expect(near(dist(r.joint, r.end), 23)).toBe(true);
  expect(r.end[0]).toBeCloseTo(48, 1);
});

const stand: Pose = { hip: [86, 80], torso: -90, hand: [90, 80], foot: [86, 150] };

test('solve places the torso, head, planted foot and hand', () => {
  const j = solve(stand);
  expect(near(dist(j.hip, j.shoulder), LEN.torso)).toBe(true);
  expect(j.shoulder[1]).toBeLessThan(j.hip[1]);
  expect(j.head[1]).toBeLessThan(j.shoulder[1]);
  expect(near(j.ankle[0], 86) && near(j.ankle[1], 150)).toBe(true);
  expect(near(j.wrist[0], 90) && near(j.wrist[1], 80)).toBe(true);
  expect(near(dist(j.hip, j.knee), LEN.thigh) && near(dist(j.knee, j.ankle), LEN.shin)).toBe(true);
});

test('hand given relative to the shoulder', () => {
  const j = solve({ ...stand, hand: { fromShoulder: [0, 40] } });
  expect(near(j.wrist[0], j.shoulder[0]) && near(j.wrist[1], j.shoulder[1] + 40)).toBe(true);
});

test('mixPose interpolates numbers and points', () => {
  const m = mixPose(stand, { ...stand, hip: [70, 110], torso: -60 }, 0.5);
  expect(m.hip).toEqual([78, 95]);
  expect(m.torso).toBe(-75);
});

test('phase holds at both ends and moves smoothly between', () => {
  expect(phase(0)).toBe(0);
  expect(phase(0.1)).toBe(0);
  expect(phase(0.55)).toBe(1);
  expect(phase(0.3)).toBeGreaterThan(0);
  expect(phase(0.3)).toBeLessThan(1);
  expect(phase(1.05)).toBe(0);
});

test('limbs can be posed by angles (forward kinematics)', () => {
  const j = solve({ hip: [90, 100], torso: -90, hand: { angles: [90, 0] }, foot: { angles: [0, 90] } });
  expect(near(j.knee[0], 126) && near(j.knee[1], 100)).toBe(true);
  expect(near(j.ankle[0], 126) && near(j.ankle[1], 134)).toBe(true);
  expect(near(j.elbow[0], j.shoulder[0]) && near(j.elbow[1], j.shoulder[1] + 25)).toBe(true);
  expect(near(j.wrist[0], j.shoulder[0] + 23)).toBe(true);
});

test('mixPose interpolates limb angles', () => {
  const a: Pose = { hip: [90, 100], torso: -90, hand: { angles: [90, 90] }, foot: { angles: [0, 90] } };
  const b: Pose = { ...a, hand: { angles: [90, -70] }, foot: { angles: [0, 0] } };
  const m = mixPose(a, b, 0.5);
  expect(m.hand).toEqual({ angles: [90, 10] });
  expect(m.foot).toEqual({ angles: [0, 45] });
});

test('solve reports unreachable planted targets', () => {
  expect(solve(stand).reach).toEqual({ foot: true, hand: true });
  expect(solve({ ...stand, foot: [86, 160] }).reach.foot).toBe(false);
});

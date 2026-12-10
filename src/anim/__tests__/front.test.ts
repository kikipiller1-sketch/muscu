import { solveFront, mixFront, type FrontPose } from '../front';

const near = (a: number, b: number, eps = 0.01) => Math.abs(a - b) < eps;
const pose: FrontPose = { hip: [90, 96], lean: 1, arm: [80, 90], leg: [95, 90] };

test('a symmetric front pose mirrors left and right around the hips', () => {
  const j = solveFront(pose);
  expect(near(j.wristL[0] - 90, -(j.wristR[0] - 90))).toBe(true);
  expect(near(j.wristL[1], j.wristR[1])).toBe(true);
  expect(near(j.ankleL[0] - 90, -(j.ankleR[0] - 90))).toBe(true);
  expect(j.head[1]).toBeLessThan(j.neck[1]);
});

test('leaning shortens the torso and shrugging lifts the shoulders', () => {
  const up = solveFront(pose);
  expect(solveFront({ ...pose, lean: 0.5 }).neck[1]).toBeGreaterThan(up.neck[1]);
  expect(solveFront({ ...pose, shrug: 4 }).shoulderR[1]).toBeCloseTo(up.shoulderR[1] - 4, 5);
});

test('mixFront interpolates angles and positions', () => {
  const m = mixFront(pose, { ...pose, arm: [0, 0], hip: [90, 80] }, 0.5);
  expect(m.arm).toEqual([40, 45]);
  expect(m.hip).toEqual([90, 88]);
});

test('arm scale foreshortens a limb pointing toward the viewer', () => {
  const j = solveFront({ ...pose, arm: [0, -90], armScale: [-0.2, 1] });
  expect(j.elbowR[0]).toBeCloseTo(j.shoulderR[0] - 5, 5);
  expect(j.wristR[1]).toBeCloseTo(j.elbowR[1] - 23, 5);
});

test('hands can meet at a point, elbows pointing down', () => {
  const j = solveFront({ ...pose, hands: [100, 80] });
  expect(near(j.wristR[0], 100) && near(j.wristL[0], 100) && near(j.wristR[1], 80)).toBe(true);
  expect(j.elbowR[1]).toBeGreaterThan(j.shoulderR[1]);
  expect(j.elbowL[1]).toBeGreaterThan(j.shoulderL[1]);
});

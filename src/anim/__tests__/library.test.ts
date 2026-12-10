import { EXERCISES } from '../../domain/exercises';
import type { Exercise } from '../../domain/types';
import { ANIMS, animFor, boxOf, drawFrame, tipsFor } from '../index';
import { dist, LEN, solve } from '../skeleton';

const STEPS = [0, 0.2, 0.4, 0.5, 0.6, 0.8, 1];

test('every exercise has its own animation and three tips', () => {
  for (const e of EXERCISES) {
    expect([e.id, !!ANIMS[e.id]]).toEqual([e.id, true]);
    expect([e.id, tipsFor(e).length]).toEqual([e.id, 3]);
  }
});

test('side views keep bone lengths and reach every planted hand and foot', () => {
  const near = (a: number, b: number) => Math.abs(a - b) < 0.05;
  for (const [id, anim] of Object.entries(ANIMS)) {
    if (anim.view !== 'side') continue;
    for (const u of STEPS) {
      const j = solve(anim.at(u));
      const bones = [
        near(dist(j.hip, j.knee), LEN.thigh),
        near(dist(j.knee, j.ankle), LEN.shin),
        near(dist(j.shoulder, j.elbow), LEN.upper),
        near(dist(j.elbow, j.wrist), LEN.fore),
      ];
      expect([id, u, bones]).toEqual([id, u, [true, true, true, true]]);
      expect([id, u, j.reach]).toEqual([id, u, Object.fromEntries(Object.keys(j.reach).map((k) => [k, true]))]);
    }
  }
});

test('every frame stays inside its view box and above the floor', () => {
  for (const [id, anim] of Object.entries(ANIMS)) {
    const [x0, y0, w, h] = boxOf(anim);
    for (const u of STEPS) {
      const out: string[] = [];
      for (const s of drawFrame(anim, u)) {
        const pts = s.k === 'line' ? [s.a, s.b] : s.k === 'circle' ? [s.c] : [[s.x, s.y], [s.x + s.w, s.y + s.h]];
        const pad = s.k === 'line' ? s.w / 2 : s.k === 'circle' ? s.r : 0;
        for (const [x, y] of pts) {
          if (x - pad < x0 - 0.5 || x + pad > x0 + w + 0.5 || y - pad < y0 - 0.5 || y + pad > y0 + h + 0.5) out.push(`${s.tone} ${x.toFixed(1)},${y.toFixed(1)}`);
        }
      }
      expect([id, u, out]).toEqual([id, u, []]);
    }
  }
});

test('a custom exercise borrows an animation of the same muscle and equipment, without tips', () => {
  const mine: Exercise = { id: 'perso-1', name: 'Mon curl', muscle: 'biceps', equipment: 'halteres', compound: false, custom: true };
  expect(animFor(mine)).toBe(ANIMS['curl-halteres']);
  expect(tipsFor(mine)).toEqual([]);
  const odd: Exercise = { ...mine, equipment: 'kettlebell' };
  expect(animFor(odd)).toBe(ANIMS['curl-barre']);
});
